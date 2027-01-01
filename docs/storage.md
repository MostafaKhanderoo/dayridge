# Local data and exports

[All guides](README.md) · [Change history](changes.md)

The web version uses local storage for the current origin and profile. A different port, deployed site, browser or device has separate data. Clearing site data removes web records. There is no account or cloud sync. [Windows](windows.md) stores both keys as separate JSON files and supports planner import.

| Key | Contents | Export |
| --- | --- | --- |
| `dayridge-v1` | Tasks, lists, notes, goals, time corrections, check-in dates, preferences and Pomodoro state when initialized | Settings JSON |
| `dayridge-watch-v1` | Stopwatch base, start and laps | Separate lap CSV |

[Time corrections](time-goals.md) use an optional signed integer `adjustmentMinutes` on each time goal. Older planners default to zero. [Daily corrections](daily-goals.md) reuse the existing dates array. Both stay in the selected profile and its JSON export. Windows import checks integer corrections in [storage.js](../web/storage.js). If saving fails, the editor restores the previous value in memory and keeps the draft open for retry.

These are the Default profile keys. [Additional profiles](profiles.md) use the same keys with a unique ID suffix and a shared dayridge-profiles index. The [Android app](android.md) keeps records in WebView storage and sends exports to the system document picker. Windows stores the index and each record as separate files. Export each planner individually.

[storage.js](../web/storage.js) validates planner and stopwatch data on load. Unreadable records stop loading instead of being replaced. [app.js](../web/app.js) initializes an absent planner and supplies missing goals and theme defaults for older profiles. A failed write warns that changes are temporary. [stopwatch.js](../web/stopwatch.js) reads its own session independently.

## Export and checks

Version 1.2.1 starts every planner with empty task, list and goal arrays. When an older profile opens, [app.js](../web/app.js) removes tasks explicitly marked `sample: true` and disconnects a Pomodoro link to any removed task. It removes unused sample lists and retains lists referenced by personal tasks. Retained lists become ordinary lists. Edited examples whose sample flag was cleared by earlier versions stay in place. Titles are never used to identify examples.

The same cleanup runs when opening an imported profile. Original export files and backups stay untouched. Invalid records still stop loading rather than triggering a reset. If storage is unavailable, the cleanup can be retried on the next launch.

Tasks may include a `loggedDays` object mapping local YYYY-MM-DD dates to saved timer minutes. [storage.js](../web/storage.js) checks valid dates, nonnegative whole minutes and a sum no greater than the task duration. Older files remain valid without it. The selected week is temporary and is not exported.

Completed tasks can include a local YYYY-MM-DD `completedOn` value in planner JSON. Existing exports without it remain valid. See [activity](activity.md) for how scheduled dates are used when completion dates are missing.

On [iPhone](iphone.md) open the installed Home Screen icon before creating records. Its local storage can differ from Safari. The offline cache contains app assets only. It does not back up tasks.

Use **Settings → Export tasks, goals, lists and notes** to download `dayridge-YYYY-MM-DD.json`. This is a readable copy of the planner database. Treat it as private because it can contain personal notes. Export laps from the [stopwatch](stopwatch.md) before saving or resetting.

In a temporary profile, create a goal, check in, change theme and reload. Compare the JSON with the visible records. Confirm the separate stopwatch session is absent from JSON. Never clear a real profile to test first launch.

[Notes](notes.md) are included in each planner backup. Windows shows the note count before replacement and rejects broken goal links. A backup without notes restores an empty notebook.
