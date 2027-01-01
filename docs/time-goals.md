# Time goals

[All guides](README.md) · [Change history](changes.md)

Select **Add goal**, enter a name and a positive target in hours, minutes or both. For example, 300 hours becomes 18,000 minutes. **Your Goal** is a placeholder. No exam name is prefilled.

## Adjust the target

Select the pencil beside the goal name. Type new values or use **−** and **+** to change hours or minutes by one, then choose **Save changes**. The same buttons appear during creation. Each field stops at zero and the total must be at least one minute. Saving 90 minutes shows 1h 30m.

With 10 hours earned, lowering a 20-hour goal to 8 hours shows 10h / 8h and marks the goal reached. Raising it to 25 hours shows 10h / 25h. Linked tasks, focus time and notes stay intact. Cancel discards edits.

## Correct time already earned

Open the goal and choose **Adjust progress**. Enter your full corrected total in hours, minutes or both. Choose **Save changes**. Type 0 explicitly to reset the total. Cancel leaves it unchanged. The pencil still edits the target.

For a 100-hour goal with 20 hours from tasks, entering 30 saves a +10 hour correction. Another completed hour brings progress to 31/100. Entering 15 instead of 30 when tasks total 20 saves a −5 hour correction. To remove a correction, enter the displayed **From tasks** amount.

The correction replaces the previous one. Progress equals task minutes plus the signed correction, with a floor of zero. If task credit falls below a negative correction, that correction remains until edited. The editor shows both amounts. If a timer changes task credit during editing, review the refreshed values before saving. No task, timer log or dated activity is created. To assign time to a particular date, record a task.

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
