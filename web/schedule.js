import {
  CalendarDays,
  Clock3,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  X,
  Check,
  Sunrise,
  Sun,
  Moon,
} from "lucide";
import "./schedule.css";

const pad = (n) => String(n).padStart(2, "0");
const iso = (d) =>
  [
    String(d.getFullYear()).padStart(4, "0"),
    pad(d.getMonth() + 1),
    pad(d.getDate()),
  ].join("-");
const noon = (s) => new Date(s + "T12:00");
function shift(d, count) {
  const result = new Date(d);
  result.setDate(result.getDate() + count);
  return result;
}

export { iso, noon, shift };
export function calendarMath(rtl) {
  const datePart = new Intl.DateTimeFormat(
    rtl ? "en-US-u-ca-persian" : "en-US",
    { day: "numeric" },
  );
  const dayOf = (d) => Number(datePart.format(d));
  // Move in local calendar days so DST and Persian leap years use browser calendar rules.
  const first = (d) => shift(d, 1 - dayOf(d));
  function move(d, months) {
    let result = first(d);
    for (let i = 0; i < Math.abs(months); i++) {
      result = months < 0 ? first(shift(result, -1)) : first(shift(result, 32));
    }
    return result;
  }

  return { dayOf, first, move };
}
export function mountSchedule(
  root,
  { date, time, tr, icon, locale, num, readNumber, day },
) {
  const rtl = locale === "fa-IR";
  const format = (options) => new Intl.DateTimeFormat(locale, options).format;
  const short = format({ month: "short", day: "numeric", year: "numeric" });
  const clock = format({ hour: "numeric", minute: "2-digit" });
  const timeLabel = (t) => clock(new Date("2000-01-01T" + t));
  const full = format({ dateStyle: "full" });
  const monthName = format({ month: "long" });
  const monthYear = format({ month: "long", year: "numeric" });
  const yearName = format({ year: "numeric" });
  const { dayOf, first, move } = calendarMath(rtl);
  const quick = [
    [0, "Today"],
    [1, "Tomorrow"],
    [7, "In a week"],
  ];
  function drawFields() {
    root.innerHTML = [
      [
        "date",
        "Date",
        CalendarDays,
        date,
        date === day()
          ? tr("Today")
          : date === day(1)
            ? tr("Tomorrow")
            : short(noon(date)),
      ],
      [
        "time",
        "Start time",
        Clock3,
        time,
        time ? timeLabel(time) : tr("Add time"),
      ],
    ]
      .map(
        ([key, title, shape, value, display]) => `
    <div><input type="hidden" name="${key}" value="${value}"><span id="label-${key}">${tr(title)}</span>
    <button type="button" class="scheduleTrigger" data-schedule="${key}" aria-haspopup="dialog" aria-labelledby="label-${key} value-${key}">
    ${icon(shape, 17)}<span id="value-${key}">${display}</span>${icon(ChevronDown, 15)}</button></div>`,
      )
      .join("");
  }
  drawFields();
  root.onclick = (e) => {
    const trigger = e.target.closest("[data-schedule]");
    if (trigger) open(trigger.dataset.schedule);
  };
  function open(source) {
    const picker = document.createElement("dialog");
    picker.className = "schedulePicker";
    picker.setAttribute("aria-labelledby", "scheduleHeading");
    let selected = date,
      cursor = first(noon(date)),
      months = false;
    const now = new Date();
    const base = time || pad(now.getHours()) + ":" + pad(now.getMinutes());
    let pm = Number(base.slice(0, 2)) >= 12;
    const button = (key, content, label = "", cls = "") =>
      `<button type="button" data-pick="${key}" class="${cls}" ${label ? 'aria-label="' + tr(label) + '" title="' + tr(label) + '"' : ""}>${content}</button>`;
    const arrows = (key, label) =>
      button(
        key,
        (key === "prev") !== rtl ? icon(ChevronLeft) : icon(ChevronRight),
        label,
        "icon",
      );
    const segment = (key, label) => `<div class="segment">
     ${button(key + "Up", icon(ChevronUp, 16), "Increase " + key)}
     <input aria-label="${tr(label)}" data-unit="${key}" maxlength="2" inputmode="numeric" autocomplete="off">
     ${button(key + "Down", icon(ChevronDown, 16), "Decrease " + key)}</div>`;
    picker.innerHTML = `
    <div class="scheduleTop"><span class="calendarMark">${icon(CalendarDays, 21)}</span>
    <div><h2 id="scheduleHeading">${tr("Schedule")}</h2><div class="pickedDate" aria-live="polite"></div></div>
    ${button("cancel", icon(X), "Close", "icon")}</div>
    <div class="pickerBody">
      <div class="quickDates">${quick.map(([n, key]) => button("quick" + n, tr(key))).join("")}</div>
      <div class="calendarBody"></div>
      <div class="clockTop">${icon(Clock3, 17)}${tr("Start time")}${button("timeToggle", "")}</div>
      <div class="timeBody">
        <div class="clockRow" dir="ltr">
         ${segment("hour", "Hour")}<strong>:</strong>${segment("minute", "Minute")}
         ${rtl ? "" : `<div class="period">${button("am", "AM")}${button("pm", "PM")}</div>`}
        </div>
        <div class="clockError" role="alert"></div>
      </div>
      <div class="timePresets">
        ${button("now", tr("Now"))}
        ${[
          [9, Sunrise],
          [13, Sun],
          [19, Moon],
        ]
          .map(([h, shape]) =>
            button(
              "at" + h,
              icon(shape, 15) +
                timeLabel(pad(h) + ":00")
                  .replace(":00", "")
                  .replace(":۰۰", ""),
            ),
          )
          .join("")}
      </div>
    </div>
    <div class="scheduleEnd">${button("cancel", tr("Cancel"))}${button("apply", icon(Check, 17) + tr("Apply"), "", "primary")}</div>`;
    const find = (s) => picker.querySelector(s);
    const target = (k) => find('[data-pick="' + k + '"]');
    const hour = find("[data-unit=hour]"),
      minute = find("[data-unit=minute]");
    const error = find(".clockError");
    const timeBody = find(".timeBody");
    const calendar = find(".calendarBody");
    function two(n) {
      return pad(n).replace(/\d/g, (d) => num(+d));
    }
    function showPeriod() {
      if (!rtl)
        for (const key of ["am", "pm"])
          target(key).setAttribute(
            "aria-pressed",
            String((key === "pm") === pm),
          );
    }
    function setTime(value) {
      timeBody.hidden = !value;
      target("timeToggle").textContent = tr(value ? "Clear time" : "Add time");
      error.textContent = "";
      if (!value) return;
      const [h, m] = value.split(":").map(Number);
      pm = h >= 12;
      hour.value = two(rtl ? h : h % 12 || 12);
      minute.value = two(m);
      showPeriod();
    }
    function value() {
      if (timeBody.hidden) return "";
      const h = readNumber(hour.value),
        m = readNumber(minute.value);
      const valid = (input) => /^[0-9۰-۹٠-٩]{1,2}$/.test(input.value);
      if (
        !valid(hour) ||
        h < (rtl ? 0 : 1) ||
        h > (rtl ? 23 : 12) ||
        !valid(minute) ||
        m > 59
      )
        return null;
      return pad(rtl ? h : (h % 12) + (pm ? 12 : 0)) + ":" + pad(m);
    }
    function increment(unit, step) {
      const [h, m] = (value() || base).split(":").map(Number);
      const total =
        (h * 60 + m + step * (unit === "hour" ? 60 : 1) + 1440) % 1440;
      setTime(pad(Math.floor(total / 60)) + ":" + pad(total % 60));
    }
    function draw(focus) {
      find(".pickedDate").textContent = full(noon(selected));
      for (const [offset] of quick)
        target("quick" + offset).setAttribute(
          "aria-pressed",
          String(selected === day(offset)),
        );
      const heading = months ? yearName(cursor) : monthYear(cursor);
      calendar.innerHTML = `<div class="monthNav">${button("months", heading + icon(months ? ChevronUp : ChevronDown, 16), "Choose month and year")}${arrows("prev", months ? "Previous year" : "Previous month")}${arrows("next", months ? "Next year" : "Next month")}</div>`;
      if (months) {
        let start = cursor;
        while (yearName(shift(start, -1)) === yearName(start))
          start = move(start, -1);
        calendar.innerHTML +=
          '<div class="monthGrid">' +
          Array.from({ length: 12 }, (_, i) => {
            const month = move(start, i);
            return button(
              "month" + iso(month),
              monthName(month),
              "",
              iso(month) === iso(cursor) ? "chosen" : "",
            );
          }).join("") +
          "</div>";
      } else {
        const weekStart = rtl ? 6 : 0;
        const start = shift(cursor, -((cursor.getDay() - weekStart + 7) % 7));
        const weekday = format({ weekday: "short" });
        const labels = rtl
          ? ["ش", "ی", "د", "س", "چ", "پ", "ج"]
          : Array.from({ length: 7 }, (_, i) =>
              weekday(shift(start, i)).slice(0, 2),
            );
        const days = Array.from({ length: 42 }, (_, i) => {
          const d = shift(start, i),
            key = iso(d),
            chosen = key === selected;
          const outside = monthYear(d) !== heading;
          const tab = focus
            ? key === focus
            : monthYear(noon(selected)) === heading
              ? chosen
              : key === iso(cursor);
          return `<button type="button" data-date="${key}" tabindex="${tab ? 0 : -1}" aria-label="${full(d)}" aria-pressed="${chosen}" ${key === day() ? 'aria-current="date"' : ""} class="${outside ? "outside" : ""}">${num(dayOf(d))}</button>`;
        });
        calendar.innerHTML +=
          '<div class="dayGrid">' +
          labels.map((w) => "<span>" + w + "</span>").join("") +
          days.join("") +
          "</div>";
      }
      if (focus)
        find('[data-date="' + focus + '"]')?.focus({ preventScroll: true });
    }
    function select(key) {
      selected = key;
      cursor = first(noon(key));
      months = false;
      draw(key);
    }
    picker.onclick = (e) => {
      if (e.target === picker) return picker.close();
      const b = e.target.closest("button");
      if (!b) return;
      const key = b.dataset.pick;
      if (b.dataset.date) return select(b.dataset.date);
      if (key === "cancel") return picker.close();
      if (key === "apply") {
        const result = value();
        if (result === null) {
          error.textContent = tr("Use a valid hour and minute.");
          const h = readNumber(hour.value);
          (Number.isInteger(h) &&
          hour.value &&
          h >= (rtl ? 0 : 1) &&
          h <= (rtl ? 23 : 12)
            ? minute
            : hour
          ).focus();
          return;
        }
        time = result;
        date = selected;
        drawFields();
        picker.close();
        return;
      }
      if (key.startsWith("quick")) return select(day(Number(key.slice(5))));
      if (key === "prev" || key === "next") {
        cursor = move(cursor, (months ? 12 : 1) * (key === "next" ? 1 : -1));
        draw();
        target(key).focus();
        return;
      }
      if (key.startsWith("month")) {
        if (key !== "months") cursor = noon(key.slice(5));
        months = !months;
        draw();
        target("months").focus();
        return;
      }
      if (key === "timeToggle") return setTime(timeBody.hidden ? base : "");
      if (key === "am" || key === "pm") {
        pm = key === "pm";
        showPeriod();
        return;
      }
      if (key === "now") {
        const d = new Date();
        return setTime(pad(d.getHours()) + ":" + pad(d.getMinutes()));
      }
      if (key.startsWith("at")) return setTime(pad(key.slice(2)) + ":00");
      increment(
        key.startsWith("hour") ? "hour" : "minute",
        key.endsWith("Up") ? 1 : -1,
      );
    };
    picker.onkeydown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        picker.close();
        return;
      }
      if (e.target.dataset.unit) {
        if (e.key === "Enter") {
          e.preventDefault();
          target("apply").click();
        }
        if (["ArrowUp", "ArrowDown"].includes(e.key)) {
          e.preventDefault();
          increment(e.target.dataset.unit, e.key === "ArrowUp" ? 1 : -1);
        }
        return;
      }
      if (!e.target.dataset.date) return;
      const delta = {
        ArrowLeft: rtl ? 1 : -1,
        ArrowRight: rtl ? -1 : 1,
        ArrowUp: -7,
        ArrowDown: 7,
      }[e.key];
      if (!delta) return;
      e.preventDefault();
      const d = shift(noon(e.target.dataset.date), delta);
      cursor = first(d);
      draw(iso(d));
    };
    for (const input of [hour, minute]) {
      input.onfocus = () => input.select();
      input.oninput = () => (error.textContent = "");
      input.onblur = () => {
        if (/^[0-9۰-۹٠-٩]{1,2}$/.test(input.value))
          input.value = two(readNumber(input.value));
      };
    }
    picker.onclose = () => {
      picker.remove();
      root
        .querySelector('[data-schedule="' + source + '"]')
        ?.focus({ preventScroll: true });
    };
    setTime(time || (source === "time" ? base : ""));
    draw();
    document.body.append(picker);
    picker.showModal();
    if (source === "time") hour.focus();
    else find("[data-date][aria-pressed=true]").focus({ preventScroll: true });
  }
}
