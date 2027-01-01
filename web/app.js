import {
  desktop,
  read,
  write,
  restore,
  active,
  profiles,
  chooseProfile,
} from "./storage.js";
import { createPomodoro, tomato } from "./pomodoro.js";
import { mountSchedule, calendarMath, iso, noon, shift } from "./schedule.js";
import { createWatch } from "./stopwatch.js";
import fa from "./persian.js";
import "@fontsource-variable/vazirmatn/index.css";
import "@fontsource-variable/inter/index.css";
import "./style.css";
import logo from "./logo.svg";
import { art, animateUndergrowth } from "./landscape";
import {
  createElement,
  Users,
  NotebookPen,
  Flame,
  Trophy,
  ChevronLeft,
  Sun,
  Moon,
  Languages,
  Target,
  CalendarDays,
  Layers,
  Star,
  CircleCheck,
  Search,
  Plus,
  Hash,
  Settings,
  Check,
  Clock,
  Ellipsis,
  ChevronDown,
  ChevronRight,
  ArrowUpDown,
  X,
  Menu,
  Pencil,
  Trash2,
  ListChecks,
  PanelLeftClose,
  PanelLeftOpen,
  SlidersHorizontal,
} from "lucide";

const $ = (s) => document.querySelector(s);
const icon = (shape, size = 19) => {
  const svg = createElement(shape);
  svg.setAttribute("width", size);
  svg.setAttribute("height", size);
  svg.setAttribute("aria-hidden", true);
  svg.setAttribute("stroke-width", 1.8);
  return svg.outerHTML;
};
const escape = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
function day(offset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return [
    d.getFullYear(),
    ...[d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, "0")),
  ].join("-");
}
const id = () => crypto.randomUUID();
const colors = [
  "#7755dc",
  "#3181d8",
  "#139574",
  "#d97a27",
  "#d65183",
  "#64748b",
];
const key = "dayridge-v1";
// Only legacy records explicitly marked as samples are eligible for cleanup.
function clearExamples(data) {
  const removed = new Set(
    data.tasks.filter((t) => t.sample === true).map((t) => t.id),
  );
  data.tasks = data.tasks.filter((t) => !removed.has(t.id));
  if (removed.has(data.pomodoro?.task)) data.pomodoro.task = "";
  const used = new Set(data.tasks.map((t) => t.list));
  data.lists = data.lists.filter(
    (list) => list.sample !== true || used.has(list.id),
  );
  for (const list of data.lists) {
    if (list.sample === true) delete list.sample;
  }
}
let db,
  view = "Today",
  sort = "Default",
  filter = "",
  expanded = true,
  today = day(),
  timer;
const dialog = $("dialog");
function notify(message, undo) {
  clearTimeout(timer);
  $("#toast").innerHTML =
    message + (undo ? ` <button>${tr("Undo")}</button>` : "");
  if (undo)
    $("#toast button").onclick = () => {
      undo();
      $("#toast").innerHTML = "";
    };
  timer = setTimeout(() => ($("#toast").innerHTML = ""), 6000);
}
function save() {
  try {
    write(key, db);
    return true;
  } catch {
    notify(tr("Storage unavailable. Changes are temporary."));
  }
}
db = read(key);
const initialize = !db;
db ??= { tasks: [], lists: [], goals: [] };
db.goals ??= [];
db.notes ??= [];
db.theme ??= "dark";
const cleanup = [...db.tasks, ...db.lists].some((item) => item.sample === true);
if (cleanup) clearExamples(db);
const persian = () => db.language === "fa";
const tr = (key) => (persian() && Object.hasOwn(fa, key) ? fa[key] : key);
const locale = () => (persian() ? "fa-IR" : "en-US");
const num = (value) =>
  persian()
    ? value.toLocaleString("fa-IR", { useGrouping: false })
    : String(value);
