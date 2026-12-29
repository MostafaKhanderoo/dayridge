import { Timer, Play, Pause, Flag, RotateCcw, Download, Save } from "lucide";
import "./stopwatch.css";
import { read as loadRecord, write } from "./storage.js";

const key = "dayridge-watch-v1";
const fresh = () => ({ base: 0, start: null, laps: [] });
function read() {
  return loadRecord(key) || fresh();
}
function parts(ms) {
  const pad = (n) => String(Math.floor(n)).padStart(2, "0");
  return [
    pad(ms / 3600000),
    pad((ms / 60000) % 60),
    pad((ms / 1000) % 60),
    pad((ms % 1000) / 10),
  ];
}
function stamp(ms) {
  const [h, m, s, c] = parts(ms);
  return h + ":" + m + ":" + s + "." + c;
}

export function createWatch({ tr, icon, modal, notify, logSession }) {
  let state = read(),
    frame;
  const dialog = document.querySelector("dialog");
  const elapsed = () =>
    state.base +
    (state.start === null ? 0 : Math.max(0, Date.now() - state.start));
  const running = () => state.start !== null;
  function paint() {
    if (!dialog.open || document.hidden || !dialog.querySelector(".watch"))
      return;
    const total = elapsed();
    const [h, m, s, c] = parts(total);
    document.querySelectorAll(".watchDisplay").forEach((el) => {
      const whole = h + ":" + m + ":" + s;
      if (el.firstChild.textContent !== whole)
        el.firstChild.textContent = whole;
      el.lastChild.textContent = "." + c;
    });
    const split = dialog.querySelector(".liveSplit");
    if (split) split.textContent = stamp(total - (state.laps.at(-1) || 0));
    if (running() && !document.hidden) frame = requestAnimationFrame(paint);
  }
  function refresh() {
    document
      .querySelector('[data-watch="open"]')
      ?.classList.toggle("active", running());
    cancelAnimationFrame(frame);
    paint();
  }
  function persist() {
    try {
      write(key, state);
    } catch {
      notify(tr("Storage unavailable. Changes are temporary."));
    }
    update();
  }
  function control(action, shape, label, disabled = false, showText = false) {
    return `<button type="button" class="watch-${action}" data-watch="${action}" aria-label="${tr(label)}" title="${tr(label)}" ${disabled ? "disabled" : ""}>${icon(shape, 16)}${showText ? tr(label) : ""}</button>`;
  }
  function launcher() {
    return `<button class="icon" type="button" data-watch="open" aria-haspopup="dialog" aria-label="${tr("Stopwatch")}" title="${tr("Stopwatch")}">${icon(Timer, 18)}</button>`;
  }
  function widget() {
    const active = running(),
      hasTime = state.base > 0 || active;
    return `<section class="watch large" aria-label="${tr("Stopwatch")}">
      <div role="timer" dir="ltr" class="watchDisplay"><span>00:00:00</span><small>.00</small></div>
      <div class="currentLap">${tr("Lap")} ${state.laps.length + 1} <bdi dir="ltr" class="liveSplit"></bdi></div>
      <div class="watchButtons">
        ${control("toggle", active ? Pause : Play, active ? "Pause" : hasTime ? "Resume" : "Start", false, true)}
        ${control("lap", Flag, "Lap", !active, true)}
        ${control("reset", RotateCcw, "Reset", !hasTime || active, true)}
      </div>
      ${!active && hasTime ? control("log", Save, "Save to task", false, true) : ""}
      ${lapTable()}
    </section>`;
  }
  function splits() {
    return state.laps.map((time, i) => ({
      n: i + 1,
      time,
      split: time - (state.laps[i - 1] || 0),
    }));
  }
  function lapTable() {
    const rows = splits();
    const best = rows.reduce((min, row) => Math.min(min, row.split), Infinity);
    const worst = rows.reduce((max, row) => Math.max(max, row.split), 0);
    return `<div class="lapHead">${tr("Laps")} (${rows.length})${control("export", Download, "Export CSV", !rows.length, true)}</div>
      ${
        rows.length
          ? `<div class="lapScroll"><table><thead><tr><th>${tr("Lap")}</th><th>${tr("Split time")}</th><th>${tr("Elapsed")}</th></tr></thead><tbody>
      ${rows
        .reverse()
        .map(
          ({ n, time, split }) =>
            `<tr class="${best === worst ? "" : split === best ? "best" : split === worst ? "worst" : ""}"><td>${n}</td><td dir="ltr">${stamp(split)}</td><td dir="ltr">${stamp(time)}</td></tr>`,
        )
        .join("")}
      </tbody></table></div><div class="currentLap">${tr("Average lap")} <bdi dir="ltr" class="liveSplitAverage">${stamp(state.laps.at(-1) / rows.length)}</bdi></div>`
          : `<p>${tr("Start the stopwatch and tap Lap to record a split.")}</p>`
      }
      <div class="shortcuts"><kbd>Space</kbd>${tr("Start / pause")} <kbd>L</kbd>${tr("Lap")}</div>`;
  }
  function update() {
    const large = dialog.querySelector(".watch.large");
    if (large) large.outerHTML = widget();
    refresh();
  }
  function execute(action) {
    switch (action) {
      case "open":
        modal("Stopwatch", widget());
        refresh();
        return;
      case "toggle":
        if (running()) {
          state.base = elapsed();
          state.start = null;
        } else state.start = Date.now();
        break;
      case "lap": {
        const time = elapsed();
        if (!running() || time <= (state.laps.at(-1) || 0)) return;
        state.laps.push(time);
        break;
      }
      case "reset":
        if (running() || !state.base) return;
        modal(
          "Reset stopwatch?",
          tr("This clears the current time and all laps."),
          "Reset",
          () => {
            state = fresh();
            persist();
            dialog.close();
          },
        );
        return;
      case "log": {
        if (running() || !state.base) return;
        const snapshot = JSON.stringify(state);
        logSession(state.base, stamp(state.base), () => {
          if (JSON.stringify(state) === snapshot) {
            state = fresh();
            persist();
          }
        });
        return;
      }
      case "export": {
        const rows = splits().map(({ n, time, split }) =>
          [n, stamp(split), stamp(time), split, time].join(","),
        );
        if (window.DayridgeFiles)
          return window.DayridgeFiles.save(
            "dayridge-laps.csv",
            ["Lap,Split,Elapsed,Split ms,Elapsed ms", ...rows].join("\r\n"),
          );
        const file = new Blob(
          [["Lap,Split,Elapsed,Split ms,Elapsed ms", ...rows].join("\r\n")],
          { type: "text/csv" },
        );
        const a = document.createElement("a");
        a.href = URL.createObjectURL(file);
        a.download = "dayridge-laps.csv";
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
        return;
      }
      default:
        return;
    }
    persist();
  }
  document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-watch]");
    if (!button || button.disabled) return;
    const action = button.dataset.watch;
    execute(action);
    if (action === "toggle" || action === "lap") {
      document
        .querySelector("dialog .watch-" + action)
        ?.focus({ preventScroll: true });
    }
  });
  document.addEventListener("keydown", (event) => {
    if (
      !dialog.open ||
      !dialog.querySelector(".watch.large") ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey
    )
      return;
    if (event.code !== "Space" && event.code !== "KeyL") return;
    event.preventDefault();
    if (!event.repeat) execute(event.code === "Space" ? "toggle" : "lap");
  });
  window.addEventListener("storage", (event) => {
    if (event.key === key || event.key === null) {
      state = read();
      update();
    }
  });
  document.addEventListener("visibilitychange", refresh);
  return { launcher, refresh };
}
