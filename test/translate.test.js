import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import test from "node:test";

import { pickTargets, toBody, toLog, toRequestPatch } from "../lib/cdp.js";
import { curlText, requestText } from "../src/utils/shortcuts.js";
import { formatArgs, previewText, splitError } from "../src/utils/remote.js";

const text = (value) => ({ type: "string", value });

test("keeps the main page of each app, whatever the order", () => {
  const page = (id, nativePageReloads) => ({
    id, appId: "com.app", deviceName: "iPhone", webSocketDebuggerUrl: `ws://${id}`,
    reactNative: { logicalDeviceId: "d1", capabilities: { nativePageReloads } },
  });
  assert.deepEqual(pickTargets([page("ui", false), page("main", true)], 8081).map((t) => t.pageId), ["main"]);
  assert.deepEqual(pickTargets([page("main", true), page("ui", false)], 8081).map((t) => t.pageId), ["main"]);
});

test("translates console calls and uncaught exceptions", () => {
  assert.equal(toLog("Runtime.consoleAPICalled", { type: "warning", timestamp: 1, args: [] }).level, "warn");
  assert.equal(toLog("Runtime.consoleAPICalled", { type: "info", context: "main#InstanceAgent", args: [] }), undefined);
  assert.deepEqual(toLog("Runtime.exceptionThrown", { timestamp: 1, exceptionDetails: { text: "Uncaught" } }).args, [text("Uncaught")]);
});

test("translates request failures and response bodies", () => {
  assert.equal(toRequestPatch("Network.loadingFailed", { canceled: true, errorText: "x" }).error, "Canceled");
  assert.deepEqual(toBody({ body: Buffer.from("çay").toString("base64"), base64Encoded: true }), { text: "çay" });
  assert.deepEqual(toBody({ body: "AA==", base64Encoded: true }, "image/png"), { image: "data:image/png;base64,AA==" });
});

test("formats placeholders, colors and previews", () => {
  assert.deepEqual(formatArgs([text("%cHi %s"), text("color: red"), text("Ada"), text("rest")]), [text("Hi Ada"), text("rest")]);
  assert.deepEqual(formatArgs([text("\u001b[31m100%\u001b[0m")]), [text("100%")]);
  assert.deepEqual(formatArgs([]), []);
  const preview = { overflow: true, properties: [{ name: "a", type: "string", value: "x" }] };
  assert.equal(previewText({ type: "object", preview }), '{a: "x", …}');
});

test("copies a request with its payload only when it has one", () => {
  assert.equal(requestText({ method: "GET", url: "https://a.com/x", payload: "" }), "GET --> https://a.com/x");
  assert.equal(requestText({ method: "POST", url: "https://a.com/x", payload: '{"q":1}' }), 'POST --> https://a.com/x\n\nPAYLOAD:\n\n{\n  "q": 1\n}');
});

test("splits an error into its message and the places Metro can look up", () => {
  const { message, frames } = splitError("Error: a\nb\n    at load (http://localhost:8081/index.bundle//&dev=true:12:5)\n    at apply (native)");
  assert.equal(message, "Error: a\nb");
  assert.deepEqual(frames, [{ methodName: "load", file: "http://localhost:8081/index.bundle//&dev=true", lineNumber: 12, column: 4 }]);
  assert.deepEqual(splitError("Error: look at this"), { message: "Error: look at this", frames: [] });
  const callFrames = [{ functionName: "f", url: "u", lineNumber: 0, columnNumber: 3 }];
  assert.deepEqual(toLog("Runtime.consoleAPICalled", { type: "error", args: [], stackTrace: { callFrames } }).frames, [
    { methodName: "f", file: "u", lineNumber: 1, column: 3 },
  ]);
});

test("writes a curl command the shell reads back unchanged", () => {
  const request = { method: "POST", url: "https://a.com/x?a=1&b=2", requestHeaders: { "X-Name": "it's", "Content-Length": "3" }, payload: "it's $HOME" };
  const shown = execFileSync("sh", ["-c", `curl() { printf '%s\\n' "$@"; }\n${curlText(request)}`], { encoding: "utf8" });
  assert.deepEqual(shown.trim().split("\n"), ["-X", "POST", request.url, "-H", "X-Name: it's", "--data-raw", request.payload]);
});
