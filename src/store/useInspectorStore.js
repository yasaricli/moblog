import { create } from "zustand";

// Utils
import { send } from "@/utils/bridge";
import { formatArgs, previewText, splitError } from "@/utils/remote";

const LIMIT = 1000;

const reduceLog = (state, { key, log }) => {
  let { frames = [] } = log;
  const args = formatArgs(log.args).map((arg) => {
    if (arg.subtype !== "error") return arg;
    const error = splitError(arg.description);
    // where the error was made says more than where it was logged
    if (error.frames.length) frames = error.frames;
    return { ...arg, description: error.message };
  });
  const entry = { ...log, args, frames, text: log.text || args.map(previewText).join(" ") };
  return { logs: { ...state.logs, [key]: [...(state.logs[key] || []), entry].slice(-LIMIT) } };
};

const reduceRequest = (state, { key, id, patch }) => {
  const list = state.requests[key] || [];
  // the rest of a request that was cleared, trimmed or started before we connected
  if (!patch.url && !list.some((r) => r.id === id)) return state;
  const isNew = !list.some((r) => r.id === id);
  const next = isNew ? [...list, { id, ...patch }].slice(-LIMIT) : list.map((r) => (r.id === id ? { ...r, ...patch } : r));
  return { requests: { ...state.requests, [key]: next } };
};

const REDUCERS = {
  apps: (_state, { apps, activeKey }) => ({ apps, activeKey }),
  log: reduceLog,
  request: reduceRequest,
};

// everything the debugger reported, per app; selectedKey is the app picked by hand, empty = follow the active one
const useInspectorStore = create((set) => ({
  apps: [],
  activeKey: "",
  selectedKey: "",
  logs: {},
  requests: {},
  tab: "console",
  filter: "",
  level: "all",
  failedOnly: false,
  pinned: true,

  applyEvents: (events) => set((state) => events.reduce((next, event) => ({ ...next, ...REDUCERS[event.type](next, event) }), state)),
  setTab: (tab) => set({ tab }),
  setFilter: (filter) => set({ filter }),
  setLevel: (level) => set({ level }),
  toggleFailedOnly: () => set((state) => ({ failedOnly: !state.failedOnly })),
  setPinned: (pinned) => set({ pinned }),
  togglePinned: () =>
    set((state) => {
      send("pin", !state.pinned);
      return { pinned: !state.pinned };
    }),
  select: (selectedKey) => {
    send("select", selectedKey);
    set({ selectedKey });
  },
  clear: (key) => {
    send("clear", key);
    set((state) => ({ logs: { ...state.logs, [key]: [] }, requests: { ...state.requests, [key]: [] } }));
  },
}));

export const currentKey = (state) => state.selectedKey || state.activeKey;

export default useInspectorStore;
