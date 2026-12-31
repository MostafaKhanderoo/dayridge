# Stopwatch

[All guides](README.md) · [Change history](changes.md)

Open the stopwatch icon in the task toolbar. The dialog starts closed. Closing it while running leaves the icon highlighted and timing continues. Reopening or reloading restores the session.

## Timing and recording

Saving to a task also records the rounded minutes on the save date in [weekly activity](activity.md). Add preserves previous dated sessions. Replace assigns the replacement duration to the save date.

Saving a session with **Mark as completed** adds one [activity](activity.md) entry if the task was open. Adding time to a completed task does not move its completion date.

Start, pause and resume with the controls or Space in the stopwatch view. Press L to record a lap. The display includes hundredths, current lap, splits, cumulative elapsed times and average lap. Green and red identify shortest and longest laps. Export CSV before saving or resetting to keep a millisecond record.

Pause to reset or select **Save to task**. Create a task for today, add elapsed time to a task or replace its duration. Time rounds to the nearest minute with a one-minute minimum. A successful save starts a fresh session. The duration contributes to a [time goal](time-goals.md) when the task is complete.

## Implementation and checks

Sessions are separate for each [profile](profiles.md). Switching does not pause a running stopwatch. Android exports laps through the system document picker.

The [Windows app](windows.md) saves stopwatch state in a separate file. Planner imports leave it alone. Save time to a task before exporting the planner to transfer that duration.

[stopwatch.js](../web/stopwatch.js) keeps accumulated milliseconds, start timestamp and laps separately from planner data. [stopwatch.css](../web/stopwatch.css) styles the display. [app.js](../web/app.js) handles task selection and duration changes in `logSession`.

Record two unequal laps, reload while running and pause. Compare the CSV with the lap table. Save a short session to an open task and verify one minute appears without marking the task complete.