if (initialize || cleanup) save();
const taskName = (t) => t.title;
const listName = (l) => l.name;
function preferences() {
  return `<div class="preferences"><button data-action="theme" type="button">${db.theme === "dark" ? icon(Sun, 16) + tr("Light Mode") : icon(Moon, 16) + tr("Dark Mode")}</button><button type="button" data-action="language" lang="${persian() ? "en" : "fa"}">${icon(Languages, 16)}${persian() ? "English" : "فارسی"}</button></div>`;
}
const goalFor = (value) => db.goals.find((g) => g.id === value);
function duration(total = 0) {
  const h = Math.floor(total / 60),
    m = total % 60;
  if (persian())
    return (
      [h && num(h) + " ساعت", m && num(m) + " دقیقه"]
        .filter(Boolean)
        .join(" و ") || "۰ دقیقه"
    );
  return [h && h + "h", m && m + "m"].filter(Boolean).join(" ") || "0m";
}
function earned(goal) {
  if (goal.type === "daily") return new Set(goal.dates).size;
  return Math.max(0, taskMinutes(goal) + (goal.adjustmentMinutes ?? 0));
}
function taskMinutes(goal) {
  return db.tasks.reduce(
    (sum, t) =>
      sum +
      (t.goal === goal.id ? (t.done ? t.duration : t.focusMinutes) || 0 : 0),
    0,
  );
}
function goalSummary(g) {
  const total = earned(g);
  if (g.type === "daily")
    return (
      num(total) +
      " / " +
      num(g.target) +
      " " +
      tr("days") +
      (total >= g.target ? " · " + tr("Goal reached") : "")
    );
  return (
    duration(total) +
    " / " +
    duration(g.target) +
    (total >= g.target ? " · " + tr("Goal reached") : "")
  );
}
function readNumber(value) {
  return Number(
    value.replace(/[۰-۹٠-٩]/g, (digit) => String(digit.charCodeAt(0) % 16)),
  );
}
function fields(total = 0) {
  const numeric = persian()
    ? 'type="text" pattern="[0-9۰-۹٠-٩]*"'
    : 'type="number"';
  return `<div class="pair"><label>${tr("Hours")}<input ${numeric} inputmode="numeric" maxlength="8" name="hours" placeholder="${num(0)}" min="0" max="999999999" value="${total >= 60 ? num(Math.floor(total / 60)) : ""}"></label>
  <label>${tr("Minutes")}<input ${numeric} inputmode="numeric" maxlength="8" name="minutes" placeholder="${num(0)}" min="0" max="59999999" value="${total % 60 ? num(total % 60) : ""}"></label></div><div class="timeError" role="alert" id="timeError" hidden>${icon(Clock, 21)}<div><strong>${tr("Every minute counts!")}</strong>${tr("Enter at least 1 minute in hours, minutes, or both.")}</div></div>`;
}
function getMinutes({ hours, minutes }, required) {
  const total = readNumber(hours) * 60 + readNumber(minutes);
  if (required && !total) {
    const input = dialog.querySelector("[name=hours]");
    const alert = $("#timeError");
    alert.hidden = false;
    const inputs = dialog.querySelectorAll("[name=hours],[name=minutes]");
    for (const field of inputs) {
      field.setAttribute("aria-invalid", "true");
      field.setAttribute("aria-describedby", "timeError");
    }
    input.focus();
    dialog.querySelector("form").oninput = (e) => {
      if (!["hours", "minutes", "goal"].includes(e.target.name)) return;
      if (
        ![...inputs].some((f) => readNumber(f.value) > 0) &&
        dialog.querySelector("[name=goal]")?.value !== ""
      )
        return;
      alert.hidden = true;
      for (const field of inputs) {
        field.removeAttribute("aria-invalid");
        field.removeAttribute("aria-describedby");
      }
    };
    return null;
  }
  return total;
}
function dailyCard(g) {
  const checked = g.dates.includes(day()),
    complete = earned(g) >= g.target;
  return `<article class="dailyCard" data-id="${g.id}">
 <button class="dailyTitle" data-action="view">${icon(CalendarDays, 21)}<span>${escape(g.name)}<small>${goalSummary(g)}</small></span></button>
 <button class="primary" data-action="checkDay" ${checked || complete ? "disabled" : ""}>${icon(checked || complete ? Check : Plus, 16)}${tr(complete ? "Goal reached" : checked ? "Done today" : "Check in")}</button>
 </article>`;
}
function adjustProgress(goal) {
  const daily = goal.type === "daily";
  const dates = new Set(goal.dates);
  const total = earned(goal);
  const linked = daily ? 0 : taskMinutes(goal);
  const delta = goal.adjustmentMinutes || 0;
  modal(
    "Adjust progress",
    `<p><strong>${escape(goal.name)}</strong> · ${goalSummary(goal)}</p>` +
      (daily
        ? `<p>${tr("Select dates to add or undo check-ins.")}</p><div id="editDates"></div>`
        : `<p>${tr("From tasks")} · ${duration(linked)} ${delta ? " · " + tr("Correction") + " " + (delta > 0 ? "+" : "−") + duration(Math.abs(delta)) : ""}</p>
          <h3>${tr("New total time")}</h3>${fields(total)}
          <p>${tr("Enter the full amount, including time from tasks. Your target and tasks stay unchanged.")}</p>`),
    "Save changes",
    (data) => {
      const key = daily ? "dates" : "adjustmentMinutes";
      const previous = goal[key];
      if (daily) goal.dates = [...dates].sort();
      else {
        if (!data.hours && !data.minutes) {
          const input = dialog.querySelector("[name=hours]");
          input.setCustomValidity(tr("Enter a total, or type 0 to clear progress."));
          input.reportValidity();
          dialog.querySelector("form").oninput = () => input.setCustomValidity("");
          return;
        }
        const minutes = getMinutes(data, false);
        if (!Number.isSafeInteger(minutes) || minutes < 0) return;
        if (taskMinutes(goal) !== linked) {
          alert(tr("Task time changed. Review the updated total and try again."));
          return adjustProgress(goal);
        }
        goal.adjustmentMinutes = minutes - linked;
      }
      if (!save()) {
        goal[key] = previous;
        return alert(tr("Could not save your changes. Check available storage and try again."));
      }
      close();
      dialog.replaceChildren();
      render();
    },
  );
  if (daily) mountHistory(goal, dates);
  else {
    const inputs = dialog.querySelector("form").elements;
    targetControls(inputs.hours, "Decrease hours", "Increase hours");
    targetControls(inputs.minutes, "Decrease minutes", "Increase minutes");
  }
}
function mountHistory(goal, draft) {
  const root = draft ? $("#editDates") : $("#goalCalendar");
  const dates = draft || new Set(goal.dates);
  const rtl = persian(),
    { first, move, dayOf } = calendarMath(rtl);
  const start = noon(day());
  const format = (options) => new Intl.DateTimeFormat(locale(), options).format;
  const monthLabel = format({ year: "numeric", month: "long" }),
    full = format({ dateStyle: "full" }),
    weekday = format({ weekday: "short" });
  let current = 0,
    longest = 0,
    run = 0,
    previous;
  // ISO dates represent local calendar days. Walk dates rather than counting elapsed hours.
  for (const date of [...dates].sort()) {
    run = previous && date === iso(shift(noon(previous), 1)) ? run + 1 : 1;
    longest = Math.max(longest, run);
    if (date === day(-1) || date === day()) current = run;
    previous = date;
  }
  const stat = (shape, label, count) =>
    `<div>${icon(shape, 22)}<div>${tr(label)}<strong>${num(count)} ${tr(count === 1 ? "day" : "days")}</strong></div></div>`;
  root.innerHTML = `${draft ? '<strong class="draftTotal" aria-live="polite"></strong>' : `<div class="streaks">${stat(Flame, "Current streak", current)}${stat(Trophy, "Longest streak", longest)}</div>`}
 <div class="monthBar"><strong aria-live="polite"></strong><button type="button" class="icon" data-step="-1" aria-label="${tr("Previous month")}">${icon(rtl ? ChevronRight : ChevronLeft)}</button>
 <button type="button" data-step="0">${tr("Today")}</button>
 <button type="button" class="icon" data-step="1" aria-label="${tr("Next month")}">${icon(rtl ? ChevronLeft : ChevronRight)}</button></div>
 <div class="goalGrid"></div><div class="dayKey">${icon(Check, 15)}${tr("Checked in")}</div>`;
  let month = first(start);
  function draw() {
    if (draft) root.querySelector(".draftTotal").textContent =
      goalSummary({ ...goal, dates: [...dates] });
    root.querySelector(".monthBar strong").textContent = monthLabel(month);
    const offset = (month.getDay() + (rtl ? 1 : 0)) % 7;
    const next = move(month, 1);
    let cells = Array.from(
      { length: 7 },
      (_, i) =>
        `<small>${rtl ? ["ش", "ی", "د", "س", "چ", "پ", "ج"][i] : weekday(shift(month, i - offset))}</small>`,
    ).join("");
    for (let d = month; d < next; d = shift(d, 1)) {
      const key = iso(d),
        done = dates.has(key),
        label = full(d) + (done ? " · " + tr("Checked in") : "");
      const tag = draft ? "button" : "time";
      const attrs = draft
        ? `type="button" data-date="${key}" aria-pressed="${done}" ${key > day() && !done ? "disabled" : ""}`
        : `datetime="${key}"`;
      cells += `<${tag} ${attrs} aria-label="${label}" title="${label}" class="${done ? "checked" : ""}" ${d === month ? 'style="grid-column:' + (offset + 1) + '"' : ""} ${key === day() ? 'aria-current="date"' : ""}>${num(dayOf(d))}${done ? icon(Check, 12) : ""}</${tag}>`;
    }
    root.querySelector(".goalGrid").innerHTML = cells;
  }
  root.onclick = (e) => {
    const date = e.target.closest("[data-date]")?.dataset.date;
    if (draft && date) {
      if (dates.has(date)) dates.delete(date);
      else if (date <= day()) dates.add(date);
      draw();
      root.querySelector(`[data-date="${date}"]`).focus({ preventScroll: true });
      return;
    }
    const button = e.target.closest("[data-step]");
    if (!button) return;
    const step = Number(button.dataset.step);
    month = step ? move(month, step) : first(start);
    draw();
  };
  draw();
}
function dailySection(goal) {
  const goals = goal
    ? [goal]
    : db.goals.filter(
        (g) =>
          g.type === "daily" &&
          (earned(g) < g.target || g.dates.includes(day())),
      );
  if (!goals.length) return "";
  const history = goal ? [...new Set(goal.dates)].sort().reverse() : [];
  return `<section class="daily"><h2>${tr(goal ? "Today" : "Daily goals")}</h2>${goals.map(dailyCard).join("")}
 ${
   goal
     ? `<p>${tr("One check-in per day. Skipped days keep your progress.")}</p>
 <div id="goalCalendar"></div>
 <details><summary>${tr("Check-in history")}</summary>
 <div class="history">${history.map((date) => `<span>${icon(Check, 15)}${new Date(date + "T12:00").toLocaleDateString(locale(), { dateStyle: "medium" })}</span>`).join("") || tr("No check-ins yet.")}</div></details>`
     : ""
 }</section>`;
}
function targetControls(input, decrease, increase) {
  const label = input.parentElement;
  const group = document.createElement("div");
  group.className = "targetControls";
  input.id = label.htmlFor = "target-" + input.name;
  label.after(group);
  const min = input.name === "days" ? 1 : 0;
  const max = Number(input.max || 999999);
  function stepButton(delta, title) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = delta < 0 ? "−" : "+";
    button.setAttribute("aria-label", tr(title));
    button.setAttribute("aria-controls", input.id);
    button.onclick = () => {
      const value = readNumber(input.value);
      if (!Number.isInteger(value) || input.validity.badInput) {
        input.reportValidity();
        return;
      }
      input.value = num(Math.max(min, Math.min(max, value + delta)));
      input.dispatchEvent(new Event("input", { bubbles: true }));
    };
    return button;
  }
  group.append(stepButton(-1, decrease), input, stepButton(1, increase));
  const wrapper = document.createElement("div");
  wrapper.className = "targetField";
  label.before(wrapper);
  wrapper.append(label, group);
}

