// Pure translation of Metro's target list and Chrome DevTools Protocol events into what the UI shows.

const LEVELS = { error: "error", assert: "error", warning: "warn" };
const IGNORED_TYPES = ["clear", "endGroup"];

// One app can expose several pages (Reanimated's UI runtime, legacy Hermes pages); keep the main one.
// The key survives an app restart, the page id does not.
export const pickTargets = (pages, port) => {
  const targets = new Map();
  pages.forEach((page) => {
    if (!page.webSocketDebuggerUrl) return;
    const device = page.reactNative?.logicalDeviceId || page.deviceName || "";
    const name = page.appId || page.description || page.title;
    const key = `${port}:${device}:${name}`;
    const main = page.reactNative?.capabilities?.nativePageReloads;
    if (targets.get(key)?.main && !main) return;
    targets.set(key, { key, main, name, port, pageId: page.id, device: page.deviceName || "", url: page.webSocketDebuggerUrl });
  });
  return [...targets.values()];
};

// the shape Metro's /symbolicate reads: lines count from 1, columns from 0
const toFrames = ({ callFrames = [] } = {}) =>
  callFrames.map(({ functionName, url, lineNumber, columnNumber }) => ({ methodName: functionName, file: url, lineNumber: lineNumber + 1, column: columnNumber }));

export const toLog = (method, params) => {
  if (method === "Runtime.exceptionThrown") {
    const { exception, text, stackTrace } = params.exceptionDetails;
    return { level: "error", time: params.timestamp, args: [exception || { type: "string", value: text }], frames: toFrames(stackTrace) };
  }
  if (method !== "Runtime.consoleAPICalled" || IGNORED_TYPES.includes(params.type)) return;
  // React Native's own "unsupported debugging client" note
  if (params.context?.includes("#InstanceAgent")) return;
  const level = LEVELS[params.type] || "log";
  return { level, time: params.timestamp, args: params.args, ...(level === "error" && { frames: toFrames(params.stackTrace) }) };
};

// the part of a request that this event tells us about; timestamps are in seconds
export const toRequestPatch = (method, params) => {
  if (method === "Network.requestWillBeSent") {
    const { url, method: verb, headers, postData } = params.request;
    return { url, method: verb, requestHeaders: headers, payload: postData || "", time: params.wallTime * 1000, startedAt: params.timestamp, state: "pending" };
  }
  if (method === "Network.responseReceived") {
    const { status, headers, mimeType } = params.response;
    return { status, mimeType, responseHeaders: headers };
  }
  if (method === "Network.loadingFinished") return { state: "done", size: params.encodedDataLength, endedAt: params.timestamp };
  if (method === "Network.loadingFailed") {
    return { state: "failed", error: params.canceled ? "Canceled" : params.errorText, endedAt: params.timestamp };
  }
};

export const toBody = ({ body, base64Encoded }, mimeType = "") => {
  if (!base64Encoded) return { text: body };
  if (mimeType.startsWith("image/")) return { image: `data:${mimeType};base64,${body}` };
  return { text: Buffer.from(body, "base64").toString("utf8") };
};
