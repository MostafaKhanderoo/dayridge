# Dayridge change history

## 2026-12-31 · Empty first launch

Removed the ten starter tasks, four preset lists and manual cleanup option from web/app.js and obsolete strings from web/persian.js. Updated web/pomodoro.js and added automatic [legacy cleanup](storage.md). Existing user records, edited examples and lists used by personal tasks are preserved. Updated the package and Android versions, README, first-launch screenshot and feature guides.

Updated tests/planner.mjs, tests/iphone.mjs, tests/windows-import.mjs and windows/Dayridge.cs to start empty. The build, desktop and mobile planner tests, mixed-profile cleanup, Windows recovery and imports, and Android signing checks passed. The [live web app](iphone.md) deployed from 5d1919d passed empty first launch and offline reload in mobile-sized Chrome. No physical phone installation was tested.

## 2026-12-31 · iPhone installation links

Renamed the generic web link in the README downloads table to **Install on iPhone** and added a collapsible QR code. Updated the [iPhone guide](iphone.md), [publishing instructions](publishing.md) and 1.2.0 release instructions. An independent reader decoded docs/iphone-qr.png to the public Pages address. The live manifest, phone layout and offline reload passed in Chrome. This documentation change leaves the binaries and stored data unchanged.

## 2026-12-31 · Browse past weeks and see daily time

[Weekly activity](activity.md) now supports previous and next ranges, a return to Today and hours and minutes beside completed task counts. Check-ins remain in the activity color and detail dialog. Updated web/app.js, style.css and persian.js. Linked sessions now store optional dated minutes through app.js and pomodoro.js, validated by storage.js. Older session dates cannot be reconstructed. Updated the guides, README screenshot, Android manifest and package versions.

The browser suite in tests/planner.mjs passed navigation, cross-week time allocation, check-ins, Persian formatting and mobile layout. Pages deployed 9963cdb. Live WebKit navigation and offline reload passed. Windows self-test and simulated imports passed. Android signing matched the previous release. No physical phone installation was tested.

## 2026-12-31 · Seven-day activity

Today now includes a rolling [activity strip](activity.md) below the banner. web/app.js records local completion dates and combines completed tasks with daily check-ins. web/storage.js accepts the optional date so older exports still load. Older dates based on schedules are marked ≈. Updated web/style.css, web/persian.js, tests/planner.mjs, the screenshot, feature guides, README, npm metadata and Android manifest for 1.1.0.

The desktop and mobile planner tests passed, including profile separation, reopening, the date cutoff and deduplicated check-ins. GitHub Pages deployed build 70938c5. Live Chrome and WebKit offline checks passed, as did Windows recovery, simulated imports and Android signing checks. Physical phone installation was not tested.

## 2026-12-31 · iPhone deployment verified