function goalForm(g) {
  modal(
    g ? "Edit goal" : "New goal",
    `
    <label>${tr("Goal or test name")}<input name="name" autofocus required pattern=".*\\S.*" maxlength="28" placeholder="${tr("Your Goal")}" value="${escape(g?.name || "")}"></label>
    ${g ? "" : `<div class="goalType"><label><input type="radio" name="type" value="time" checked>${tr("Time goal")}</label><label><input type="radio" name="type" value="daily">${tr("Daily goal")}</label></div>`}
    <div id="dayTarget" hidden><label>${tr("Target days")}<input name="days" inputmode="numeric" placeholder="${num(50)}" maxlength="6" value="${g?.type === "daily" ? num(g.target) : ""}"></label>
    <p>${tr("One check-in per day. Skipped days keep your progress.")}</p></div>
    <div id="timeTarget"><h3>${tr("Target time")}</h3>${fields(g?.target)}
    <p>${tr("Completed tasks and logged focus minutes count toward this goal.")}</p></div>
    ${g ? `<button class="danger" data-action="removeGoal" type="button">${tr("Delete goal")}</button>` : ""}`,
    g ? "Save changes" : "Create goal",
    (data) => {
      const daily = (g?.type || data.type) === "daily";
      const target = daily ? readNumber(data.days) : getMinutes(data, true);
      if (daily && (!/^[۰-۹٠-٩0-9]+$/.test(data.days) || target < 1)) {
        const field = dialog.querySelector("[name=days]");
        field.setCustomValidity(tr("Enter at least one day."));
        field.reportValidity();
        field.oninput = () => field.setCustomValidity("");
        return;
      }
      if (!target) return;
      const goal = { name: data.name.trim(), target, id: g?.id || id() };
      if (daily) Object.assign(goal, { type: "daily", dates: g?.dates || [] });
      if (g) Object.assign(g, goal);
      else db.goals.push(goal);
      view = goal.id;
      filter = "";
      expanded = true;
      finish();
    },
  );
  const inputs = dialog.querySelector("form").elements;
  targetControls(inputs.hours, "Decrease hours", "Increase hours");
  targetControls(inputs.minutes, "Decrease minutes", "Increase minutes");
  targetControls(inputs.days, "Decrease days", "Increase days");
  function switchType() {
    const daily = g
      ? g.type === "daily"
      : dialog.querySelector("[name=type]:checked").value === "daily";
    $("#dayTarget").hidden = !daily;
    $("#timeTarget").hidden = daily;
    for (const input of $("#timeTarget").querySelectorAll("input"))
      input.disabled = daily;
    dialog.querySelector("[name=days]").disabled = !daily;
  }
  dialog
    .querySelectorAll("[name=type]")
    .forEach((x) => (x.onchange = switchType));
  switchType();
}
const views = {
  Today: Sun,
  Upcoming: CalendarDays,
  "All tasks": Layers,
  Important: Star,
  Completed: CircleCheck,
  Notes: NotebookPen,
};
const listFor = (value) => db.lists.find((l) => l.id === value);
function matches(t, v) {
  switch (v) {
    case "Today":
      return t.date === today;
    case "Upcoming":
      return t.date > today;
    case "All tasks":
      return true;
    case "Important":
      return t.star;
    case "Completed":
      return t.done;
    default:
      return t.list === v || t.goal === v;
  }
}
function button(action, label, shape, extra = "", size = 18) {
  return `<button type="button" class="icon ${extra}" data-action="${action}" aria-label="${tr(label)}" title="${tr(label)}">${icon(shape, size)}</button>`;
}
function nav(value, name, symbol) {
  const count =
    value === "Notes"
      ? db.notes.length
      : db.tasks.filter(
          (t) => matches(t, value) && (value === "Completed" || !t.done),
        ).length;
  return `<button class="nav ${view === value ? "selected" : ""}" data-action="view" data-id="${value}">${symbol}<span>${escape(name)}</span><small>${count ? num(count) : ""}</small></button>`;
}
const brand = `<div class="brand"><img src="${logo}" alt="">Dayridge</div>`;

