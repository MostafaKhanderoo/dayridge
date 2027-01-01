# Form validation and feedback

[All guides](README.md) · [Change history](changes.md)

Saving a blank or whitespace-only name keeps the form open and focuses the field. The prompt gives a concrete example. Entering a nonblank name clears the warning without discarding other fields.

| Form | Example suggested |
| --- | --- |
| Task or new stopwatch task | Read a chapter |
| Goal | Morning walks |
| List | Weekend plans |

## Field rules and accessibility

[app.js](../web/app.js) uses required inputs and a non-whitespace pattern. Task names allow 160 characters and goal and list names allow 28. The shared modal uses an inline `role="alert"` with `aria-invalid` and `aria-describedby` instead of a browser tooltip. [style.css](../web/style.css) provides the warning layout. [persian.js](../web/persian.js) supplies translated text.

A time target or linked task needs a positive combined duration. The duration warning identifies both fields and focuses hours. Entering minutes alone is valid. Daily goals require a positive integer day count.

Goal target buttons have keyboard focus and English or Persian labels that identify both the direction and the unit. Adjusting a value triggers the same validation as typing. A positive value clears the missing-time alert. On narrow screens the two time fields stack vertically.

The [progress editor](time-goals.md) allows an explicit zero. Leaving both fields blank prompts for a total. The daily editor disables future dates and announces the draft count. Both editors support Persian and English.

## Checks

Enter a target first and save with spaces for the name. Verify the prompt appears, correct the name and confirm the target is retained. Repeat with a missing duration, then enter 90 minutes and confirm it displays as 1 hour 30 minutes. Check both languages.
