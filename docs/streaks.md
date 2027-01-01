# Check-in calendar and streaks

[All guides](README.md) · [Change history](changes.md)

Open a daily goal to browse months with the arrows. **Today** returns to the current month. Highlighted checkmarks identify saved dates and a separate outline identifies today. The calendar is read-only. Expand check-in history for a newest-first list.

Use **Adjust progress** to open an editable copy of the calendar. Date buttons expose the full localized date and pressed state to assistive technology. Space or Enter toggles a focused date. The live count previews the selection. Saving recalculates both streaks from the corrected dates. For example, adding Wednesday between Monday–Tuesday and Thursday joins them into a four-day run. Removing Wednesday restores the gap.

## Counting rules

`mountHistory` in [app.js](../web/app.js) sorts unique local dates and compares neighboring calendar days using [schedule.js](../web/schedule.js). The longest streak is the largest consecutive run. The current streak is the final run if it ends today or yesterday. A full missed day ends the current run. Browsing another month does not change either statistic.

| Example | Total | Current | Longest |
| --- | ---: | ---: | ---: |
| Mon and Tue checked | 2 | 2 | 2 |
| Wed still open | 2 | 2 | 2 |
| Thu morning after missing Wed | 2 | 0 | 2 |
| Thu checked | 3 | 1 | 2 |

## Checks

Reproduce the sequence with a controlled browser clock. Browse away and return to Today. Confirm the three dates stay highlighted after reload. Check the same history in Persian and English, including a run across a month boundary. Calendar labels change while the underlying dates stay fixed.