function row(t) {
  const l = listFor(t.list),
    goal = goalFor(t.goal);
  const date =
    t.date === today
      ? ""
      : new Date(t.date + "T12:00").toLocaleDateString(locale(), {
          month: "short",
          day: "numeric",
        });
  const time = t.time
    ? new Date("2000-01-01T" + t.time).toLocaleTimeString(locale(), {
        hour: "numeric",
        minute: "2-digit",
      })
    : "";
  return `<article data-id="${t.id}" class="${t.done ? "done" : ""}">
    ${button("toggle", t.done ? "Reopen task" : "Complete task", Check, "circle", 14)}
    <button class="title" data-action="edit"><span>${escape(taskName(t))}</span>${t.duration ? `<small>${goal ? icon(Target, 14) + escape(goal.name) + " · " : ""}${duration(t.duration)}${t.focusMinutes ? " · " + duration(t.focusMinutes) + " " + tr("focused") : ""}</small>` : ""}</button>
    <div class="meta">${date || time ? icon(Clock, 15) : ""}${[date, time].filter(Boolean).join(" · ")}</div>
    <div class="tag">${l ? `<span style="--color:${l.color}">${escape(listName(l))}</span>` : ""}</div>
    ${button("star", t.star ? "Remove from important" : "Mark important", Star, t.star ? "gold" : "", 20)}
    ${button("actions", "Task options", Ellipsis, "", 20)}
  </article>`;
}
const watch = createWatch({ tr, icon, modal, notify, logSession });
function logSession(ms, stamp, consume) {
  const minutes = Math.max(1, Math.round(ms / 60000));
  const choices = [...db.tasks].sort(
    (a, b) =>
      Number(a.done) - Number(b.done) ||
      Number(b.date === today) - Number(a.date === today),
  );
  modal(
    "Save to task",
    `
 <div dir="ltr" class="sessionTime">${stamp}</div>
 <div class="sessionTotals"><strong>${tr("Time to save")} · ${duration(minutes)}</strong>${tr("Rounded to the nearest minute, minimum 1 minute.")}</div>
 <label>${tr("Task")}<select name="task"><option value="">${tr("New task")}</option>${choices.map((t) => `<option value="${t.id}">${t.done ? "✓ " : ""}${escape(taskName(t))} · ${t.date === today ? tr("Today") : t.date}</option>`).join("")}</select></label>
 <div id="sessionNew">
 <label>${tr("Task name")}<input name="title" maxlength="160" required pattern=".*\\S.*" placeholder="${tr("What needs doing?")}"></label>
 <label>${tr("Goal")}<select name="goal"><option value="">${tr("No goal")}</option>${db.goals
   .filter((g) => g.type !== "daily")
   .map(
     (g) =>
       `<option value="${g.id}" ${g.id === view ? "selected" : ""}>${escape(g.name)}</option>`,
   )
   .join("")}</select></label>
 </div>
 <div id="sessionExisting" hidden>
 <label>${tr("Choose how to save")}<select name="mode"><option value="add">${tr("Add to existing time")}</option><option value="replace">${tr("Replace existing time")}</option></select></label>
 <div class="sessionTotals" aria-live="polite"></div></div>
 <label class="inline"><input name="complete" type="checkbox" checked>${tr("Mark as completed")}</label>
 <p>${tr("Save resets the stopwatch and clears laps.")}</p><div class="danger" id="sessionError" role="alert"></div>`,
    "Save session",
    (data) => {
      const existing = db.tasks.find((t) => t.id === data.task);
      const task = existing
        ? { ...existing }
        : {
            id: id(),
            date: day(),
            time: "",
            notes: "",
            list: listFor(view)?.id || filter,
            star: false,
            title: data.title.trim(),
            goal: data.goal,
          };
      task.duration = minutes + (data.mode === "add" ? task.duration || 0 : 0);
      task.loggedDays = data.mode === "add" ? { ...task.loggedDays } : {};
      const savedDay = day();
      task.loggedDays[savedDay] = (task.loggedDays[savedDay] || 0) + minutes;
      setCompletion(task, !!data.complete);
      if (task.focusMinutes)
        task.focusMinutes = Math.min(task.focusMinutes, task.duration);
      const original = db.tasks;
      db.tasks = existing
        ? original.map((t) => (t === existing ? task : t))
        : [task, ...original];
      if (!save()) {
        db.tasks = original;
        $("#sessionError").textContent = tr(
          "Could not save. Your stopwatch session is still available.",
        );
        return;
      }
      consume();
      filter = "";
      if (!matches(task, view))
        view = task.date === day() ? "Today" : "All tasks";
      expanded = true;
      close();
      render();
      notify(tr("Time saved") + " · " + duration(task.duration));
    },
  );
  const form = dialog.querySelector("form");
  function preview() {
    const task = db.tasks.find((t) => t.id === form.elements.task.value);
    $("#sessionNew").hidden = !!task;
    form.elements.title.disabled = !!task;
    $("#sessionExisting").hidden = !task;
    if (!task) return;
    const before = task.duration || 0;
    const after = minutes + (form.elements.mode.value === "add" ? before : 0);
    const goal = goalFor(task.goal);
    $("#sessionExisting .sessionTotals").textContent =
      tr("Task duration") +
      " · " +
      duration(before) +
      " → " +
      duration(after) +
      (goal ? " · " + goal.name : "");
  }
  form.elements.task.onchange = preview;
  form.elements.mode.onchange = preview;
}
const pomo = createPomodoro({
  getDB: () => db,
  save,
  render,
  modal,
  notify,
  tr,
  icon,
  escape,
  taskName,
  goalFor,
  duration,
  num,
  readNumber,
  day,
});
window.addEventListener("storage", (event) => {
  if (event.key !== (active ? key + "-" + active : key) || !event.newValue)
    return;
  const incoming = JSON.parse(event.newValue);
  if (!incoming.tasks || !incoming.lists) return;
  clearExamples(incoming);
  const changed =
    JSON.stringify(incoming.pomodoro) !== JSON.stringify(db.pomodoro);
  Object.assign(db, incoming);
  if (!Object.hasOwn(views, view) && !goalFor(view) && !listFor(view))
    view = "Today";
  if (!listFor(filter)) filter = "";
  render();
  if (changed && pomo.visible()) pomo.open();
});
function setCompletion(task, done) {
  if (done && !task.done) task.completedOn = day();
  if (!done) delete task.completedOn;
  task.done = done;
}

let weeksBack = 0;
function activityByDay() {
  const days = new Map(
    Array.from({ length: 7 }, (_, i) => [
      iso(shift(noon(today), i - 6 - weeksBack * 7)),
      [],
    ]),
  );
  for (const task of db.tasks) {
    const completion = task.done && (task.completedOn || task.date);
    // Dated sessions already form part of the task duration.
    let remaining = task.duration || 0;
    const logged = task.loggedDays || {};
    for (const [date, minutes] of Object.entries(logged)) {
      remaining -= minutes;
      if (date !== completion)
        days.get(date)?.push({ name: taskName(task), minutes });
    }
    if (completion)
      days.get(completion)?.push({
        name: taskName(task),
        estimated: !task.completedOn,
        completed: true,
        minutes: remaining + (logged[completion] || 0),
      });
  }
  for (const goal of db.goals) {
    if (goal.type !== "daily") continue;
    for (const date of new Set(goal.dates)) {
      days.get(date)?.push({ name: goal.name, daily: true });
    }
  }
  return days;
}

function activityTotals(items) {
  const count = items.filter((item) => item.completed).length;
  const checks = items.filter((item) => item.daily).length;
  const minutes = items.reduce((sum, item) => sum + (item.minutes || 0), 0);
  const summary = [
    num(count) + " " + tr("tasks completed"),
    num(checks) + " " + tr("check-ins"),
    duration(minutes),
  ].join(" · ");
  return { count, checks, minutes, summary };
}

