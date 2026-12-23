import { setTimeout as sleep } from "node:timers/promises";

import { pickTargets, toBody, toLog, toRequestPatch } from "./cdp.js";

// shortcut: only Metro on these local ports is found, add a setting when a project uses another one
const PORTS = [8081, 8082, 8083, 8084, 8085];
const POLL_MS = 1000;
const FLUSH_MS = 50;

// getCurrentAppState answers through a callback, so each call returns the answer to the previous one
const FOREGROUND = `(() => {
  try {
    nativeModuleProxy.AppState.getCurrentAppState((s) => { globalThis.__moblogAppState = s.app_state; }, () => {});
  } catch {}
  return globalThis.__moblogAppState;
})()`;

// runs inside the app; an object that contains itself can't be written as JSON
const TO_JSON = `function () {
  const parents = [];
  return JSON.stringify(this, function (_key, value) {
    if (typeof value === "bigint") return String(value);
    if (!value || typeof value !== "object") return value;
    while (parents.length && parents[parents.length - 1] !== this) parents.pop();
    if (parents.includes(value)) return "[Circular]";
    const shown = value instanceof Map || value instanceof Set ? Array.from(value) : value;
    parents.push(shown);
    return shown;
  }, 2);
}`;

const readTargets = async (port) => {
  try {
    const res = await fetch(`http://localhost:${port}/json/list`, { signal: AbortSignal.timeout(POLL_MS) });
    return pickTargets(await res.json(), port);
  } catch {
    return [];
  }
};

