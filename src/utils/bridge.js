// Thin wrappers over the preload bridge (window.moblog). Only call these from effects or handlers:
// pages are prerendered at build time where there is no window.

export const send = (channel, data) => window.moblog.send(channel, data);

export const invoke = (channel, data) => window.moblog.invoke(channel, data);

// returns an unsubscribe function
export const on = (channel, fn) => window.moblog.on(channel, fn);
