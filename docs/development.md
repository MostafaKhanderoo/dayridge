# Development and browser testing

[All guides](README.md) · [Change history](changes.md)

Use Node.js 22.13 or later, npm and Chrome. From the repository root run

```sh
npm ci
npm run dev
```

Open the URL Vite prints. [index.html](../web/index.html) loads the web app. [app.js](../web/app.js) coordinates shared state, rendering, dialogs and feature modules. Dependencies and scripts are in [package.json](../package.json).

## Project layout

- [web](../web/) contains the shared planner, styles, icons and third-party notices. Vite uses this folder as its root.
- [android](../android/) and [windows](../windows/) package the same build from the root `dist/` folder.
- [tests](../tests/) contains the browser and Windows import checks. Run them from the repository root so the preview finds the built files.
- [docs](README.md) contains the feature guides and release history.

## Restart the local preview

If the browser refuses the connection at http://127.0.0.1:53217/, run the following from the project root with an existing build in `dist/`. Run `npm run build` first if the build is missing or outdated.

```sh
node node_modules/vite/bin/vite.js preview --host 127.0.0.1 --port 53217 --strictPort
```

Keep the process running and refresh the tab. The fixed host and port preserve access to [browser data](storage.md). If the port is occupied, check whether the preview is already running before starting another instance.

## Verify a change

### Android packaging

On Windows with PowerShell, JDK 21, Android SDK platform 35 and Build Tools 36.0.0, run `npm run build` then `./android/build.ps1`. Set ANDROID_HOME if the SDK is outside the default user directory. The script verifies release/Dayridge.apk using apksigner. Review [signing and update requirements](android.md) before publishing. Browser tests include profile switching but do not exercise Android system dialogs.

### Windows packaging

After building the web app, run the following in PowerShell on x64 Windows with .NET Framework 4.8, WebView2 and Chrome. [build.ps1](../windows/build.ps1) checks the pinned Microsoft WebView2 SDK archive hash and embeds the web build, runtime bindings and notices. Generated files under release are ignored by Git.

```powershell
./windows/build.ps1
$test = Start-Process ./release/Dayridge-Setup-x64.exe -ArgumentList '--self-test' -WindowStyle Hidden -Wait -PassThru
$test.ExitCode
node tests/windows-import.mjs
```

Expect exit code zero. Self-test uses temporary installation, shortcut and profile paths. It checks app launch, stopwatch backup, a task change, reload, damaged data and recovery. The [import test](../tests/windows-import.mjs) uses a simulated storage bridge in Chrome. See [Windows](windows.md) for a manual transfer check.

### Web checks

The build also runs [offline.mjs](../web/offline.mjs) to produce dist/sw.js from the final asset names. After Pages deployment run `node tests/iphone.mjs` to check the live URL, standalone manifest, sidebar and offline reload in an isolated Chrome session with iPhone dimensions. Physical iOS installation requires a separate device check.

```sh
npm run build
npm test
git diff --check
```

The build uses relative asset paths. [tests/planner.mjs](../tests/planner.mjs) previews the built **dist/** directory on a temporary local port, so rebuild before testing code edits. Playwright launches Chrome by default. Set `BROWSER_CHANNEL` for another installed compatible channel.

Browser checks verify empty first launch and the cleanup of older profiles with a mix of personal and example records. Fixtures stay in isolated test profiles. Browser checks cover 1280 and 390 pixel layouts, planner interactions, timers, scheduling, daily check-ins, streak gaps and validation. Separate calendar cases exercise leap day and Nowruz. Screenshots go to the ignored **screenshots/** directory. The feature guides also list manual checks. Those lists describe expected behavior and do not imply every check was executed.

For documentation edits, verify local links, check the [index](README.md) and record actual results in the [change history](changes.md). Follow the [maintenance instructions](../AGENTS.md).