function activityStrip() {
  const days = activityByDay();
  const dates = [...days.keys()].map(noon);
  const range = new Intl.DateTimeFormat(locale(), {
    month: "short",
    day: "numeric",
    ...(weeksBack ? { year: "numeric" } : {}),
  });
  const weekday = new Intl.DateTimeFormat(locale(), {
    weekday: persian() ? "narrow" : "short",
  });
  const number = new Intl.DateTimeFormat(locale(), { day: "numeric" });
  const full = new Intl.DateTimeFormat(locale(), { dateStyle: "full" });
  const cells = dates
    .map((date) => {
      const key = iso(date),
        items = days.get(key),
        { count, checks, minutes, summary } = activityTotals(items);
      const estimate = items.some((item) => item.estimated);
      const label = [
        full.format(date),
        summary,
        estimate ? tr("Includes estimated dates") : "",
      ]
        .filter(Boolean)
        .join(" · ");
      return `<button data-action="activity" data-id="${key}" aria-haspopup="dialog"
      aria-label="${label}" title="${label}" ${key === today ? 'aria-current="date"' : ""}
      class="activityDay level${Math.min(4, count + checks)}">
      <time datetime="${key}">${weekday.format(date)} <strong>${number.format(date)}</strong></time>
      <span>${icon(Check, 13)}${estimate ? "≈" : ""}${num(count)}</span>
      <bdi dir="ltr" class="dayTime">${num(Math.floor(minutes / 60))}:${num(Math.floor((minutes % 60) / 10))}${num(minutes % 10)}</bdi></button>`;
    })
    .join("");
  const arrow = (direction, label, shape, disabled = false) =>
    `<button type="button" class="icon" data-action="week" data-id="${direction}" aria-label="${tr(label)}" title="${tr(label)}" ${disabled ? "disabled" : ""}>${icon(shape, 18)}</button>`;
  return `<section class="week" aria-label="${tr("Weekly activity")}">
    <div class="weekHeader"><h2>${tr("Weekly activity")}</h2>
    <div class="weekNav">
    ${weeksBack ? `<button type="button" data-action="week" data-id="current">${tr("Today")}</button>` : ""}
    ${arrow("previous", "Previous week", persian() ? ChevronRight : ChevronLeft)}
    <small aria-live="polite">${range.formatRange(dates[0], dates[6])}</small>
    ${arrow("next", "Next week", persian() ? ChevronLeft : ChevronRight, !weeksBack)}</div></div>
    <div class="activityDays">${cells}</div></section>`;
}

function showActivity(date) {
  const items = activityByDay().get(date);
  if (!items) return;
  const title = noon(date).toLocaleDateString(locale(), { dateStyle: "full" });
  const rows = items
    .map(
      (
        item,
      ) => `<li>${icon(item.daily ? Target : item.completed ? Check : Clock, 17)}
    <bdi>${escape(item.name)}${item.estimated ? " ≈" : ""}</bdi>
    <small>${item.daily ? tr("Checked in") : duration(item.minutes)}</small></li>`,
    )
    .join("");
  modal(
    title,
    rows
      ? `<p>${activityTotals(items).summary}</p><ul class="activityLog">${rows}</ul>${items.some((item) => item.estimated) ? `<p>${tr("≈ Scheduled date used because the completion date was not recorded.")}</p>` : ""}`
      : `<p>${tr("No completed tasks or check-ins.")}</p>`,
  );
}

