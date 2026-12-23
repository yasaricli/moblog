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
  if (value instanceof Error) return { type: "object", subtype: "error", description: `${value.name}: ${value.message}\n    at reserve (index.bundle:1:1)` };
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

export const STAYS = [
  { id: 1, name: "Pine Lake Cabin", place: "Telemark, Norway", price: 148, rating: 4.92, scene: "lake" },
  { id: 2, name: "Dune Dome", place: "Merzouga, Morocco", price: 96, rating: 4.87, scene: "desert" },
  { id: 3, name: "Cliff House", place: "Azenhas, Portugal", price: 210, rating: 4.95, scene: "coast" },
];

const openApp = async () => {
  log("log", "App started", { version: "2.4.0", platform: "ios", hermes: true });
  log("log", "Restored session", { user: { id: 42, name: "Ada" }, currency: "USD" });
  const items = STAYS.map(({ id, name, price }) => ({ id, name, price }));
  await request({ path: "/stays?guests=2&sort=rating", response: { items, total: items.length }, ms: 184 });
  log("log", "Stays loaded", items);
  log("warn", "Slow image: pine-lake-cabin.jpg took 1240 ms");
};

export const openStay = async ({ id, name, place, price, rating }) => {
  log("log", "Open stay", { id, name });
  await request({ path: `/stays/${id}`, response: { id, name, place, price, rating, amenities: ["wifi", "kitchen", "parking"] }, ms: 97 });
};

export const toggleFavorite = async ({ id, name }, liked) => {
  log("log", liked ? "Favorite added" : "Favorite removed", { id, name });
  await request({ method: liked ? "PUT" : "DELETE", path: `/favorites/${id}`, response: { id, favorite: liked }, ms: 74 });
};

export const reserve = async ({ id, price }) => {
  const payload = { stayId: id, guests: 2, nights: 3, total: price * 3 };
  log("log", "Reserve", payload);
  await request({ method: "POST", path: "/bookings", payload, status: 503, response: { error: "Payment service unavailable", retryAfter: 30 }, ms: 612 });
  log("error", new Error("Booking failed with status 503"));
};

const STACK = [
  { methodName: "reserve", file: "/stays/src/api/bookings.js", lineNumber: 24 },
  { methodName: "onPress", file: "/stays/src/screens/StayScreen.js", lineNumber: 58 },
  { methodName: "_performTransitionSideEffects", file: "/stays/node_modules/react-native/Libraries/Pressability/Pressability.js", lineNumber: 649 },
];

const answers = {
  ready: () => {
    emit([{ type: "apps", activeKey: KEY, apps: [{ key: KEY, name: "com.example.stays", device: "iPhone 17", port: 8081, connected: true, network: true }] }]);
    openApp();
    return { pinned: true };
  },
  properties: ({ objectId }) => Object.entries(objects.get(objectId)).map(([name, value]) => ({ name, value: remote(value) })),
  json: ({ objectId }) => JSON.stringify(objects.get(objectId), undefined, 2),
  stack: () => STACK,
  body: ({ id }) => ({ text: bodies.get(id) }),
};

globalThis.moblog = {
  send: (channel) => {
    if (channel !== "reload") return;
    emit([{ type: "log", key: KEY, log: { id: ++nextId, level: "divider", text: "Reloaded", time: Date.now(), args: [] } }]);
    openApp();
  },
  invoke: async (channel, data) => answers[channel](data),
  on: (_channel, fn) => {
    emit = fn;
    return () => {
      emit = () => {};
    };
  },
};
