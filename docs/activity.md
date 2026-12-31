# Seven-day activity

[All guides](README.md) · [Tasks](tasks.md) · [Daily goals](daily-goals.md)

Open **Today**. The strip below the landscape covers the six preceding local dates and today. The outlined day is today. Tap a day or focus it and press Enter to inspect its entries. The full date and count are available to screen readers. Persian uses localized digits, Solar Hijri dates and right-to-left order.

Each completed task and each daily goal check-in contributes one. For example, two completed tasks and an exercise check-in give a count of three. A repeated check-in for the same goal and date adds nothing. Timer minutes alone do not count. The strip spans all lists in the active profile, even when the task list is filtered. Untouched samples are excluded.

Gray means zero. Four progressively deeper purple shades represent one, two, three and four or more. The number continues past four. An ≈ indicates that at least one older task has no recorded completion date. Open the day to see which entries use their scheduled date instead.

## What changes the counts

The planner records the local date when you complete a task, including completion from the stopwatch. Rescheduling a newly completed task leaves that date alone. Reopening clears the date and removes the count. Completing it again counts on the new day. Deleting a task or daily goal removes its contributions. These counts do not modify goal progress or streaks.

[app.js](../web/app.js) groups current records by date and refreshes the window on the existing local day check. [storage.js](../web/storage.js) validates optional completion dates. No migration or separate activity log is required. [Browser checks](../tests/planner.mjs) cover task toggles, the day dialog, profile changes, the seven-day cutoff, older records and duplicate dates.
