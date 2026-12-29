# Dayridge

Plan your day, track progress toward goals and time your focus sessions. Dayridge works offline on Windows and Android, with English and Persian interfaces.

| [**Download for Windows x64**](https://github.com/MostafaKhanderoo/dayridge/releases/latest/download/Dayridge-Setup-x64.exe) | [**Download for Android**](https://github.com/MostafaKhanderoo/dayridge/releases/latest/download/Dayridge.apk) |
| :---: | :---: |
| [Setup and recovery](docs/windows.md) · WebView2 required · Unsigned EXE | [Installation guide](docs/android.md) · Android 10+ · Signed APK |

**Sharing a device?** Select **Default profile** above Settings to create a separate planner. Each [local profile](docs/profiles.md) keeps its own tasks, goals and timers. Anyone using the unlocked app can switch profiles. There is no cloud sync. Export each planner before removing the app or clearing its data.

[Feature guides](docs/README.md) · [Change history](docs/changes.md) · [Documentation policy](AGENTS.md)

![Today view with sample tasks](docs/today.png)

## Using the planner

Dark mode is the default. Select **Light Mode** or **فارسی** in the sidebar, mobile header, or Settings. The browser remembers both choices. Persian mode supports right-to-left layouts and Persian digits in duration fields. The night sky stays still when reduced motion is enabled on your device.

1. Select **Add goal**, enter a name such as TOEFL exam, and set a target such as 300 hours.
2. Select **Add task** from the goal to link it automatically, or choose a goal in the daily task form. Leave **No goal** selected for independent tasks.
3. Enter whole hours, minutes, or both under **Time spent**. For example, 90 minutes and 1 hour 30 minutes are equivalent. Start time is optional and separate.
4. Complete the task to credit its duration. Goal totals span all dates. Editing, reopening, deleting, or reassigning a task updates totals automatically. Deleting a goal keeps its tasks and durations.

- Open **Today** for the current day's tasks and progress. **Upcoming** shows future dates. **All tasks** includes earlier unfinished work.
- Select a task title to edit its details. Use the circle to complete or reopen it.
- Press **Ctrl K** or **Cmd K** to search titles and notes.
- Choose **Settings → Remove sample tasks** to clear the examples. Edited examples are kept.

Web tasks and goals live in local storage for this browser profile and site. No account is needed. There is no cloud sync. Clearing site data removes web tasks and goals. **Settings → Export tasks, goals and lists** saves a JSON copy that the Windows app can import.

## Daily goals

Choose **Add goal → Daily goal**, give it a name such as Exercise, and enter a target such as 50 days. Select **Check in** on Today or the goal page. Each goal accepts one check-in per local calendar date. Time entries and timers are separate from daily check-ins.

Open a daily goal to browse its calendar and see your current and longest streaks. Each highlighted date counts toward your total. A streak through yesterday stays active while you still have today to check in. Missing a full day ends the current streak and preserves both your total and your longest streak.

## Scheduling tasks

Select **Date** or **Start time** in a task. Pick a day, use a shortcut, or select the month heading to jump to another month or year. Arrow keys move between days and Enter selects the focused day. Choose a preset time or type an hour and minute. **Clear time** keeps the date only.

**Apply** updates the task draft. Escape cancels the picker. Save the task to keep the schedule. English uses the Gregorian calendar and a 12-hour clock. Persian uses the Solar Hijri calendar and a 24-hour clock. Switching languages preserves the local date and time.

## Pomodoro

Select the tomato beside the stopwatch. Set focus and break lengths in whole minutes (25 and 5 by default), optionally choose a task, and start. Close the dialog to work. The countdown stays in the tab title and survives reloads. **Completion sound** is on by default. The speaker button previews the current phase’s chime. After a reload, interact with the page to allow browser audio.

Enable **Auto-start next interval** to alternate focus and break intervals automatically. It starts off disabled. Both preferences are saved in this browser. Pausing, resetting, or finishing early does not trigger a chime or auto-start. If the browser sleeps through a full interval, Dayridge starts the next phase on return without crediting missed sessions.

A completed focus interval credits the linked task’s goal immediately. **Finish early** saves whole elapsed minutes after the first minute. Breaks and discarded intervals never count. A 25-minute session on a 60-minute task credits 25 minutes, then checking off the task adds the remaining 35. Reopening retains the logged focus minutes. Focus beyond the task duration extends it. Reducing the duration manually also caps the recorded focus time.

## Stopwatch

Select the stopwatch icon in the task toolbar. Closing the dialog hides the controls. The icon stays highlighted while timing continues, including across reloads.

Select **Stopwatch** to see hundredths, current lap, splits, elapsed times, and the average of recorded laps. Green marks the shortest lap and red the longest. Press **Space** to start or pause and **L** to record a lap in this view. **Export CSV** downloads recorded laps with millisecond values.

Pause to reset or **Save to task**. Create a task for today or add to or replace an existing task’s duration. Task time rounds to the nearest minute with a one-minute minimum. Stopwatch time contributes when the task is completed. Export laps before saving if you want to keep them, since saving starts a fresh session.

## Development

Use Node.js 22.13 or later and npm.

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. To build and run the Chrome smoke tests at desktop and mobile widths, install Chrome and run

```sh
npm run build
npm test
```

Tests use temporary browser contexts and save screenshots in `screenshots/`. The production site is in `dist/` and uses relative asset paths.

## GitHub Pages

In the repository's Pages settings, choose GitHub Actions as the source. Run **Publish web app** from Actions on the main branch. The workflow tests the build before deploying. Publishing is manual so work in progress stays off the live site.

## Credits

The web app uses Inter, Vazirmatn and Lucide. License notices are included in [public](public/).
