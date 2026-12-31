# Local profiles

[All guides](README.md) · [Storage](storage.md)

Open the sidebar and select **Default profile** (نمایه پیش‌فرض) above Settings. Enter a unique name up to 32 characters and select **Create profile**. To return, open the active name and select another profile. The current profile is checked. Save drafts before switching because the app reloads. Pause timers before switching if you want to stop elapsed time.

A new planner starts with no tasks, lists, goals, [notes](notes.md) or timer sessions. It copies the current theme and language once. Each planner then keeps its own preferences, Pomodoro sessions, stopwatch laps and check-ins. If Alex checked in on 12 of 50 days, Sam starts with no goal and Alex still has 12 when switching back. Exports and Windows imports affect the selected planner. There is no profile deletion control.

Profiles organize a shared device. Anyone with access to the unlocked app can switch profiles. For privacy, use separate operating system or browser accounts. There is no login, cloud database or cross-device sync. The default profile and all new profiles start empty. Older profiles are [cleaned up](storage.md) individually when opened.

## Implementation and verification

[storage.js](../web/storage.js) preserves the original two keys for Default. The dayridge-profiles index stores names, generated identifiers and the last selection. Additional planner and stopwatch keys end in the profile identifier. Each open page keeps its loaded identifier until reload, so a change in another tab cannot redirect its writes. Avoid simultaneous edits to the same planner.

[app.js](../web/app.js) handles the picker with translations in [persian.js](../web/persian.js). [tests/planner.mjs](../tests/planner.mjs) switches profiles at both browser widths and compares the original saved planner byte for byte. Also check separate laps, exports and language settings after restarting the app.