// Watches Metro, keeps a debugger connection to every running app and reports batches of events to `emit`.
const createInspector = (emit) => {
  const apps = new Map();
  let activeKey = "";
  let selectedKey = "";
  let queue = [];
  let nextId = 0;

  const push = (event) => {
    if (!queue.length) setTimeout(flush, FLUSH_MS);
    queue.push(event);
  };
  const flush = () => {
    const events = queue;
    queue = [];
    emit(events);
  };

  const pushApps = () =>
    push({
      type: "apps",
      activeKey,
      apps: [...apps.values()].map(({ key, name, device, port, connected, network }) => ({ key, name, device, port, connected, network })),
    });

  const setActive = (key) => {
    if (key === activeKey) return;
    activeKey = key;
    pushApps();
  };

  const pushLog = (app, log) => push({ type: "log", key: app.key, log: { id: ++nextId, ...log } });

  const call = (app, method, params = {}, timeout = 5000) =>
    new Promise((resolve, reject) => {
      if (app.ws?.readyState !== WebSocket.OPEN) return reject(new Error("The app is not connected"));
      const id = ++nextId;
      const timer = setTimeout(() => {
        app.calls.delete(id);
        reject(new Error(`${method} timed out`));
      }, timeout);
      app.calls.set(id, ({ result, error }) => {
        clearTimeout(timer);
        if (error) return reject(new Error(error.message));
        resolve(result);
      });
      app.ws.send(JSON.stringify({ id, method, params }));
    });

  const onEvent = (app, { method, params }) => {
    if (method === "Runtime.executionContextsCleared") return pushLog(app, { level: "divider", text: "Reloaded", time: Date.now(), args: [] });

    const log = toLog(method, params);
    if (log) {
      // every new connection replays the app's buffered logs
      if (log.time <= app.replayedUntil) return;
      app.lastLogTime = Math.max(app.lastLogTime, log.time);
      return pushLog(app, log);
    }

    const patch = toRequestPatch(method, params);
    if (!patch) return;
    // LogBox asking Metro to symbolicate a stack is not the app's own traffic
    if (patch.url === `http://localhost:${app.port}/symbolicate`) return;
    push({ type: "request", key: app.key, id: params.requestId, patch });
  };

  const connect = (app) => {
    // Metro refuses debuggers without a local origin
    const ws = new WebSocket(app.url, { headers: { Origin: `http://localhost:${app.port}` } });
    app.ws = ws;
    app.calls = new Map();
    app.replayedUntil = app.lastLogTime;

    ws.onopen = async () => {
      app.connected = true;
      if (app.seen) pushLog(app, { level: "divider", text: "Reconnected", time: Date.now(), args: [] });
      app.seen = true;
      pushApps();
      call(app, "Runtime.enable").catch((err) => console.error(app.key, err.message));
      app.network = await call(app, "Network.enable").then(() => true, () => false);
      pushApps();
    };
    ws.onmessage = ({ data }) => {
      const message = JSON.parse(data);
      if (!message.id) return onEvent(app, message);
      app.calls.get(message.id)?.(message);
      app.calls.delete(message.id);
    };
    ws.onclose = ({ reason }) => {
      if (app.ws !== ws) return;
      app.ws = undefined;
      app.connected = false;
      // older React Native allows one debugger: leave it to the one that was just opened
      app.yielded = reason.includes("NEW_DEBUGGER_OPENED");
      pushApps();
    };
  };

  const askAppState = async (app) => {
    const { result } = await call(app, "Runtime.evaluate", { expression: FOREGROUND, returnByValue: true }, POLL_MS);
    return result.value;
  };

  const isForeground = async (app) => {
    try {
      const known = await askAppState(app);
      if (known) return known === "active";
      await sleep(100);
      return (await askAppState(app)) === "active";
    } catch {
      return false; // iOS suspends background apps, so they don't answer at all
    }
  };

  const updateActive = async () => {
    const live = [...apps.values()].filter((app) => app.connected);
    if (!live.length) return;
    if (live.length === 1) return setActive(live[0].key);
    const answers = await Promise.all(live.map(isForeground));
    const front = live.filter((_, i) => answers[i]);
    // two simulators can both be in front: stay where we are
    if (front.some((app) => app.key === activeKey)) return;
    const next = front.at(-1) || live.find((app) => app.key === activeKey) || live.at(-1);
    setActive(next.key);
  };

  const poll = async () => {
    const targets = (await Promise.all(PORTS.map(readTargets))).flat();
    targets.forEach((target) => {
      const app = apps.get(target.key) || { lastLogTime: 0, network: true };
      const restarted = app.pageId !== target.pageId;
      Object.assign(app, target);
      apps.set(target.key, app);
      if (restarted) app.yielded = false;
      if (app.ws && restarted) app.ws.close();
      if (app.yielded || (app.ws && !restarted)) return;
      connect(app);
    });
    await updateActive();
  };

  const loop = async () => {
    await poll().catch((err) => console.error("poll failed:", err));
    setTimeout(loop, POLL_MS);
  };

  return {
    start: loop,

    // a freshly loaded window has no logs: reconnect so the apps replay theirs
    replay: () => {
      apps.forEach((app) => {
        app.lastLogTime = 0;
        app.seen = false;
        app.yielded = false;
        const { ws } = app;
        app.ws = undefined;
        app.connected = false;
        ws?.close();
      });
      pushApps();
    },

    // picking an app by hand also takes it back from another debugger
    select: (key) => {
      selectedKey = key;
      const app = apps.get(key);
      if (app) app.yielded = false;
    },

    reload: (key = selectedKey || activeKey) => {
      const app = apps.get(key);
      if (app?.connected) call(app, "Page.reload").catch((err) => console.error(key, err.message));
    },

    // lets the app free the logged objects it keeps alive for us
    clear: (key) => {
      const app = apps.get(key);
      if (app?.connected) call(app, "Runtime.discardConsoleEntries").catch(() => {});
    },

    properties: async ({ key, objectId }) => {
      const { result } = await call(apps.get(key), "Runtime.getProperties", { objectId, ownProperties: true });
      return result.filter((p) => p.enumerable && p.value).map(({ name, value }) => ({ name, value }));
    },

    json: async ({ key, objectId }) => {
      const { result, exceptionDetails } = await call(apps.get(key), "Runtime.callFunctionOn", { objectId, functionDeclaration: TO_JSON, returnByValue: true });
      if (exceptionDetails || result.type !== "string") throw new Error("The object can't be written as JSON");
      return result.value;
    },

    // turns places in the bundle into places in the source files
    stack: async ({ key, frames }) => {
      const res = await fetch(`http://localhost:${apps.get(key).port}/symbolicate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stack: frames }),
        signal: AbortSignal.timeout(10000),
      });
      if (!res.ok) throw new Error(`Metro answered ${res.status}`);
      return (await res.json()).stack;
    },

    body: async ({ key, id, mimeType }) => toBody(await call(apps.get(key), "Network.getResponseBody", { requestId: id }), mimeType),
  };
};

export default createInspector;