GitHub Pages finished deploying the [public planner](https://mostafakhanderoo.github.io/dayridge/) from gh-pages. The [iPhone guide](iphone.md) now explains which address to install. A separate owner-only fallback was published during the delay. Its local records stay separate. The live manifest, sidebar alignment and offline sample task reload passed in Chrome and WebKit with iPhone dimensions. A physical phone was not tested. Both 1.0.1 installer downloads matched the local release checksums.

## 2026-12-31 · iPhone and sidebar update

The [sidebar](appearance.md) now gives the active profile a tinted full-width row with a directional arrow. Settings sits underneath with an aligned icon. Updated web/app.js, web/style.css and docs/today.png. Rebuilt [Windows](windows.md) and [Android](android.md) to replace the older cramped layout. The Android manifest now uses version code 2 with the same signing certificate. No planner migration is required.

Added [iPhone Home Screen support](iphone.md) via web/index.html, web/public/manifest.webmanifest, dayridge.png, web/offline.mjs and service worker registration in web/app.js. Updated package metadata, README, documentation index, storage, development and [publishing](publishing.md) instructions. Pushed the static site to gh-pages. Installation uses Safari and has no weekly certificate renewal.

The build, desktop and mobile planner tests, leap day, Nowruz, Windows recovery and imports, and Android signature checks passed. The local run of tests/iphone.mjs confirmed manifest loading, aligned icons and offline task persistence in Chrome. Physical iPhone and Android installation remain unverified. GitHub queued the new public site during an Actions slowdown.

## 2026-12-29 · GitHub overview

Shortened the [README](../README.md), replaced docs/today.png with a current sample planner screenshot and moved both installer links to a Downloads table at the bottom. The [publishing guide](publishing.md) now reflects that placement. Relative links and whitespace checks passed. The release filenames and destinations are unchanged.

## 2026-12-29 · Sidebar labels

Removed the conflicting footer direction in web/style.css so the profile name and Settings have separate rows. Added a layout check in tests/planner.mjs. The build, desktop and mobile tests, leap day and Nowruz checks passed. The [appearance guide](appearance.md) describes the layout. Existing release binaries remain unchanged.

## 2026-12-29 · Project layout

Moved the shared planner and public assets from the root to web/ and both browser checks to tests/. Updated package.json and the [development guide](development.md) so the existing npm commands still build to dist/ for both installers. Updated source links throughout the guides and recorded the preference for plain commit messages in AGENTS.md. The build, Windows import checks, desktop and mobile planner tests, leap day and Nowruz passed. Storage and release files are unchanged.

## 2026-12-29 · Release verification

Published [v1.0.0](https://github.com/MostafaKhanderoo/dayridge/releases/tag/v1.0.0) from snapshot 100f017. GitHub reported a public repository and a stable, published release. Both top-of-README URLs downloaded anonymously and matched the original SHA-256 values in the release notes. The public snapshot contains an inactive Pages example because the GitHub session lacked workflow permission. No Pages site was deployed. See [publishing](publishing.md) for branch details. This verification update changes documentation only.

## 2026-12-29 · Local profiles and public distribution

- Added [profiles](profiles.md) to app.js, storage.js, persian.js and style.css. Default keeps the original keys. Additional planners have isolated tasks, goals and timers. Windows/Dayridge.cs now accepts scoped filenames and keeps their backups separate. The rebuilt Windows installer passed the isolated recovery test and import checks.
- Added the [Android wrapper](android.md), manifest, launcher vector and signing build under android/. Planner and stopwatch exports use the Android picker. The signed APK passed apksigner verification and Chrome loaded its extracted assets and exercised a simulated export bridge. Native installation and the document picker remain unverified. The Android 13 image lacked a kernel and the Android 11 emulator needed more free disk space.
- Extended test.mjs to verify profile creation, persistence and exact preservation of the original planner. Both browser widths, leap day and Nowruz passed. Updated the section guides, README downloads and .gitignore. Created the public [GitHub repository](https://github.com/MostafaKhanderoo/dayridge) for source and [release assets](publishing.md). Signing material and personal records stay local.

## 2026-12-29 · Windows installer and data recovery

Added [Windows x64 packaging](windows.md) in windows/Setup.cs, Dayridge.cs and build.ps1. The installer separates program versions from data. Updated .gitignore and the root README. Added [storage](storage.md) validation through storage.js, app.js and stopwatch.js so unreadable records stop loading instead of silently resetting. Windows adds confirmed planner replacement, rolling backups and a recovery picker. Updated the index, development, stopwatch and publishing guides.

The local build and temporary installer test passed, including a task edit, reload, damaged-file protection and exact recovery. windows/import-test.mjs passed rejected, cancelled and confirmed import cases with a simulated bridge. Browser tests passed at 1280 and 390 pixels, leap day and Nowruz. The unsigned installer has not been published or run against personal data. Real account installation and transfer remain user steps.

## 2026-12-28 · Local preview recovery

The local address refused connections. Restarted Vite with the existing build on the original port and documented [restart steps](development.md). HTTP returned 200 and a clean Chrome session rendered Today with seven example tasks. No application code or user records changed. The preview depends on the local server process staying active.

[Feature guides](README.md) · [How to document changes](../AGENTS.md)

## Initial web implementation in Git

These commit IDs identify the original changes in chronological order. Linked guides describe current behavior.

| Commit | Change |
| --- | --- |
| `f647dde` | Built [responsive task views and lists](tasks.md), [local storage](storage.md) and the [web build](development.md). |
| `e611e10` | Added [time goals](time-goals.md) with completion credit and made dark mode the default. |
| `9abf858` | Added [sky animation](landscape.md), [language and theme controls](appearance.md) and [duration guidance](validation.md). |
| `f91f527` | Introduced the [stopwatch](stopwatch.md) in the sidebar with persistent timing, laps, CSV and task logging. |
| `d040f10` | Added a [bilingual calendar and time picker](scheduling.md). |
| `5261a98` | Moved the stopwatch to an on-demand toolbar dialog. Running sessions continue when hidden. |
| `cb72af4` | Added [Pomodoro](pomodoro.md) and immediate linked focus credit without counting those minutes twice on completion. |
| `989e6f5` | Added phase chimes, preview and optional automatic switching to the next interval. |

## 2026-12-28 · Local changes documented after 989e6f5

This is the inventory date. These changes were present locally when the guides were written.

- **[Landscape](landscape.md)** — Added intermittent foreground rustling to the existing sky animation. Updated landscape.js, style.css and test.mjs to handle motion preferences and visibility.
- **[Daily goals](daily-goals.md)** — Added day targets alongside time targets, local date history, duplicate protection and completion controls. Changed app.js, persian.js, style.css, test.mjs and README.md. Existing time goals keep their calculations.
- **[Calendar and streaks](streaks.md)** — Added a monthly view and current and longest runs to the history. Shared calendar arithmetic with scheduling in schedule.js. Updated app.js, style.css, persian.js, test.mjs and README.md. No stored history rewrite is needed.
- **[Validation](validation.md)** — Replaced generic missing-name feedback with localized prompts and examples in app.js, persian.js and style.css. Added whitespace and correction checks in test.mjs.

The preceding web verification passed at 1280 and 390 pixels and covered leap day and Nowruz. These results refer to the local web build. [Publication](publishing.md) remains unverified.

## 2026-12-28 · Documentation

Expanded the single project overview into [section guides](README.md) under docs, added this history and linked them from the root README. Added [AGENTS.md](../AGENTS.md) to require matching documentation with future changes. No runtime or stored data changes. All 114 local links across 17 Markdown files resolved and whitespace checks passed. Browser tests were not repeated for this documentation-only change.

## 2026-12-29 · Public source snapshot

Moved the optional Pages workflow to [a sample](pages.yml) for public distribution because automation permission was unavailable. The [publishing guide](publishing.md) explains activation. Release builds and their checks are unchanged. Git history prior to this snapshot remains local.

## 2027-01-01 · Notes for each planner

Previously there was no dedicated notebook. Version 1.3.0 adds searchable [Notes](notes.md) to the sidebar and to [time](time-goals.md) and [daily goals](daily-goals.md). Goal removal preserves the writing. Existing [profiles](profiles.md) start with no notes. [Backups](storage.md) include them.

Changed web/app.js, style.css, persian.js, pomodoro.js (timer rendering on Notes) and storage.js, both npm version files and android/AndroidManifest.xml (code 6). Updated README, guide index and [Windows](windows.md) and [Android](android.md) instructions.

The build, tests/planner.mjs at 390 and 1280 pixels, tests/windows-import.mjs, installer self-test and Android signing comparison passed. Pages build 86e58dc passed local and live phone layout and offline checks via tests/iphone.mjs. Live WebKit also retained a note across reload. Relative links and diff checks passed. Phone checks used emulation. The packaged builds require a separate GitHub release.

## 2027-01-01 · Adjust goal targets one unit at a time

Previously the goal editor relied on numeric entry and browser controls. Added explicit minus and plus buttons for [hours and minutes](time-goals.md) and [days](daily-goals.md) in new and existing goals. Only the target changes on save. No storage migration is needed.

Updated web/app.js, web/style.css, web/persian.js, tests/planner.mjs, README and the goal and [validation](validation.md) guides. The local build and browser suite passed at 1280 and 390 pixels, including Persian minute adjustment, retained time credit, check-ins above target, leap day and Nowruz. Physical devices and native packaging were outside this local web check. No release was published.

## 2027-01-01 · Correct earned progress

Previously only targets could be edited directly. Added [time corrections](time-goals.md) and editable [daily check-ins](daily-goals.md) in web/app.js with web/style.css and web/persian.js. Daily edits recalculate [streaks](streaks.md) and [activity](activity.md). Updated README, [validation](validation.md), [storage](storage.md) and web/storage.js to cover signed corrections and older backups.

The local build and tests/planner.mjs passed at 1280 and 390 pixels, including time increases, decreases, zero, future date blocking, closing and reopening a streak gap, leap day and Nowruz. Reviewed the mobile calendar screenshot. The [Windows import test](../tests/windows-import.mjs) passed with valid and invalid corrections using the simulated bridge. The rebuilt Pages bundle passed tests/iphone.mjs --local for the manifest, sidebar and offline reload. Added [iPhone update instructions](iphone.md). This web deployment uses the existing Pages address. Physical iPhone testing and native release packaging were not run.
