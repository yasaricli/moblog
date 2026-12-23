<p align="center">
  <img src="build/icon.svg" alt="Moblog logo" width="128">
</p>

<h1 align="center">Moblog</h1>

<p align="center">
  <b>Your React Native logs, always in view.</b><br>
  A small macOS window for the console and network of the app you're running.
</p>

<p align="center">
  <a href="https://github.com/yasaricli/moblog/releases/latest/download/Moblog-arm64.dmg"><b>Download for Mac</b></a> ·
  <a href="https://yasaricli.github.io/moblog/">Try the live demo</a> ·
  <a href="docs/README.md">Docs</a> ·
  <a href="https://github.com/yasaricli/moblog/issues">Report a problem</a>
</p>

<p align="center">
  <img src="assets/screenshot.png" alt="A sample travel app next to Moblog, which lists the app's logs" width="100%">
</p>

## Why

Opening and closing the debugger for every app and every restart gets old. Moblog is opened once: it finds the running
app by itself, reconnects when the app restarts, and stays at the side of your screen.

## Features

- **Nothing to add to your app.** No package, no code, no rebuild. Moblog connects through Metro.
- **Console.** Logs, warnings and errors, with objects you can expand and copy as JSON. Logs from before you opened Moblog are shown too.
- **Network.** Status, duration, headers, payload and response of every request.
- **Follows the app in front.** With several apps connected it shows the one in the foreground, or the one you pick.
- **Keeps old logs.** Reloads and restarts leave a marker instead of an empty screen.
- **Readable errors.** The stack shows your own files first, not lines of the bundle.
- **Reload.** Reloads the app from Moblog, or with ⌘R.
- **Copy request.** Copies the method, URL and payload without headers, or the whole request as cURL.

<p align="center">
  <img src="assets/network.png" alt="Moblog's Network tab with a failed booking request opened" width="80%">
</p>

## Install

Download [Moblog-arm64.dmg](https://github.com/yasaricli/moblog/releases/latest/download/Moblog-arm64.dmg), open it and
drag **Moblog** to Applications. It needs a Mac with Apple silicon. Then start Metro and open your app; it shows up in
Moblog by itself.

### Build it yourself

You need macOS and Node.js 20.9 or newer.

```bash
git clone https://github.com/yasaricli/moblog.git
cd moblog
npm install
npm run dist
```

Drag `Moblog.app` from the folder inside `dist/` to Applications.

## Compatibility

| | |
|---|---|
| Tested | React Native 0.86 on the iOS simulator |
| Not tested yet | Android, physical devices |
| Older React Native | Logs may work, but Network needs a version that reports traffic to debuggers |

More in [Using Moblog](docs/usage.md#troubleshooting).

## Docs

- [Using Moblog](docs/usage.md): the window, copying requests, troubleshooting
- [How it works](docs/how-it-works.md): Metro, the debugger protocol, picking the active app
- [Development](docs/development.md): scripts, project structure, the website

## License

[MIT](LICENSE)
