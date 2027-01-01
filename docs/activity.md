# Weekly activity and daily time

[All guides](README.md) · [Tasks](tasks.md) · [Daily goals](daily-goals.md)

Open **Today**. The strip below the landscape covers the six preceding local dates and today. The outlined day is today. Tap a day or focus it and press Enter to inspect its entries. The full date and count are available to screen readers. Persian uses localized digits, Solar Hijri dates and right-to-left order.

Use **Previous week** and **Next week** to move seven days at a time. The arrows reverse in Persian. The forward arrow stops at today. **Today** returns from any earlier range. Browsing changes only this strip. Reloading returns to the latest week.

The checkmark count shows completed tasks only. Daily check-ins still affect the color. Two completed tasks and an exercise check-in show two tasks with color level three. A repeated check-in for the same goal and date adds nothing. Timer minutes alone do not increase the count. The strip spans all lists in the active profile, even when the task list is filtered. New planners display zero counts and time until you record activity.

Gray means zero. Four progressively deeper purple shades represent one, two, three and four or more. The number continues past four. An ≈ indicates that at least one older task has no recorded completion date. Open the day to see which entries use their scheduled date instead.

[Check-in corrections](daily-goals.md) affect the color and detail for the selected dates. A [time correction](time-goals.md) changes only the goal total because it has no task date.

## How time is assigned

The number below the count uses hours and minutes. For example, 1:05 is 65 minutes. Open a day to see each task's time, including timer work on tasks completed another day. Check-ins add no time.

- New linked Pomodoro focus minutes and saved stopwatch minutes count on the local date they are recorded, even on open tasks. A session crossing midnight goes to the date it is saved. Breaks and discarded intervals add nothing.
- On completion, any remaining duration counts on that day. A 60-minute task with 25 minutes of recorded focus on Monday and completion Tuesday contributes 0:25 Monday and 0:35 Tuesday. Reopening retains Monday's recorded minutes and removes Tuesday's remainder.
- Older records lack session dates. Their full duration appears on completion, using the scheduled date if the completion date is missing. No daily split is inferred for older open tasks.
- Replacing duration from the stopwatch replaces the dated breakdown. Reducing the duration in the task form retains earlier logged minutes first and trims the newest to fit. Removing a task removes its time.

## What changes the counts

The planner records the local date when you complete a task, including completion from the stopwatch. Rescheduling a newly completed task leaves that date alone. Reopening clears the date and removes the count. Completing it again counts on the new day. Deleting a task or daily goal removes its contributions. These counts do not modify goal progress or streaks.

[app.js](../web/app.js) groups current records by date and refreshes the window on the existing local day check. [storage.js](../web/storage.js) validates optional completion dates. No migration or separate activity log is required. [Browser checks](../tests/planner.mjs) cover task toggles, the day dialog, profile changes, the seven-day cutoff, older records and duplicate dates.
