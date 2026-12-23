// Helpers for the "remote objects" the debugger sends in place of the app's real values.

const ANSI = /\u001b\[[\d;]*m/g;
const PLACEHOLDER = /%[sdifoOc%]/g;

export const valueText = (value) => {
  if (value.type === "string") return value.value;
  if (value.type === "undefined") return "undefined";
  if (value.type === "function") return "ƒ()";
  if (value.unserializableValue) return value.unserializableValue;
  if (value.objectId || value.description) return value.description;
  return String(value.value);
};

export const isExpandable = (value) => Boolean(value.objectId) && value.type === "object" && value.subtype !== "error";

const FRAME = /^\s*at (?:(.*?) \()?(?:address at )?(.+?):(\d+):(\d+)\)?$/;

// an error's description is its message followed by its stack, in places of the bundle
export const splitError = (description) => {
  const start = description.search(/\n\s+at /);
  if (start < 0) return { message: description, frames: [] };
  const frames = description
    .slice(start + 1)
    .split("\n")
    .map((line) => line.match(FRAME))
    .filter(Boolean)
    .map(([, methodName = "", file, line, column]) => ({ methodName, file, lineNumber: Number(line), column: Number(column) - 1 }));
  return { message: description.slice(0, start), frames };
};

// {a: 1, b: Array(2)} — what a collapsed object looks like
export const previewText = (value) => {
  const { preview } = value;
  if (!preview || value.subtype === "error") return valueText(value);
  const isArray = preview.subtype === "array";
  const items = preview.properties.map(({ name, type, value: text }) => {
    const shown = type === "string" ? `"${text}"` : text || type;
    return isArray ? shown : `${name}: ${shown}`;
  });
  const body = [...items, ...(preview.overflow ? ["…"] : [])].join(", ");
  return isArray ? `[${body}]` : `{${body}}`;
};

// applies console's %s-style placeholders and drops terminal colors
export const formatArgs = (args) => {
  const [first, ...rest] = args.map((arg) => (arg.type === "string" ? { ...arg, value: arg.value.replace(ANSI, "") } : arg));
  if (first?.type !== "string") return args;
  const value = first.value.replace(PLACEHOLDER, (mark) => {
    if (mark === "%%") return rest.length ? "%" : mark;
    if (!rest.length) return mark;
    const arg = rest.shift();
    return mark === "%c" ? "" : previewText(arg);
  });
  return [{ type: "string", value }, ...rest];
};
