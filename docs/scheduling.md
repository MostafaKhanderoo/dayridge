# Task calendar and start time

[All guides](README.md) · [Change history](changes.md)

Open **Date** or **Start time** in the task form. Pick Today, Tomorrow or In a week, navigate months, or select the heading to jump by month and year. Choose a time preset or edit hours and minutes. **Clear time** keeps the date.

## Editing and keyboard behavior

**Apply** copies the picker selection to the draft. Escape cancels the picker. Save the task to persist the draft. Arrow keys move by day horizontally or week vertically. Horizontal movement follows reading direction. Enter selects the focused date. Up and down adjust the active time field.

| Language | Calendar | Week begins | Clock |
| --- | --- | --- | --- |
| English | Gregorian | Sunday | 12-hour |
| Persian | Solar Hijri | Saturday | 24-hour |

## Implementation and checks

[mountSchedule and calendarMath](../web/schedule.js) handle field display, navigation and local date arithmetic. [Picker styles](../web/schedule.css) control layout. Local noon and calendar-day shifts avoid assuming every day lasts exactly 24 hours. The [history view](streaks.md) reuses the date helpers.

Save a leap day and check it after switching languages. Test navigation over Nowruz, cancel a changed draft and clear only the time. Verify the saved task stays on the intended day.
