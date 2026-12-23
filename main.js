import { app, BrowserWindow, ipcMain, screen } from "electron";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import createInspector from "./lib/inspector.js";
import { registerAppScheme, serveApp, appUrl } from "./lib/protocol.js";

const dir = path.dirname(fileURLToPath(import.meta.url));
const WIDTH = 760;

let win;
let started = false;
let settings = { pinned: true };

const settingsFile = () => path.join(app.getPath("userData"), "window.json");

const loadSettings = () => {
  try {
    settings = { ...settings, ...JSON.parse(fs.readFileSync(settingsFile(), "utf8")) };
  } catch {
    // first run
  }
};

const inspector = createInspector((events) => {
  if (win && !win.isDestroyed()) win.webContents.send("events", events);
});

// the saved spot can be on a display that is no longer connected
const startBounds = () => {
  const { bounds } = settings;
  const visible = bounds && screen.getAllDisplays().some(({ workArea: a }) =>
    bounds.x < a.x + a.width && bounds.x + bounds.width > a.x && bounds.y >= a.y && bounds.y < a.y + a.height);
  if (visible) return bounds;
  const { x, y, width, height } = screen.getPrimaryDisplay().workArea;
  return { x: x + width - WIDTH, y, width: WIDTH, height };
};

const createWindow = () => {
  win = new BrowserWindow({
    ...startBounds(),
    minWidth: 340,
    minHeight: 300,
    title: "Moblog",
    titleBarStyle: "hiddenInset",
    backgroundColor: "#15171c",
    alwaysOnTop: settings.pinned,
    webPreferences: { preload: path.join(dir, "preload.cjs") },
  });
  win.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  win.on("close", () => {
    settings.bounds = win.getBounds();
    fs.writeFileSync(settingsFile(), JSON.stringify(settings));
  });
  win.loadURL(appUrl("index"));
};

ipcMain.handle("ready", () => {
  if (started) inspector.replay();
  if (!started) inspector.start();
  started = true;
  return { pinned: settings.pinned };
});
ipcMain.on("pin", (_e, pinned) => {
  settings.pinned = pinned;
  win.setAlwaysOnTop(pinned);
});
ipcMain.on("select", (_e, key) => inspector.select(key));
ipcMain.on("clear", (_e, key) => inspector.clear(key));
ipcMain.handle("properties", (_e, query) => inspector.properties(query));
ipcMain.handle("body", (_e, query) => inspector.body(query));

registerAppScheme();
app.on("window-all-closed", () => app.quit());

app.whenReady().then(() => {
  serveApp(path.join(dir, "out"));
  loadSettings();
  createWindow();
});
