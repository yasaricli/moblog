# Using Moblog

Open Moblog, start Metro and run your app in development mode. The order doesn't matter.

## The toolbar

| Control | What it does |
|---|---|
| Green dot | The app you're looking at is connected. |
| App list | **Auto** follows the app in the foreground. Pick an app to stay on it. |
| On top | Keeps the window above other apps. On by default. |
| Reload | Reloads the app you're looking at. ⌘R does the same. |
| Clear | Empties the console and network lists of this app. |

Moblog remembers the window's position, size and the On top setting when you close it.

## Console

- Click an object to expand it. Its properties are read from the running app at that moment, so they show the current
  values, not the ones at the time of the log.
- Open **Stack** under an error to see where it came from. Your own files come first; the ones from libraries are folded.
- **Copy** appears when you point at a row. Objects are copied whole, as JSON.
- The red number on a tab is how many errors or failed requests are in its list.
- The filter searches the text of each row. The list next to it shows only warnings or only errors.
- The list follows new logs until you scroll up. Scroll back to the bottom to follow again.
- **Reloaded** and **Reconnected** rows mark where the app restarted.

Moblog keeps the latest 1,000 logs and 1,000 requests of each app.

## Network

Click a request for its payload, response and headers. Only requests made while Moblog is connected are listed. **Failed** shows only
the requests that failed or were answered with a status of 400 or higher.

**Copy request** copies this:

```
POST --> https://api.example.com/cart

PAYLOAD:

{
  "productId": 1,
  "quantity": 1
}
```

A request without a body is copied as its first line only. Headers are not included, but the URL and payload are copied
as they are: check them for passwords or tokens before you share them.

**Copy as cURL**, in an opened request, copies a command that sends the request again. It includes the headers, so it
often contains your session token.

## Troubleshooting

**"Waiting for an app" doesn't go away**
Moblog looks for Metro on ports 8081 to 8085 of this computer. Check that Metro runs on one of them and that the app is a
development build connected to it. `http://localhost:8081/json/list` should list your app.

**Logs arrive, but the Network tab says the version doesn't report traffic**
Network data comes from React Native itself, and older versions don't send it.

**React Native DevTools closes when Moblog connects**
Older React Native versions accept one debugger at a time. If you open DevTools again, Moblog leaves the app to it. Pick
the app in Moblog's list to take it back.

**"No longer in the app's memory"**
The object was logged before a reload or restart, so it can't be expanded anymore.

**A log doesn't say which file it came from**
Only errors have a stack. WebSocket messages aren't listed either.