function noteSection(goal) {
  const notes = goal
    ? db.notes.filter((note) => note.goal === goal.id)
    : db.notes;
  const format = new Intl.DateTimeFormat(locale(), {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const cards = notes
    .map((note) => {
      const linked = goalFor(note.goal);
      return `<button class="noteCard" data-action="editNote" data-id="${note.id}" aria-haspopup="dialog">
      <small>${icon(NotebookPen, 16)}${format.format(note.updatedAt)}${icon(Pencil, 15)}</small>
      ${note.title ? `<strong dir="auto">${escape(note.title)}</strong>` : ""}
      <span dir="auto">${escape(note.body)}</span>
      ${linked && !goal ? `<em>${icon(Target, 14)}<bdi>${escape(linked.name)}</bdi></em>` : ""}
    </button>`;
    })
    .join("");
  return `<section class="notebook"><div class="noteHead">
    <h2>${goal ? tr("Notes") : tr("All notes")}</h2><b>${num(notes.length)}</b>
    <button class="primary" data-action="newNote">${icon(Plus, 17)}${tr("Add note")}</button></div>
    ${cards ? `<div class="noteGrid">${cards}</div>` : goal ? "" : `<div class="empty">${icon(NotebookPen, 32)}${tr("No notes yet. Add your first note above.")}</div>`}
  </section>`;
}

function saveNotes(notes) {
  const previous = db.notes;
  db.notes = notes;
  if (!save()) {
    db.notes = previous;
    alert(
      tr("Could not save your changes. Check available storage and try again."),
    );
    return;
  }
  close();
  render();
}

function noteForm(note) {
  const linked = note ? note.goal : goalFor(view)?.id;
  modal(
    note ? "Edit note" : "Add note",
    `
    <label>${tr("Title (optional)")}<input dir="auto" name="noteTitle" maxlength="160" value="${escape(note?.title || "")}"></label>
    <label>${tr("Note")}<textarea dir="auto" autofocus name="body" rows="8" placeholder="${tr("Write a note…")}"></textarea></label>
    <p role="alert" hidden id="noteError" class="danger">${tr("Write something before saving your note.")}</p>
    <label>${tr("Goal")}<select name="goal"><option value="">${tr("No goal")}</option>
    ${db.goals.map((g) => `<option value="${g.id}" ${linked === g.id ? "selected" : ""}>${escape(g.name)}</option>`).join("")}</select></label>
    ${note ? `<button type="button" class="danger" data-action="deleteNote">${icon(Trash2, 16)}${tr("Delete note")}</button>` : ""}
    `,
    "Save note",
    ({ noteTitle, body, goal }) => {
      if (!body.trim()) {
        $("#noteError").hidden = false;
        field.setAttribute("aria-invalid", "true");
        field.focus();
        return;
      }
      const entry = {
        id: note?.id || id(),
        title: noteTitle.trim(),
        body,
        goal: goalFor(goal)?.id || "",
        updatedAt: Date.now(),
      };
      saveNotes([entry, ...db.notes.filter((n) => n.id !== entry.id)]);
    },
  );
  const field = dialog.querySelector("textarea");
  field.value = note?.body || "";
  field.setAttribute("aria-describedby", "noteError");
  field.oninput = () => {
    if (field.value.trim()) {
      $("#noteError").hidden = true;
      field.removeAttribute("aria-invalid");
    }
  };
  if (note)
    dialog.querySelector("[data-action=deleteNote]").onclick = (event) => {
      event.stopPropagation();
      if (confirm(tr("Delete this note permanently?")))
        saveNotes(db.notes.filter((n) => n.id !== note.id));
    };
}

function render() {
  const list = listFor(view),
    goal = goalFor(view),
    name = goal?.name || (list ? listName(list) : tr(view));
  document.documentElement.lang = persian() ? "fa" : "en";
  document.documentElement.dir = persian() ? "rtl" : "ltr";
  $("header").innerHTML =
    button("sidebar", "Toggle sidebar", Menu) + brand + preferences();
  document.documentElement.dataset.theme = db.theme;
  document.title = name + " | Dayridge";
  $("aside").innerHTML =
    `<div class="top">${brand}${button("sidebar", "Toggle sidebar", PanelLeftClose)}</div>
  ${preferences()}<button class="search" data-action="search">${icon(Search, 17)}${tr("Search")} <kbd>Ctrl K</kbd></button>
  ${Object.entries(views)
    .map(([v, s]) => nav(v, tr(v), icon(s, 20)))
    .join("")}
  <div class="lists">${tr("Goals")} ${button("goal", "New goal", Plus)}</div>
  ${db.goals.map((g) => `<button class="nav goal ${view === g.id ? "selected" : ""}" data-action="view" data-id="${g.id}">${icon(Target)}<span>${escape(g.name)}<small>${goalSummary(g)}</small></span></button>`).join("") || `<button class="nav" data-action="goal">${icon(Target)}${tr("Add goal")}</button>`}
  <div class="lists">${tr("My lists")} ${button("list", "New list", Plus)}</div>
  ${db.lists.map((l) => nav(l.id, listName(l), `<i style="color:${l.color}">${icon(Hash, 19)}</i>`)).join("")}
  <button class="nav muted" data-action="list">${icon(Plus)}${tr("Add list")}</button>
  <footer><button class="nav" data-action="profiles" aria-haspopup="dialog">${icon(Users)}<span dir="auto">${escape(profiles().items.find((p) => p.id === active)?.name || tr("Default profile"))}</span>${icon(persian() ? ChevronLeft : ChevronRight, 16)}</button><button class="nav" data-action="settings" aria-haspopup="dialog">${icon(Settings)}${tr("Settings")}</button></footer>`;
  const tasks = db.tasks.filter(
    (t) => matches(t, view) && (!filter || t.list === filter),
  );
  if (sort === "Time" || (view === "Upcoming" && sort === "Default"))
    tasks.sort((a, b) =>
      (a.date + (a.time || "z")).localeCompare(b.date + (b.time || "z")),
    );
  if (sort === "Important first") tasks.sort((a, b) => b.star - a.star);
  if (sort === "Alphabetical")
    tasks.sort((a, b) => a.title.localeCompare(b.title));
  const done = tasks.filter((t) => t.done),
    open = tasks.filter((t) => !t.done);
  const shown = view === "Completed" ? done : open;
  // Keep the landscape mounted so task updates never restart its animation.
  if (!$(".hero")) {
    $("main").innerHTML = `<div class="restore"></div>
      <section class="hero">${art}<div class="intro"></div></section>
      <div id="taskContent"></div>`;
    animateUndergrowth($(".hero"));
  }
  $(".restore").innerHTML = button("sidebar", "Show sidebar", PanelLeftOpen);
  $(".intro").innerHTML = `
  <div class="date">${goal ? tr("Goal progress") : new Date().toLocaleDateString(locale(), { weekday: "long", month: "long", day: "numeric" })}</div>
  <h1>${escape(name)}${goal ? button("goalEdit", "Edit goal", Pencil) : list ? button("listEdit", "Edit list", Pencil) : ""}</h1>
  <div class="progress"><div style="width:${goal ? Math.min(100, (100 * earned(goal)) / goal.target) : (100 * done.length) / (tasks.length || 1)}%"></div></div>
  <div class="summary">${goal ? goalSummary(goal) : persian() ? `${num(done.length)} از ${num(tasks.length)} کار انجام شده` : `${done.length} of ${tasks.length} tasks completed`}</div>
  `;
  if (view === "Notes") {
    $(".intro .progress").remove();
    $(".intro .summary").remove();
    $("#taskContent").innerHTML = noteSection();
  } else
    $("#taskContent").innerHTML =
      goal?.type === "daily"
        ? dailySection(goal)
        : `${view === "Today" ? activityStrip() + dailySection() : ""}<section class="tools"><h2>${tr("Tasks")}</h2><b>${num(shown.length)}</b>
  <div class="spacer"></div>
  ${!goal ? `<button class="sort newGoal" aria-label="${tr("Add goal")}" data-action="goal">${icon(Target, 17)}<span>${tr("Add goal")}</span></button>` : ""}
  <button class="icon" type="button" data-pomo="open" aria-haspopup="dialog" aria-label="${tr("Pomodoro")}" title="${tr("Pomodoro")}">${tomato}</button>
  ${watch.launcher()}
  ${list ? "" : button("filter", "Filter by list", SlidersHorizontal, filter ? "active" : "")}
  <button aria-label="${tr("Sort tasks")}" class="sort" data-action="sort">${icon(ArrowUpDown, 17)}<span>${sort === "Default" ? tr("Sort") : tr(sort)}</span></button>
  <button class="primary" data-action="add">${icon(Plus, 19)}${tr("Add task")}</button></section>
  ${filter ? `<button class="chip" data-action="clear">${escape(listName(listFor(filter)))} ${icon(X, 14)}</button>` : ""}
  ${shown.map(row).join("") || `<div class="empty">${icon(ListChecks, 32)}${done.length ? tr("All caught up!") : tr("No tasks here yet.")}</div>`}
  ${done.length && view !== "Completed" ? `<button class="completed" data-action="expand" aria-expanded="${expanded}">${icon(expanded ? ChevronDown : ChevronRight, 17)}${tr("Completed")} <b>${num(done.length)}</b></button>${expanded ? done.map(row).join("") : ""}` : ""}`;
  if (goal) {
    $("#taskContent").insertAdjacentHTML("afterbegin",
      `<button class="adjustProgress" data-action="adjustProgress" aria-haspopup="dialog">${icon(Pencil, 16)}${tr("Adjust progress")}</button>`);
    $("#taskContent").insertAdjacentHTML("beforeend", noteSection(goal));
  }
  if (goal?.type === "daily") mountHistory(goal);
  watch.refresh();
  pomo.refresh();
}
function profileDialog() {
  const items = [{ id: "", name: tr("Default profile") }, ...profiles().items];
  modal(
    "Local profiles",
    `<p>${tr("Anyone using this app can switch profiles. Data stays on this device.")}</p>
  ${items.map((p) => `<button type="button" class="nav" data-action="switchProfile" data-id="${p.id}" ${p.id === active ? "disabled" : ""}>${icon(p.id === active ? Check : Users)}${escape(p.name)}</button>`).join("")}
  <label>${tr("New profile name")}<input name="profile" required maxlength="32" pattern=".*\\S.*"></label>`,
    "Create profile",
    ({ profile }) => {
      const name = profile.trim();
      if (items.some((p) => p.name.toLowerCase() === name.toLowerCase()))
        return alert(tr("Choose a different name."));
      try {
        chooseProfile(null, name, {
          tasks: [],
          lists: [],
          goals: [],
          notes: [],
          language: db.language,
          theme: db.theme,
        });
      } catch {
        alert(tr("Storage unavailable. Changes are temporary."));
      }
    },
  );
}
function modal(title, body, submit, handler) {
  dialog.innerHTML = `<form><div class="top"><h2>${tr(title)}</h2>${button("close", "Close", X)}</div>${body}
  ${submit ? `<div class="end"><button type="button" data-action="close">${tr("Cancel")}</button><button class="primary">${tr(submit)}</button></div>` : ""}</form>`;
  dialog.querySelector("form").onsubmit = (e) => {
    e.preventDefault();
    if (handler) handler(Object.fromEntries(new FormData(e.target)));
  };
  const nameInput = dialog.querySelector("input[name=name],input[name=title]");
  if (nameInput) {
    const kind =
      nameInput.name === "title"
        ? "task"
        : dialog.querySelector(".palette")
          ? "list"
          : "goal";
    const copy = {
      task: [
        "What would you like to do?",
        "Add a task name, like “Read a chapter”.",
      ],
      goal: ["Give your goal a name", "Try something like “Morning walks”."],
      list: ["Give your list a name", "Try something like “Weekend plans”."],
    }[kind];
    const hint = document.createElement("div");
    hint.className = "timeError nameHint";
    hint.id = "nameHint";
    hint.hidden = true;
    hint.setAttribute("role", "alert");
    nameInput.closest("label").after(hint);
    nameInput.oninvalid = (e) => {
      e.preventDefault();
      hint.hidden = false;
      hint.innerHTML =
        icon(Pencil, 19) +
        "<div><strong>" +
        tr(copy[0]) +
        "</strong>" +
        tr(copy[1]) +
        "</div>";
      nameInput.setAttribute("aria-invalid", "true");
      nameInput.setAttribute("aria-describedby", hint.id);
      nameInput.focus();
    };
    nameInput.oninput = () => {
      if (!nameInput.value.trim()) return;
      hint.hidden = true;
      nameInput.removeAttribute("aria-invalid");
      nameInput.removeAttribute("aria-describedby");
    };
  }
  if (!dialog.open) dialog.showModal();
  dialog.querySelector("[autofocus]")?.focus();
}
function finish() {
  dialog.close();
  save();
  render();
}
function taskForm(t) {
  const linked = t ? t.goal : goalFor(view)?.id;
  const current = t?.list ?? (listFor(view)?.id || filter);
  modal(
    t ? "Edit task" : "Add task",
    `
    <label>${tr("Task name")}<input autofocus required pattern=".*\\S.*" maxlength="160" name="title" placeholder="${tr("What needs doing?")}" value="${escape(t ? taskName(t) : "")}"></label>
    <label>${tr("Notes")}<textarea name="notes" placeholder="${tr("Add details…")}">${escape(t?.notes || "")}</textarea></label>
    <div class="scheduleFields"></div>
    <div class="pair"><label>${tr("List")}<select name="list"><option value="">${tr("No list")}</option>${db.lists.map((l) => `<option value="${l.id}" ${current === l.id ? "selected" : ""}>${escape(listName(l))}</option>`).join("")}</select></label>
    <label>${tr("Goal")}<select name="goal"><option value="">${tr("No goal")}</option>${db.goals
      .filter((g) => g.type !== "daily")
      .map(
        (g) =>
          `<option value="${g.id}" ${linked === g.id ? "selected" : ""}>${escape(g.name)}</option>`,
      )
      .join("")}</select></label></div>
    <h3>${tr("Time spent")}</h3>${fields(t?.duration)}${t?.focusMinutes ? `<p>${duration(t.focusMinutes)} ${tr("focused")} · ${tr("Included in total time")}</p>` : ""}
    <label class="inline"><input name="star" type="checkbox" ${(t ? t.star : view === "Important") ? "checked" : ""}>${tr("Important")}</label>`,
    t ? "Save changes" : "Add task",
    ({ hours, minutes, ...data }) => {
      const duration = getMinutes({ hours, minutes }, data.goal);
      if (duration === null) return;
      const task = {
        id: id(),
        done: false,
        ...t,
        ...data,
        duration,
        title: data.title.trim(),
        star: !!data.star,
      };
      if (task.focusMinutes)
        task.focusMinutes = Math.min(task.focusMinutes, task.duration);
      if (task.loggedDays) {
        let left = task.duration;
        task.loggedDays = { ...task.loggedDays };
        for (const date of Object.keys(task.loggedDays).sort()) {
          if (!left) delete task.loggedDays[date];
          else {
            task.loggedDays[date] = Math.min(left, task.loggedDays[date]);
            left -= task.loggedDays[date];
          }
        }
      }
      if (t) Object.assign(t, task);
      else db.tasks.unshift(task);
      if (!matches(task, view) || (filter && task.list !== filter)) {
        filter = "";
        view =
          task.date === today
            ? "Today"
            : task.date > today
              ? "Upcoming"
              : "All tasks";
      }
      finish();
    },
  );
  mountSchedule(dialog.querySelector(".scheduleFields"), {
    date: t?.date || day(view === "Upcoming" ? 1 : 0),
    time: t?.time || "",
    tr,
    icon,
    locale: locale(),
    num,
    readNumber,
    day,
  });
}
function listForm(l) {
  modal(
    l ? "Edit list" : "New list",
    `
  <label>${tr("List name")}<input required pattern=".*\\S.*" maxlength="28" autofocus name="name" value="${escape(l ? listName(l) : "")}"></label>
  <div class="palette">${colors.map((c) => `<input type="radio" name="color" aria-label="${c}" value="${c}" style="--color:${c}" ${(l?.color || colors[0]) === c ? "checked" : ""}>`).join("")}</div>
  ${l ? `<button type="button" class="danger" data-action="removeList">${tr("Delete list")}</button>` : ""}`,
    l ? "Save changes" : "Create list",
    (data) => {
      if (l) Object.assign(l, data);
      else {
        view = id();
        db.lists.push({ ...data, id: view });
        filter = "";
      }
      finish();
    },
  );
}
function choice(action, title, items) {
  modal(
    title,
    items
      .map(
        ([value, name, selected]) =>
          `<button type="button" class="nav" data-action="${action}" data-id="${value}">${escape(name)}${selected ? icon(Check) : ""}</button>`,
      )
      .join(""),
  );
}

function search() {
  modal(
    "Search tasks and notes",
    `<input autofocus type="search" placeholder="${tr("Search titles and notes")}" aria-label="${tr("Search tasks and notes")}"><div id="results"></div>`,
  );
  const field = dialog.querySelector("input");
  field.oninput = () => {
    const notes = db.notes
      .filter((n) =>
        (n.title + " " + n.body)
          .toLowerCase()
          .includes(field.value.toLowerCase()),
      )
      .map(
        (n) =>
          `<button type="button" class="nav" data-action="editNote" data-id="${n.id}">${icon(NotebookPen)}<span>${escape(n.title || n.body)}</span></button>`,
      )
      .join("");
    $("#results").innerHTML =
      notes +
        db.tasks
          .filter((t) =>
            (taskName(t) + " " + t.notes)
              .toLowerCase()
              .includes(field.value.toLowerCase()),
          )
          .map(
            (t) =>
              `<button class="nav" type="button" data-action="edit" data-id="${t.id}">${t.done ? icon(CircleCheck) : ""}${escape(taskName(t))}</button>`,
          )
          .join("") || tr("No matching tasks or notes");
  };
  field.oninput();
}
function close() {
  dialog.close();
  document.body.classList.remove("drawer");
}
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !e.defaultPrevented) close();
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k" && !dialog.open) {
    e.preventDefault();
    search();
  }
});
dialog.onclick = (e) => {
  if (e.target === dialog) close();
};
document.addEventListener("click", (e) => {
  const target = e.target.closest("[data-action]");
  if (!target) return;
  const value = target.closest("[data-id]")?.dataset.id;
  const t = db.tasks.find((x) => x.id === value);
  switch (target.dataset.action) {
    case "sidebar":
      document.body.classList.toggle(
        matchMedia("(max-width: 800px)").matches ? "drawer" : "collapsed",
      );
      return;
    case "view":
      weeksBack = 0;
      view = value;
      filter = "";
      close();
      window.scrollTo(0, 0);
      break;
    case "close":
      close();
      return;
    case "search":
      close();
      return search();
    case "language":
      db.language = persian() ? "en" : "fa";
      break;
    case "theme":
      db.theme = db.theme === "dark" ? "light" : "dark";
      break;
    case "goal":
      close();
      return goalForm();
    case "newNote":
      return noteForm();
    case "editNote":
      return noteForm(db.notes.find((n) => n.id === value));
    case "checkDay": {
      const goal = goalFor(value),
        date = day();
      if (
        goal?.type !== "daily" ||
        goal.dates.includes(date) ||
        earned(goal) >= goal.target
      )
        return;
      goal.dates.push(date);
      notify(escape(goal.name) + " · " + goalSummary(goal));
      break;
    }
    case "adjustProgress":
      return adjustProgress(goalFor(view));
    case "goalEdit":
      return goalForm(goalFor(view));
    case "removeGoal":
      return modal(
        "Delete goal?",
        tr(
          goalFor(view)?.type === "daily"
            ? "This will delete the check-in history."
            : "Linked tasks will keep their time and become independent.",
        ) +
          (db.notes.some((n) => n.goal === view)
            ? " " + tr("Linked notes will stay in Notes.")
            : ""),
        "Delete goal",
        () => {
          db.goals = db.goals.filter((g) => g.id !== view);
          for (const note of db.notes) if (note.goal === view) note.goal = "";
          db.tasks.forEach((t) => {
            if (t.goal === view) t.goal = "";
          });
          view = "All tasks";
          filter = "";
          finish();
        },
      );
    case "list":
      close();
      return listForm();
    case "listEdit":
      return listForm(listFor(view));
    case "removeList":
      return modal(
        "Delete list?",
        tr("Tasks will move to All tasks and keep their dates."),
        "Delete list",
        () => {
          db.lists = db.lists.filter((l) => l.id !== view);
          db.tasks.forEach((t) => {
            if (t.list === view) t.list = "";
          });
          view = "All tasks";
          finish();
        },
      );
    case "week": {
      weeksBack =
        value === "current"
          ? 0
          : Math.max(0, weeksBack + (value === "previous" ? 1 : -1));
      $(".week").outerHTML = activityStrip();
      const next = weeksBack === 0 ? "previous" : value;
      $(`.weekNav [data-id="${next}"]`).focus({ preventScroll: true });
      return;
    }
    case "activity":
      return showActivity(value);
    case "toggle":
      setCompletion(t, !t.done);
      if (goalFor(t.goal))
        notify(
          escape(goalFor(t.goal).name) + " · " + goalSummary(goalFor(t.goal)),
        );
      break;
    case "star":
      t.star = !t.star;
      break;
    case "add":
      return taskForm();
    case "edit":
      return taskForm(t);
    case "expand":
      expanded = !expanded;
      break;
    case "actions":
      return modal(
        `<bdi>${escape(taskName(t))}</bdi>`,
        `<div data-id="${value}">
      <button type="button" class="nav" data-action="edit">${icon(Pencil)}${tr("Edit task")}</button>
      <button type="button" class="nav danger" data-action="delete">${icon(Trash2)}${tr("Delete task")}</button></div>`,
      );
    case "delete": {
      const index = db.tasks.indexOf(t);
      db.tasks.splice(index, 1);
      notify(tr("Task deleted"), () => {
        if (!goalFor(t.goal)) t.goal = "";
        if (!listFor(t.list)) t.list = "";
        db.tasks.splice(index, 0, t);
        save();
        render();
      });
      break;
    }
    case "sort":
      return choice(
        "sorted",
        "Sort tasks",
        ["Default", "Time", "Important first", "Alphabetical"].map((s) => [
          s,
          tr(s),
          s === sort,
        ]),
      );
    case "sorted":
      sort = value;
      break;
    case "filter":
      return choice("filtered", "Filter by list", [
        ["", tr("All lists"), !filter],
        ...db.lists.map((l) => [l.id, listName(l), l.id === filter]),
      ]);
    case "filtered":
      filter = value;
      break;
    case "clear":
      filter = "";
      break;
    case "profiles":
      close();
      return profileDialog();
    case "switchProfile":
      try {
        chooseProfile(value);
      } catch {
        alert(tr("Storage unavailable. Changes are temporary."));
      }
      return;
    case "settings":
      close();
      return modal(
        "Settings",
        `${preferences()}<p>${desktop ? (persian() ? "پشتیبان‌های ویندوز" : "Windows backups") + " · %LOCALAPPDATA%\\Dayridge\\Data" : tr("Tasks and goals are saved in this browser on this device. Clearing site data removes them.")}</p>
    ${desktop ? '<button class="nav" type="button" data-action="restore">' + (persian() ? "بازیابی از فایل JSON" : "Import or restore planner JSON") + "</button>" : ""}
    <button class="nav" type="button" data-action="export">${tr("Export tasks, goals, lists and notes")}</button>`,
      );
    case "restore":
      if (desktop) restore(key, persian());
      return;
    case "export": {
      if (window.DayridgeFiles)
        return window.DayridgeFiles.save(
          "dayridge-" + today + ".json",
          JSON.stringify(db, null, 2),
        );
      const a = document.createElement("a");
      a.href = URL.createObjectURL(
        new Blob([JSON.stringify(db, null, 2)], { type: "application/json" }),
      );
      a.download = "dayridge-" + today + ".json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      return;
    }
  }
  finish();
});
setInterval(() => {
  if (day() !== today) {
    today = day();
    render();
  }
}, 30000);
render();
pomo.tick();

if ("serviceWorker" in navigator && location.hostname.endsWith(".github.io")) {
  navigator.serviceWorker.register("./sw.js").catch(console.warn);
}
