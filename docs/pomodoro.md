# Pomodoro focus and breaks

[All guides](README.md) · [Change history](changes.md)

Use the tomato icon beside the stopwatch. Set focus and break lengths independently from 1 to 999 whole minutes. Defaults are 25 and 5. Optionally select a task. Closing the dialog leaves a running countdown in the tab title. Reloading restores the stored deadline or paused remainder.

## Time accounting

New linked focus intervals add their whole minutes to [daily time](activity.md) when saved. The duration of an open task expands if needed to fit the combined recorded stopwatch and focus minutes. Breaks never appear in daily time.

- Finishing focus saves whole elapsed minutes to the linked task. **Finish early** can save time after the first full minute. Breaks, discarded time and unlinked sessions add nothing. If the task was deleted, the app reports that no time was added.
- On an open task, accumulated focus can extend its duration. On an already completed task, additional focus extends the duration by the full session. See [Time goals](time-goals.md) for how totals avoid double counting.
- Completing focus switches to break and vice versa. Pausing, resetting and finishing early do not trigger automatic playback or automatic starts.

## Sound and automatic starts

Completion sound defaults on. Preview the phase chime with the speaker. Browser audio may require interaction after reload. Visual feedback remains available without audio. Auto-start defaults off. Both preferences are saved. When enabled, the next phase normally uses the previous deadline. After a long suspension the next phase starts on return without awarding unattended cycles.

## Implementation and checks

[Pomodoro logic](../web/pomodoro.js) handles Web Audio, phase changes and task credit. [Styles](../web/pomodoro.css) control the dialog. Test a one-minute focus and break with auto-start on. Verify only focus earns time, then repeat muted and test pause, reset, reload and early completion.
