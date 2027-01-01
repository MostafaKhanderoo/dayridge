export const desktop = location.origin === "https://dayridge.invalid";
const planner = "dayridge-v1";
const watch = "dayridge-watch-v1";
const host = () => window.chrome.webview.hostObjects.sync.vault;
const indexKey = "dayridge-profiles";
const getRaw = (key) =>
  desktop ? host().Read(key) : localStorage.getItem(key);
function putRaw(key, value, backup = false) {
  if (desktop) host().Write(key, value, backup);
  else localStorage.setItem(key, value);
}
export function profiles() {
  const index = JSON.parse(getRaw(indexKey) ?? '{"active":"","items":[]}');
  if (
    !Array.isArray(index.items) ||
    !index.items.every(
      (p) => /^[a-f0-9-]{36}$/.test(p.id) && typeof p.name === "string",
    ) ||
    (index.active !== "" && !index.items.some((p) => p.id === index.active))
  )
    throw Error("Invalid profile index");
  return index;
}
// Pin each tab to the identity it loaded, including pending timer writes.
export const active = profiles().active;
const record = (key) => (active ? key + "-" + active : key);
export function chooseProfile(id, name, initial) {
  const index = profiles();
  if (name) {
    id = crypto.randomUUID();
    putRaw(planner + "-" + id, JSON.stringify(initial));
    index.items.push({ id, name });
  }
  if (id !== "" && !index.items.some((p) => p.id === id)) throw Error();
  index.active = id;
  putRaw(indexKey, JSON.stringify(index));
  location.reload();
}
const validDate = (s) =>
  typeof s === "string" &&
  /^\d{4}-\d\d-\d\d$/.test(s) &&
  new Date(s).toISOString().slice(0, 10) === s;
const natural = (x) => Number.isSafeInteger(x) && x >= 0;
const id = (s) => typeof s === "string" && /^[a-z0-9-]{1,80}$/i.test(s);
const name = (s) => typeof s === "string" && s.trim().length > 0;
export function validate(data, key = planner) {
  function check(ok) {
    if (!ok) throw Error("Invalid Dayridge data");
  }
  if (key === watch) {
    check(
      natural(data.base) &&
        (data.start === null || natural(data.start)) &&
        Array.isArray(data.laps) &&
        data.laps.every(natural),
    );
    return;
  }
  const { tasks, lists, goals = [], notes = [], pomodoro: p } = data;
  check([tasks, lists, goals, notes].every(Array.isArray));
  const records = [...tasks, ...lists, ...goals, ...notes];
  check(
    records.every((r) => id(r.id)) &&
      new Set(records.map((r) => r.id)).size === records.length,
  );
  for (const l of lists) check(name(l.name) && /^#[0-9a-f]{6}$/i.test(l.color));
  for (const g of goals) {
    check(name(g.name) && natural(g.target) && g.target > 0);
    if (g.type === "daily")
      check(Array.isArray(g.dates) && g.dates.every(validDate));
    else {
      check(g.type === undefined || g.type === "time");
      check(g.adjustmentMinutes === undefined || Number.isSafeInteger(g.adjustmentMinutes));
    }
  }
  for (const n of notes) {
    check(
      typeof n.title === "string" &&
        name(n.body) &&
        natural(n.updatedAt) &&
        n.updatedAt <= 8640000000000000,
    );
    check(n.goal === "" || goals.some((g) => g.id === n.goal));
  }
  for (const t of tasks) {
    check(name(t.title) && validDate(t.date) && typeof t.done === "boolean");
    if (t.completedOn !== undefined) check(validDate(t.completedOn));
    check(!t.time || /^([01]\d|2[0-3]):[0-5]\d$/.test(t.time));
    check(!t.notes || typeof t.notes === "string");
    check(natural(t.duration ?? 0) && natural(t.focusMinutes ?? 0));
    if (t.loggedDays !== undefined) {
      check(
        t.loggedDays &&
          typeof t.loggedDays === "object" &&
          !Array.isArray(t.loggedDays),
      );
      let total = 0;
      for (const [date, minutes] of Object.entries(t.loggedDays)) {
        check(validDate(date) && natural(minutes));
        total += minutes;
      }
      check(total <= (t.duration || 0));
    }
    check(!t.goal || goals.some((g) => g.id === t.goal && g.type !== "daily"));
    check(!t.list || lists.some((l) => l.id === t.list));
  }
  if (p) {
    check(
      ["focus", "break"].includes(p.phase) &&
        [p.focus, p.break].every((n) => natural(n) && n >= 1 && n <= 999),
    );
    check(
      [p.end, p.left].every((n) => n === null || natural(n)) &&
        (!p.task || id(p.task)),
    );
  }
}
export async function restore(key = planner, fa = false) {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = ".json";
  input.onchange = async () => {
    try {
      const data = JSON.parse(await input.files[0].text());
      validate(data, key);
      const summary =
        key === planner
          ? fa
            ? data.tasks.length +
              " کار، " +
              (data.goals?.length ?? 0) +
              " هدف، " +
              (data.notes?.length ?? 0) +
              " یادداشت"
            : data.tasks.length +
              " tasks, " +
              (data.goals?.length ?? 0) +
              " goals, " +
              (data.notes?.length ?? 0) +
              " notes"
          : "Stopwatch";
      if (
        !confirm(
          summary +
            "\n" +
            (fa
              ? "اطلاعات فعلی پس از پشتیبان‌گیری جایگزین شود؟"
              : "Back up and replace current Windows data with this file? This does not merge records."),
        )
      )
        return;
      putRaw(record(key), JSON.stringify(data), true);
      location.reload();
    } catch {
      alert(
        fa
          ? "بازیابی انجام نشد. فایل و فضای دیسک را بررسی کنید."
          : "Restore failed. Check the Dayridge JSON file and disk space.",
      );
    }
  };
  input.click();
}
export function read(key) {
  try {
    const raw = getRaw(record(key));
    if (raw == null) return null;
    const data = JSON.parse(raw);
    validate(data, key);
    return data;
  } catch (error) {
    document.body.textContent =
      "Dayridge could not read saved data. No reset was performed. Keep a copy of the original before recovery. / اطلاعات خوانده نشد و بازنشانی انجام نشد.";
    if (desktop) {
      const button = document.createElement("button");
      button.textContent =
        "Restore " +
        key +
        " JSON from %LOCALAPPDATA%\\Dayridge\\Data / بازیابی";
      button.onclick = () => restore(key);
      document.body.append(button);
    }
    throw error;
  }
}
export function write(key, data) {
  if (desktop) {
    validate(data, key);
  }
  putRaw(record(key), JSON.stringify(data));
}
