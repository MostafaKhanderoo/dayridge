# Time goals

[All guides](README.md) · [Change history](changes.md)

Select **Add goal**, enter a name and a positive target in hours, minutes or both. For example, 300 hours becomes 18,000 minutes. **Your Goal** is a placeholder. No exam name is prefilled.

## How credit works

Adding a task from a time goal preselects it. A linked task requires positive time spent. An independent task can omit duration. A scheduled start time never adds minutes.

[app.js](../web/app.js) computes `earned` across all dates each time progress is displayed. For each linked task it uses **one** of two values.

| Task state | Contribution |
| --- | --- |
| Open | Recorded Pomodoro focus minutes, otherwise zero |
| Completed | Full task duration, including any focus time |

The progress bar stops at 100%. The summary retains actual totals. Reassigning a task transfers its contribution. Deleting a task removes its contribution. Deleting a time goal detaches its tasks and keeps their durations. Reducing a duration caps stored focus minutes at the new duration.

## Check the totals

Link a 60-minute Reading Practice task to a 300-hour goal. Complete a [25-minute focus session](pomodoro.md) and expect 25 minutes. Complete the task and expect 60 minutes. Reopen it and expect 25 minutes again. Compare [stopwatch](stopwatch.md) logging, which edits duration. [Daily goals](daily-goals.md) use separate check-ins.

Choose **Add note** on a goal to attach [notes](notes.md) without changing progress. Deleting the goal keeps the notes in Notes.
