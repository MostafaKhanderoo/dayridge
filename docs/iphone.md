# Dayridge on iPhone

[All guides](README.md) · [Storage](storage.md)

1. Open [Dayridge](https://mostafakhanderoo.github.io/dayridge/) in Safari while online.
2. Tap Share, then **Add to Home Screen**. If hidden, use Edit Actions. Turn on **Open as Web App** when offered and tap **Add**. See [Apple’s instructions](https://support.apple.com/guide/iphone/open-as-web-app-iphea86e5236/27/ios/27).
3. Launch the icon while online and let the planner load before going offline. Use the installed icon consistently for your records.

This is a Home Screen web app. It has no IPA, signing certificate, subscription, weekly renewal or laptop requirement. Open it online periodically to receive changes. Close other Dayridge windows and reopen the app if an update is waiting.

The planner stores data locally. Existing desktop and browser profiles do not sync to your phone. The installed app may have separate storage from Safari. Export each planner from Settings and save the JSON in Files before removing the icon or clearing data. Windows supports importing that export. The iPhone version has no restore screen. Background timers and chimes can be delayed when iOS suspends the app.

## How it works

[The manifest](../web/public/manifest.webmanifest) requests standalone display. [The build script](../web/offline.mjs) generates a service worker with a versioned cache for packaged assets. [The app](../web/app.js) registers it on GitHub Pages. Updates clear older app caches for this scope and leave planner storage alone.

Check offline support after installation by adding a sample task, closing the app and reopening from the icon in airplane mode. Verify the task remains visible and the profile and Settings rows are distinct. Reconnect after testing.
