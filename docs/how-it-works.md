# How it works

```mermaid
flowchart LR
  A[React Native app] <--> M[Metro]
  M -- "/json/list" --> I[lib/inspector.js]
  M <-- "debugger WebSocket" --> I
  I -- "batches of events" --> S[zustand store]
  S --> U[Console and Network]
```

## Finding apps

Metro lists the apps connected to it at `/json/list`. Moblog asks ports 8081 to 8085 once a second and opens a debugger
WebSocket to every app it finds. One app can list several pages, such as a second JavaScript runtime; Moblog keeps the
main one.

## Reading logs and requests

The connection speaks the Chrome DevTools Protocol, the same one React Native DevTools uses. Moblog turns on the `Runtime`
and `Network` domains and translates their events in [`lib/cdp.js`](../lib/cdp.js).

When a debugger connects, React Native replays the logs it has buffered. That is how you see logs from before Moblog was
opened. After a reconnect, Moblog skips the ones it already has.

Response bodies, object properties and error stacks are only read when you open them. A stack points into the bundle, so
Moblog asks Metro's `/symbolicate` for the places in your source files.

## Picking the active app

With more than one app connected, Moblog asks each of them once a second whether it is in the foreground, through React
Native's `AppState` module. iOS suspends background apps, so no answer also means "not in front". If two apps are in front
on two simulators, Moblog stays on the current one.

To do this it runs a short script in your app, which stores the answer in a global named `__moblogAppState`.

## Privacy

Moblog only talks to Metro on your own computer. Logs and requests are kept in memory and are gone when you close it.
