export const cx = (...names) => names.filter(Boolean).join(" ");

export const formatTime = (ms) => new Date(ms).toLocaleTimeString("en-GB");

export const formatSize = (bytes) => {
  if (!(bytes >= 0)) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} kB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
};

export const formatDuration = ({ startedAt, endedAt }) => {
  if (!endedAt) return "";
  const ms = Math.round((endedAt - startedAt) * 1000);
  if (ms < 1000) return `${ms} ms`;
  return `${(ms / 1000).toFixed(2)} s`;
};

export const prettyJson = (text) => {
  try {
    return JSON.stringify(JSON.parse(text), undefined, 2);
  } catch {
    return text;
  }
};

// what "Copy request" puts on the clipboard
export const requestText = ({ method, url, payload }) => {
  const line = `${method} --> ${url}`;
  if (!payload) return line;
  return `${line}\n\nPAYLOAD:\n\n${prettyJson(payload)}`;
};

export const splitUrl = (url) => {
  if (!URL.canParse(url)) return { host: "", path: url };
  const { host, pathname, search } = new URL(url);
  return { host, path: pathname + search };
};
