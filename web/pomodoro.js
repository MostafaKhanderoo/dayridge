import {
  Play,
  Pause,
  RotateCcw,
  Coffee,
  Target,
  Check,
  Plus,
  Minus,
  Bell,
  Volume2,
  Repeat2,
} from "lucide";
import "./pomodoro.css";

export const tomato = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 7c-5-3-10 .7-10 5.6C2 18 6 21 12 21s10-3 10-8.4C22 7.7 17 4 12 7Z"/><path d="M12 7q0-4 3-5M8 3l4 4-4 2m4-2 4 2M6 13q0-1.6 1-2"/></svg>`;

const minute = 60000;
export function createPomodoro({
  getDB,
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
}) {
  const dialog = document.querySelector("dialog");
  let audio;
  // Browsers require a user gesture to unlock audio, including after reload.
  function enableAudio() {
    try {
      audio ??= new AudioContext();
      if (audio.state !== "running") audio.resume().catch(() => {});
    } catch {
      // The visual completion message still works without Web Audio.
    }
  }
  function chime(focus) {
    if (!audio || audio.state === "closed") return;
    const start = audio.currentTime;
    // A soft bell with a shorter, brighter overtone.
    for (const [ratio, peak, decay] of [
      [1, 0.13, 1.1],
      [2.03, 0.035, 0.55],
      [3.91, 0.009, 0.25],
    ]) {
      const tone = audio.createOscillator(),
        envelope = audio.createGain();
      tone.frequency.value = (focus ? 740 : 988) * ratio;
      envelope.gain.setValueAtTime(0, start);
      envelope.gain.linearRampToValueAtTime(peak, start + 0.012);
      envelope.gain.exponentialRampToValueAtTime(0.00001, start + decay);
      tone.connect(envelope).connect(audio.destination);
      tone.start(start);
      tone.stop(start + decay);
    }
  }
  const state = () =>
    (getDB().pomodoro ??= {
      focus: 25,
      break: 5,
      phase: "focus",
      task: "",
      end: null,
      left: null,
      sound: true,
      autoStart: false,
    });
  const task = () => getDB().tasks.find((t) => t.id === state().task);
  const active = () => state().end !== null || state().left !== null;
  const remaining = () => {
    const p = state();
    return p.end === null
      ? (p.left ?? p[p.phase] * minute)
      : Math.max(0, p.end - Date.now());
  };
  const visible = () => dialog.open && dialog.querySelector(".pomo");
  function paint() {
    const p = state(),
      ms = remaining();
    const seconds = Math.ceil(ms / 1000);
    const digits = (n) =>
      String(n)
        .padStart(2, "0")
        .replace(/\d/g, (d) => num(+d));
    const clock = digits(Math.floor(seconds / 60)) + ":" + digits(seconds % 60);
    const launcher = document.querySelector('[data-pomo="open"]');
    if (launcher) {
      launcher.classList.toggle("active", active());
      launcher.title =
        tr("Pomodoro") +
        (active()
          ? " · " + tr(p.phase === "focus" ? "Focus" : "Break") + " " + clock
          : "");
    }
    const panel = visible();
    if (!panel) return;
    panel.querySelector("[role=timer]").textContent = clock;
    panel
      .querySelector(".dial")
      .style.setProperty(
        "--remaining",
        Math.min(1, ms / (p[p.phase] * minute)) * 360 + "deg",
      );
  }
  function refresh() {
    paint();
    if (active())
      document.title =
        document.querySelector("[data-pomo=open]").title + " | Dayridge";
  }
  function changePhase(phase) {
    Object.assign(state(), { phase, end: null, left: null });
  }
  function finish(timedOut = false) {
    const p = state(),
      t = task(),
      focus = p.phase === "focus";
    const spent = Math.floor((p[p.phase] * minute - remaining()) / minute);
    let message = tr(focus ? "Focus complete" : "Break complete");
    if (focus && spent > 0 && t) {
      t.title = taskName(t);
      t.sample = false;
      t.focusMinutes = (t.focusMinutes || 0) + spent;
      const date = day();
      t.loggedDays ??= {};
      t.loggedDays[date] = (t.loggedDays[date] || 0) + spent;
      const logged = Object.values(t.loggedDays).reduce((a, b) => a + b, 0);
      t.duration = t.done
        ? (t.duration || 0) + spent
        : Math.max(t.duration || 0, t.focusMinutes, logged);
      message =
        tr("Focus saved") + " · " + duration(spent) + " · " + escape(t.title);
    } else if (focus && p.task && !t)
      message = tr("Linked task unavailable. No time added.");
    const deadline = p.end;
    changePhase(focus ? "break" : "focus");
    if (timedOut) {
      if (p.sound !== false && audio?.state === "running") chime(focus);
      if (p.autoStart) {
        const length = p[p.phase] * minute;
        // Keep ordinary timer drift out of the cycle. Never credit missed
        // intervals retroactively after a long browser suspension.
        p.end =
          deadline + length > Date.now()
            ? deadline + length
            : Date.now() + length;
      }
    }
    const saved = save();
    render();
    if (visible())
      open(saved ? message : tr("Storage unavailable. Changes are temporary."));
    else if (saved) notify(message);
  }
  function tick() {
    if (state().end !== null && remaining() === 0) {
      finish(true);
      return;
    }
    if (active()) refresh();
  }
  function settings(key, label) {
    return `<div class="pomoField"><label for="pomo-${key}">${tr(label)}</label><div>
    ${control(key + "-", icon(Minus, 15), tr("Decrease") + " " + tr(label), active())}
    <input id="pomo-${key}" data-length="${key}" inputmode="numeric" maxlength="3" value="${num(state()[key])}" ${active() ? "disabled" : ""}>
    ${control(key + "+", icon(Plus, 15), tr("Increase") + " " + tr(label), active())}</div></div>`;
  }
  function control(action, html, label = "", disabled = false, cls = "") {
    return `<button type="button" class="${cls}" data-pomo="${action}" ${disabled ? "disabled" : ""} ${label ? 'aria-label="' + label + '" title="' + label + '"' : ""}>${html}</button>`;
  }
  function details() {
    const t = task(),
      goal = goalFor(t?.goal);
    if (!t)
      return state().task
        ? tr("Linked task unavailable. No time added.")
        : tr("Choose a task to log focus time automatically.");
    return goal
      ? tr("Goal") +
          " · " +
          escape(goal.name) +
          " · " +
          duration(t.focusMinutes || 0) +
          " " +
          tr("focused")
      : tr("Focus time will be saved to this task.");
  }
  function preference(key, label, shape, on) {
    return `<div class="pomoOption">${icon(shape, 17)}
      <span id="option-${key}">${tr(label)}</span>
      ${key === "sound" ? control("preview", icon(Volume2, 17), tr("Preview sound"), false, "icon") : ""}
      <button type="button" class="pomoSwitch" role="switch" aria-labelledby="option-${key}" aria-checked="${on}" data-option="${key}"></button>
    </div>`;
  }
  function open(message = "") {
    const p = state(),
      focus = p.phase === "focus",
      running = p.end !== null;
    if (!task() && !active()) p.task = "";
    const items = [...getDB().tasks].sort(
      (a, b) =>
        a.done - b.done || Number(b.date === day()) - Number(a.date === day()),
    );
    modal(
      "Pomodoro",
      `<section class="pomo ${focus ? "" : "rest"}">
    <div class="phases">${["focus", "break"].map((k) => control(k, icon(k === "focus" ? Target : Coffee, 16) + tr(k === "focus" ? "Focus" : "Break"), "", active() && p.phase !== k, p.phase === k ? "current" : "")).join("")}</div>
    <div class="dial"><div><span>${focus ? tomato : icon(Coffee, 22)}</span><div dir="ltr" role="timer"></div><small>${tr(running ? "Running" : active() ? "Paused" : focus ? "Ready to focus" : "Ready for a break")}</small></div></div>
    <div class="pomoButtons">
      ${control("reset", icon(RotateCcw, 18), tr("Reset"), !active(), "icon")}
      ${control("toggle", icon(running ? Pause : Play, 17) + tr(running ? "Pause" : active() ? "Resume" : focus ? "Start focus" : "Start break"), "", false, "primary")}
      ${control("finish", icon(Check, 19), tr("Finish early"), !active() || (focus && remaining() > (p.focus - 1) * minute), "icon")}
    </div>
    <div role="status" class="pomoStatus">${message}</div>
    <div class="lengths">${settings("focus", "Focus (min)")}${settings("break", "Break (min)")}</div>
    <label>${tr("Linked task")}<select id="pomoTask" ${active() && focus ? "disabled" : ""}><option value="">${tr("No task")}</option>
    ${items.map((t) => `<option value="${t.id}" ${t.id === p.task ? "selected" : ""}>${t.done ? "✓ " : ""}${escape(taskName(t))} · ${escape(goalFor(t.goal)?.name || tr("No goal"))} · ${t.date === day() ? tr("Today") : t.date}</option>`).join("")}</select></label>
    <div class="pomoHint">${details()}</div>
    <div class="pomoOptions">
      ${preference("sound", "Completion sound", Bell, p.sound !== false)}
      ${preference("autoStart", "Auto-start next interval", Repeat2, !!p.autoStart)}
    </div>
    </section>`,
    );
    const panel = visible();
    for (const toggle of panel.querySelectorAll("[data-option]")) {
      toggle.onclick = () => {
        const on = toggle.getAttribute("aria-checked") !== "true";
        toggle.setAttribute("aria-checked", String(on));
        p[toggle.dataset.option] = on;
        if (on && toggle.dataset.option === "sound") enableAudio();
        save();
      };
    }
    panel.querySelector("#pomoTask").onchange = (e) => {
      p.task = e.target.value;
      save();
      panel.querySelector(".pomoHint").innerHTML = details();
    };
    for (const input of panel.querySelectorAll("input")) {
      input.onfocus = () => input.select();
      input.oninput = () => {
        const n = readNumber(input.value);
        const valid = /^[۰-۹٠-٩0-9]+$/.test(input.value) && n > 0;
        input.setAttribute("aria-invalid", String(!valid));
        panel.querySelector(".pomoStatus").textContent = !panel.querySelector(
          "input[aria-invalid=true]",
        )
          ? ""
          : tr("Enter 1 to 999 minutes.");
        if (valid) {
          p[input.dataset.length] = n;
          save();
          paint();
        }
      };
      input.onblur = () => {
        if (input.getAttribute("aria-invalid") !== "true")
          input.value = num(p[input.dataset.length]);
      };
      input.onkeydown = (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          input.blur();
        }
      };
    }
    refresh();
  }
  function execute(key) {
    const p = state();
    if (key === "preview") {
      enableAudio();
      if (audio) chime(p.phase === "focus");
      else
        visible().querySelector(".pomoStatus").textContent = tr(
          "Sound unavailable in this browser.",
        );
      return;
    }
    if (p.sound !== false && (key === "toggle" || key === "open"))
      enableAudio();
    if (p.end !== null && remaining() === 0) {
      finish(true);
      if (key === "open") open();
      return;
    }
    if (key === "open") return open();
    if (key === "toggle") {
      const invalid = dialog.querySelector("input[aria-invalid=true]");
      if (invalid) {
        invalid.focus();
        return;
      }
      if (p.end !== null) {
        p.left = remaining();
        p.end = null;
      } else {
        p.end = Date.now() + remaining();
        p.left = null;
      }
    } else if (key === "finish") {
      const spent = Math.floor((p[p.phase] * minute - remaining()) / minute);
      if (p.phase === "focus" && p.task) {
        modal(
          "Finish early?",
          tr("Save completed minutes only") + " · " + duration(spent),
          tr("Finish early"),
          () => {
            if (active() && state() === p && p.phase === "focus") {
              finish();
              open();
            } else open();
          },
        );
        return;
      }
      return finish();
    } else if (key === "reset") {
      modal(
        "Reset timer?",
        tr("This interval will be discarded."),
        "Reset",
        () => {
          changePhase(p.phase);
          save();
          render();
          open();
        },
      );
      return;
    } else if (!active() && (key === "focus" || key === "break"))
      changePhase(key);
    else if (!active() && /^(focus|break)[+-]$/.test(key)) {
      const unit = key.slice(0, -1);
      p[unit] = Math.max(
        1,
        Math.min(999, p[unit] + (key.endsWith("+") ? 1 : -1)),
      );
    } else return;
    save();
    open();
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-pomo]");
    if (b && !b.disabled) execute(b.dataset.pomo);
  });
  setInterval(() => {
    tick();
    if (visible() && active() && state().phase === "focus")
      visible().querySelector("[data-pomo=finish]").disabled =
        remaining() > (state().focus - 1) * minute;
  }, 500);
  document.addEventListener("visibilitychange", tick);
  function unlock() {
    if (
      state().end !== null &&
      state().sound !== false &&
      audio?.state !== "running"
    )
      enableAudio();
  }
  document.addEventListener("pointerdown", unlock);
  document.addEventListener("keydown", unlock);
  return { refresh, tick, open, visible };
}
