// Stands in for Electron's preload bridge and a running app, so the site can run Moblog's real UI.

const KEY = "demo";
const API = "https://api.example.com";

const objects = new Map();
const bodies = new Map();
let emit = () => {};
let nextId = 0;

const describe = (value) => (Array.isArray(value) ? `Array(${value.length})` : "Object");

// a plain value in the shape the debugger would send it
const remote = (value) => {
  if (value instanceof Error) return { type: "object", subtype: "error", description: `${value.name}: ${value.message}` };
  if (typeof value !== "object") return { type: typeof value, value };
  const objectId = String(++nextId);
  objects.set(objectId, value);
  const properties = Object.entries(value).map(([name, child]) => ({
    name,
    type: typeof child,
    value: typeof child === "object" ? describe(child) : String(child),
  }));
  const subtype = Array.isArray(value) ? "array" : undefined;
  return { type: "object", subtype, objectId, description: describe(value), preview: { subtype, properties } };
};

const log = (level, ...args) => emit([{ type: "log", key: KEY, log: { id: ++nextId, level, time: Date.now(), args: args.map(remote) } }]);

const request = ({ method = "GET", path, payload, status = 200, response, ms }) => {
  const id = `r${++nextId}`;
  const startedAt = Date.now() / 1000;
  const patch = (data) => emit([{ type: "request", key: KEY, id, patch: data }]);
  bodies.set(id, JSON.stringify(response));
  patch({
    url: API + path,
    method,
    payload: payload ? JSON.stringify(payload) : "",
    requestHeaders: { Accept: "application/json", "Content-Type": "application/json" },
    time: Date.now(),
    startedAt,
    state: "pending",
  });
  return new Promise((resolve) =>
    setTimeout(() => {
      patch({
        status,
        mimeType: "application/json",
        responseHeaders: { "Content-Type": "application/json; charset=utf-8" },
        state: "done",
        size: bodies.get(id).length,
        endedAt: startedAt + ms / 1000,
      });
      resolve(response);
    }, ms),
  );
};

export const PRODUCTS = [
  { id: 1, name: "Trail tent", price: 189, color: "#e2794b" },
  { id: 2, name: "Camp stove", price: 64, color: "#3d8b7d" },
  { id: 3, name: "Head torch", price: 32, color: "#7a62c9" },
];

const openApp = async () => {
  log("log", "App started", { version: "2.4.0", platform: "ios", hermes: true });
  log("log", "Restored session", { user: { id: 42, name: "Ada" }, favorites: [1, 3] });
  const items = PRODUCTS.map(({ id, name, price }) => ({ id, name, price }));
  await request({ path: "/products?limit=3", response: { items, total: items.length }, ms: 184 });
  log("log", "Products loaded", items);
  log("warn", "Image has no size, it will not be shown: camp-stove.png");
};

export const addToCart = async ({ id, name, price }) => {
  log("log", "Add to cart", { id, name, price });
  await request({ method: "POST", path: "/cart", payload: { productId: id, quantity: 1 }, status: 201, response: { ok: true, productId: id }, ms: 126 });
};

export const checkout = async (items) => {
  log("log", "Checkout started", { items });
  await request({ method: "POST", path: "/checkout", payload: { items }, status: 503, response: { error: "Payment service unavailable" }, ms: 412 });
  log("error", new Error("Checkout failed with status 503"));
};

const answers = {
  ready: () => {
    emit([{ type: "apps", activeKey: KEY, apps: [{ key: KEY, name: "com.example.camp", device: "iPhone 17", port: 8081, connected: true, network: true }] }]);
    openApp();
    return { pinned: true };
  },
  properties: ({ objectId }) => Object.entries(objects.get(objectId)).map(([name, value]) => ({ name, value: remote(value) })),
  body: ({ id }) => ({ text: bodies.get(id) }),
};

globalThis.moblog = {
  send: () => {},
  invoke: async (channel, data) => answers[channel](data),
  on: (_channel, fn) => {
    emit = fn;
    return () => {
      emit = () => {};
    };
  },
};
