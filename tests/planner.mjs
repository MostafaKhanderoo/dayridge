import { preview } from "vite";
import { chromium } from "playwright";
import assert from "node:assert/strict";
const server = await preview({ preview: { host: "127.0.0.1", port: 0 } });
let browser;
try {
  browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || "chrome",
  });
  for (const width of [1280, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    page.setDefaultTimeout(3000);
    page.on("pageerror", console.error);
    await page.goto(server.resolvedUrls.local[0]);
    await page.waitForSelector(".empty");
    const planner = () =>
      page.evaluate(() => JSON.parse(localStorage.getItem("dayridge-v1")));
    const initial = await planner();
    assert.deepEqual(
      [initial.tasks, initial.lists, initial.goals],
      [[], [], []],
    );
    assert.equal(await page.locator("article").count(), 0);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({
      path: "screenshots/" + width + ".png",
      fullPage: true,
    });
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    if (width === 1280) {
      const profile = await page
        .locator("footer [data-action=profiles]")
        .boundingBox();
      const settings = await page
        .locator("footer [data-action=settings]")
        .boundingBox();
      assert(profile.y + profile.height <= settings.y + 1);
      assert(settings.height < 60, "Settings should fit on a single row");
      const sprigs = page.locator(".sprig");
      await page.waitForFunction(
        () => document.querySelector(".sprig").getAnimations().length > 0,
        null,
        { timeout: 8500 },
      );
      const delays = await sprigs.evaluateAll((nodes) =>
        nodes.map((node) => node.getAnimations()[0].effect.getTiming().delay),
      );
      assert.equal(new Set(delays).size, delays.length);
      assert(Math.max(...delays) > 800);
      assert(
        await page
          .locator('use[href="#fir"]')
          .evaluateAll((nodes) =>
            nodes.every((node) => !node.getAnimations().length),
          ),
      );
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.waitForFunction(
        () => !document.querySelector(".sprig").getAnimations().length,
      );
      await page.emulateMedia({ reducedMotion: "no-preference" });
    }
    const click = (selector) => page.locator(selector).first().click();
    const activity = page.locator(".activityDay span");
    assert.deepEqual(await activity.allTextContents(), Array(7).fill("0"));
    await click("[data-action=add]");
    await page.fill("[name=title]", "Test <task>");
    const pick = (key) => click('[data-pick="' + key + '"]');
    const checkPicker = async (name) => {
      await page.evaluate(() => document.fonts.ready);
      assert(
        await page
          .locator(".schedulePicker")
          .evaluate((el) => el.scrollWidth <= el.clientWidth),
      );
      await page.screenshot({
        path: "screenshots/" + name + width + ".png",
        animations: "disabled",
      });
    };
    const field = (key) =>
      page.locator("dialog [name=" + key + "]").inputValue();
    const original = await field("date");
    await click("[data-schedule=date]");
    await pick("next");
    await pick("months");
    await pick("next");
    await click(".monthGrid button");
    await click(".dayGrid button:not(.outside)");
    await page.keyboard.press("Escape");
    assert.equal(await field("date"), original);
    assert(await page.locator("dialog form").isVisible());
    await click("[data-schedule=time]");
    await pick("quick1");
    await pick("at13");
    assert.equal(
      await page.locator("[data-pick=pm]").getAttribute("aria-pressed"),
      "true",
    );
    await checkPicker("schedule");
    await page.fill("[data-unit=minute]", "65");
    await pick("apply");
    assert(await page.locator(".clockError").isVisible());
    await page.fill("[data-unit=minute]", "37");
    await pick("apply");
    assert.notEqual(await field("date"), original);
    assert.equal(await field("time"), "13:37");
    await click("[data-schedule=date]");
    await pick("quick0");
    await pick("apply");
    assert.equal(await field("date"), original);
    await click("dialog .primary");
    await page.reload();
    const task = page.locator("article").filter({ hasText: "Test <task>" });
    const scene = await page.locator(".hero>svg").elementHandle();
    await task.locator(".circle").click();
    assert.equal(await activity.last().innerText(), "1");
    await click(".activityDay[aria-current]");
    assert.equal(
      await page.locator(".activityLog bdi").innerText(),
      "Test <task>",
    );
    await click("dialog [data-action=close]");
    await task.locator(".circle").click();
    assert.equal(await activity.last().innerText(), "0");
    await task.locator(".circle").click();
    assert(await scene.evaluate((el) => el.isConnected));
    assert(await task.evaluate((el) => el.classList.contains("done")));
    await task.locator(".title").click();
    assert.equal(await field("time"), "13:37");
    await page.fill("[name=title]", "Changed");
    await click("dialog .primary");
    await click("article.done [data-action=actions]");
    await click("[data-action=delete]");
    await click("#toast button");
    await page
      .locator("article")
      .getByText("Changed", { exact: true })
      .waitFor();
    // Simulate an older mixed profile. A matching title must not remove user data.
    const personal = await planner();
    personal.tasks[0].list = "used";
    personal.lists = [
      { id: "used", name: "Used", color: "#123456", sample: true },
      { id: "unused", name: "Unused", color: "#654321", sample: true },
      { id: "mine", name: "My list", color: "#123456" },
    ];
    personal.tasks.push({
      ...personal.tasks[0],
      id: "demo",
      sample: true,
      list: "unused",
    });
    await page.evaluate(
      (data) => localStorage.setItem("dayridge-v1", JSON.stringify(data)),
      personal,
    );
    await page.reload();
    await page.waitForSelector("article");
    const migrated = await planner();
    assert.deepEqual(migrated.tasks, [personal.tasks[0]]);
    assert.deepEqual(
      migrated.lists.map((l) => l.id),
      ["used", "mine"],
    );
    assert(!migrated.lists.some((l) => l.sample));
    assert.equal(await page.locator("article").count(), 1);
    const summary = async (expected) =>
      assert.equal(await page.locator(".summary").innerText(), expected);
    const submit = () => click("dialog .primary");
    const theme = () => page.locator("html").getAttribute("data-theme");
    assert.equal(await theme(), "dark");
    const lang = () =>
      click((width < 800 ? "header" : "aside") + " [data-action=language]");
    await lang();
    await page.reload();
    await page.getByRole("heading", { name: "امروز" }).waitFor();
    assert.equal(await page.locator("html").getAttribute("dir"), "rtl");
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({
      path: "screenshots/fa" + width + ".png",
      fullPage: true,
    });
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await click("article .title");
    await click("[data-schedule=date]");
    await checkPicker("calendarFa");
    await pick("next");
    await pick("prev");
    await page.fill("[data-unit=hour]", "۲۳");
    await page.fill("[data-unit=minute]", "۵۹");
    await pick("minuteUp");
    await pick("apply");
    assert.equal(await field("time"), "00:00");
    assert.equal(await field("date"), original);
    await click("[data-schedule=time]");
    await pick("timeToggle");
    await pick("apply");
    assert.equal(await field("time"), "");
    await click("dialog [data-action=close]");
    await click(".newGoal");
    await page.fill("dialog [name=name]", "آزمون زبان");
    await submit();
    assert(await page.locator("#timeError").isVisible());
    await page.screenshot({ path: "screenshots/error" + width + ".png" });
    await page.fill("[name=minutes]", "۱۵");
    assert(await page.locator("#timeError").isHidden());
    await submit();
    await summary("۰ دقیقه / ۱۵ دقیقه");
    await click("[data-action=goalEdit]");
    await click('[aria-label="افزایش دقیقه"]');
    assert.equal(await field("minutes"), "۱۶");
    await click("[data-action=removeGoal]");
    await submit();
    await lang();
    assert.equal(
      await page
        .locator(".sun")
        .evaluate((el) => getComputedStyle(el).animationName),
      "drift",
    );
    assert.equal(
      await page
        .locator(".stars circle")
        .first()
        .evaluate((el) => getComputedStyle(el).animationName),
      "twinkle",
    );
    assert.equal(
      await page
        .locator(".meteor")
        .evaluate((el) => getComputedStyle(el).animationName),
      "shoot",
    );
    await page.emulateMedia({ reducedMotion: "reduce" });
    assert.equal(
      await page
        .locator(".hero")
        .evaluate((el) => el.getAnimations({ subtree: true }).length),
      0,
    );
    await click(".newGoal");
    assert.equal(
      await page.locator("[name=name]").getAttribute("placeholder"),
      "Your Goal",
    );
    await page.fill("[name=name]", "TOEFL exam");
    await page.fill("[name=hours]", "300");
    await submit();
    await summary("0m / 300h");
    await click("[data-action=add]");
    await page.fill("[name=title]", "Reading Practice");
    await submit();
    assert(await page.locator("#timeError").isVisible());
    await page.fill("[name=hours]", "1");
    await submit();
    await summary("0m / 300h");
    await click(".circle");
    await summary("1h / 300h");
    const correctTime = async (hours, minutes = "") => {
      await click("[data-action=adjustProgress]");
      await page.fill("dialog [name=hours]", hours);
      await page.fill("dialog [name=minutes]", minutes);
      await submit();
    };
    await correctTime("30", "15");
    await summary("30h 15m / 300h");
    await click(".circle");
    await summary("29h 15m / 300h");
    await click(".circle");
    await correctTime("", "20");
    await summary("20m / 300h");
    await correctTime("0");
    await summary("0m / 300h");
    await correctTime("1");
    await summary("1h / 300h");
    await click("[data-action=goalEdit]");
    await click('[aria-label="Increase hours"]');
    await submit();
    await summary("1h / 301h");
    await click("[data-action=goalEdit]");
    await click('[aria-label="Decrease hours"]');
    await submit();
    await summary("1h / 300h");
    await click(".title");
    await page.fill("[name=minutes]", "30");
    await submit();
    await summary("1h 30m / 300h");
    await click(".circle");
    await summary("0m / 300h");
    await click(".circle");
    await click("[data-action=add]");
    await page.fill("[name=title]", "Listening");
    await page.fill("[name=minutes]", "90");
    await submit();
    await click(".circle");
    await summary("3h / 300h");
    await page.screenshot({
      path: "screenshots/goal" + width + ".png",
      fullPage: true,
    });
    await click("[data-action=actions]");
    await click("[data-action=delete]");
    await summary("1h 30m / 300h");
    await click("#toast button");
    await summary("3h / 300h");
    await click(".title");
    await page.selectOption("[name=goal]", "");
    await submit();
    const sidebar = async () => {
      if (width < 800) await click("header button");
    };
    await sidebar();
    await click(".goal");
    await summary("1h 30m / 300h");
    await click(
      width < 800 ? "header [data-action=theme]" : "aside [data-action=theme]",
    );
    await page.reload();
    await page.waitForSelector("article");
    assert.equal(await theme(), "light");
    await sidebar();
    await click(".goal");
    await summary("1h 30m / 300h");
    await click("[data-action=goalEdit]");
    await click("[data-action=removeGoal]");
    await submit();
    assert.equal(await page.locator("article").count(), 3);
    assert.equal(await page.locator("aside [data-watch]").count(), 0);
    assert.equal(await page.locator(".watchDisplay").count(), 0);
    const watchClick = (
      action,
      container = action === "open" ? ".tools" : "dialog",
    ) => click(container + " [data-watch=" + action + "]");
    const start = Date.now();
    await page.clock.setFixedTime(new Date(start));
    await watchClick("open");
    await watchClick("toggle");
    await page.clock.setFixedTime(new Date(start + 12500));
    await watchClick("lap");
    await page.keyboard.press("Escape");
    assert(await page.locator(".watchDisplay").isHidden());
    await page.reload();
    await page.waitForSelector("article");
    assert.equal(await page.locator(".watchDisplay").count(), 0);
    await page.clock.setFixedTime(new Date(start + 61230));
    await watchClick("open");
    await page.keyboard.press("l");
    await page.keyboard.press("Space");
    assert.equal(
      await page.locator("dialog .watchDisplay").innerText(),
      "00:01:01.23",
    );
    assert.equal(await page.locator("dialog tbody tr").count(), 2);
    assert.equal(
      await page.locator("dialog .worst td").nth(1).innerText(),
      "00:00:48.73",
    );
    await page.screenshot({ path: "screenshots/watch" + width + ".png" });
    const download = page.waitForEvent("download");
    await watchClick("export", "dialog");
    assert.equal((await download).suggestedFilename(), "dayridge-laps.csv");
    await page.clock.setFixedTime(new Date(start + 120000));
    await watchClick("toggle", "dialog");
    await page.clock.setFixedTime(new Date(start + 180000));
    await watchClick("toggle", "dialog");
    assert.equal(
      await page.locator("dialog .watchDisplay").innerText(),
      "00:02:01.23",
    );
    await watchClick("log", "dialog");
    await page.fill("dialog [name=title]", "Session");
    await submit();
    const session = page.locator("article").filter({ hasText: "Session" });
    await session.getByText("2m").waitFor();
    await watchClick("open");
    await watchClick("toggle");
    await page.clock.setFixedTime(new Date(start + 240000));
    await watchClick("toggle");
    await watchClick("log");
    await page.selectOption(
      "[name=task]",
      await session.getAttribute("data-id"),
    );
    await submit();
    await session.getByText("3m").waitFor();
    await watchClick("open");
    await watchClick("toggle");
    await page.clock.setFixedTime(new Date(start + 243000));
    await watchClick("toggle");
    await watchClick("reset");
    await submit();
    await watchClick("open");
    assert.equal(
      await page.locator("dialog .watchDisplay").innerText(),
      "00:00:00.00",
    );
    await page.keyboard.press("Escape");
    await click(".newGoal");
    await page.fill("dialog [name=name]", "Study");
    await page.fill("[name=hours]", "10");
    await submit();
    await click("[data-action=add]");
    await page.fill("[name=title]", "Focus task");
    await page.fill("[name=hours]", "1");
    await submit();
    const linked = await page
      .locator("article")
      .first()
      .getAttribute("data-id");
    const pomo = (k) => click("[data-pomo=" + k + "]");
    const advance = async (seconds) =>
      page.clock.setFixedTime(new Date(start + 243000 + seconds * 1000));
    await pomo("open");
    await page.selectOption("#pomoTask", linked);
    await page.fill("#pomo-focus", "0");
    await pomo("toggle");
    assert(await page.locator("#pomo-focus[aria-invalid=true]").isVisible());
    await page.fill("#pomo-focus", "2");
    await page.fill("#pomo-break", "1");
    await page.screenshot({ path: "screenshots/pomo" + width + ".png" });
    await pomo("toggle");
    await advance(30);
    await pomo("toggle");
    assert.equal(await page.locator(".dial [role=timer]").innerText(), "01:30");
    await advance(90);
    await pomo("toggle");
    await page.keyboard.press("Escape");
    await page.reload();
    await page.waitForSelector("article");
    await advance(181);
    await pomo("open");
    await page.locator(".pomo.rest").waitFor();
    assert.equal(await page.locator("#pomoTask").inputValue(), linked);
    await pomo("toggle");
    await advance(243);
    await page.locator(".pomo:not(.rest)").waitFor();
    await page.keyboard.press("Escape");
    await sidebar();
    await click(".goal");
    await summary("2m / 10h");
    await click(".circle");
    await summary("1h / 10h");
    await click(".circle");
    await summary("2m / 10h");
    await pomo("open");
    await pomo("toggle");
    await advance(312);
    await page.locator("[data-pomo=finish]:enabled").waitFor();
    await pomo("finish");
    await submit();
    await page.keyboard.press("Escape");
    await summary("3m / 10h");
    // Observe real Web Audio nodes without changing the app's audio routing.
    await page.addInitScript(() => {
      window.pings = [];
      const start = OscillatorNode.prototype.start;
      OscillatorNode.prototype.start = function (...args) {
        window.pings.push(this.frequency.value);
        return start.apply(this, args);
      };
    });
    await page.reload();
    await pomo("open");
    const option = (key) => page.locator('[data-option="' + key + '"]');
    const sound = option("sound"),
      auto = option("autoStart");
    const pings = () => page.evaluate(() => window.pings);
    assert.equal(await sound.getAttribute("aria-checked"), "true");
    assert.equal(await auto.getAttribute("aria-checked"), "false");
    await pomo("preview");
    assert.equal((await pings()).length, 3);
    await auto.click();
    await pomo("focus");
    await pomo("toggle");
    await advance(432);
    await page.locator(".pomo.rest").waitFor();
    assert.equal(await page.locator("[data-pomo=toggle]").innerText(), "Pause");
    assert.equal((await pings())[3], 740);
    await advance(492);
    await page.locator(".pomo:not(.rest)").waitFor();
    assert.equal((await pings())[6], 988);
    assert.equal(await page.locator("[data-pomo=toggle]").innerText(), "Pause");
    await sound.click();
    await page.keyboard.press("Escape");
    await page.reload();
    await pomo("open");
    assert.equal(await sound.getAttribute("aria-checked"), "false");
    assert.equal(await auto.getAttribute("aria-checked"), "true");
    await advance(612);
    await page.locator(".pomo.rest").waitFor();
    assert.equal((await pings()).length, 0);
    await auto.click();
    await advance(672);
    await page.locator(".pomo:not(.rest)").waitFor();
    assert.equal(
      await page.locator("[data-pomo=toggle]").innerText(),
      "Start focus",
    );
    assert.equal((await pings()).length, 0);
    await page.keyboard.press("Escape");
    await sidebar();
    await click(".goal");
    await summary("7m / 10h");
    await sidebar();
    await click("aside [data-action=goal]");
    await page.fill("dialog [name=name]", "   ");
    await submit();
    assert(await page.locator("#nameHint").isVisible());
    await page.fill("dialog [name=name]", "Exercise");
    assert(await page.locator("#nameHint").isHidden());
    await click("[value=daily]");
    await page.fill("[name=days]", "50");
    await submit();
    await summary("0 / 50 days");
    const checkIn = page.locator("[data-action=checkDay]");
    await checkIn.click();
    await summary("1 / 50 days");
    assert(await checkIn.isDisabled());
    await checkIn.dispatchEvent("click");
    await summary("1 / 50 days");
    await page.reload();
    await checkIn.waitFor();
    assert(await checkIn.isDisabled());
    const streaks = async (current, longest) =>
      assert.deepEqual(
        await page.locator(".streaks strong").allTextContents(),
        [current, longest],
      );
    await advance(86400);
    await page.reload();
    await click(".dailyTitle");
    await streaks("1 day", "1 day");
    await checkIn.click();
    await streaks("2 days", "2 days");
    await advance(3 * 86400);
    await page.reload();
    await click(".dailyTitle");
    await summary("2 / 50 days");
    await streaks("0 days", "2 days");
    await checkIn.click();
    await streaks("1 day", "2 days");
    await summary("3 / 50 days");
    await click("[data-action=adjustProgress]");
    await click('#editDates [data-step="1"]');
    assert.equal(await page.locator("#editDates [data-date]:enabled").count(), 0);
    await click('#editDates [data-step="0"]');
    const todayKey = await page.locator("#editDates [aria-current]").getAttribute("data-date");
    const yesterday = new Date(todayKey);
    yesterday.setUTCDate(yesterday.getUTCDate() - 1);
    const missedDate = yesterday.toISOString().slice(0, 10);
    async function toggleYesterday() {
      if (todayKey.endsWith("-01")) await click('#editDates [data-step="-1"]');
      await click(`#editDates [data-date="${missedDate}"]`);
    }
    await toggleYesterday();
    await page.screenshot({ path: "screenshots/correct" + width + ".png" });
    await submit();
    await summary("4 / 50 days");
    await streaks("4 days", "4 days");
    await click("[data-action=adjustProgress]");
    await toggleYesterday();
    await submit();
    await summary("3 / 50 days");
    await streaks("1 day", "2 days");
    assert(await page.locator(".goalGrid .checked[aria-current]").isVisible());
    await click('[data-step="-1"]');
    assert.equal(await page.locator(".goalGrid [aria-current]").count(), 0);
    await click('[data-step="0"]');
    assert.equal(await page.locator(".history span").count(), 3);
    await click("[data-action=goalEdit]");
    await page.fill("[name=days]", "3");
    await click('[aria-label="Decrease days"]');
    await submit();
    await summary("3 / 2 days · Goal reached");
    await click("[data-action=goalEdit]");
    await click('[aria-label="Increase days"]');
    await submit();
    await summary("3 / 3 days · Goal reached");
    assert(await checkIn.isDisabled());
    await page.screenshot({ path: "screenshots/daily" + width + ".png" });
    await click("[data-action=newNote]");
    const dailyId = await field("goal");
    assert(dailyId);
    await page.fill("[name=body]", "   ");
    await submit();
    assert(await page.locator("#noteError").isVisible());
    await page.fill("[name=body]", "Walk outdoors before breakfast.");
    await submit();
    await summary("3 / 3 days · Goal reached");
    assert.equal(await page.locator(".noteCard").count(), 1);
    const openNotes = async () => {
      await sidebar();
      await click('aside [data-id="Notes"]');
    };
    await openNotes();
    await click("[data-action=newNote]");
    assert.equal(await field("goal"), "");
    await page.fill("[name=noteTitle]", "Reading list");
    await page.fill("[name=body]", "Chapter <one>\nChapter two");
    await submit();
    await page.reload();
    await openNotes();
    assert.equal(await page.locator(".noteCard").count(), 2);
    await page.screenshot({
      path: "screenshots/notes" + width + ".png",
      fullPage: true,
    });
    await page.keyboard.press("Control+k");
    await page.fill("dialog input[type=search]", "Chapter two");
    await click("#results [data-action=editNote]");
    assert.equal(await field("body"), "Chapter <one>\nChapter two");
    const timeId = (await planner()).goals.find((g) => g.type !== "daily").id;
    await page.selectOption("dialog [name=goal]", timeId);
    await submit();
    await sidebar();
    await click('aside [data-id="' + timeId + '"]');
    assert.equal(
      await page.locator(".noteCard strong").innerText(),
      "Reading list",
    );
    await click("[data-action=goalEdit]");
    await click("[data-action=removeGoal]");
    await submit();
    assert.equal((await planner()).notes[0].goal, "");
    await openNotes();
    await click(".noteCard");
    page.once("dialog", (d) => d.accept());
    await click("[data-action=deleteNote]");
    assert.equal((await planner()).notes.length, 1);
    assert.equal((await planner()).notes[0].goal, dailyId);
    const originalProfile = await page.evaluate(() =>
      localStorage.getItem("dayridge-v1"),
    );
    await sidebar();
    await click("[data-action=profiles]");
    await page.fill("[name=profile]", "Second planner");
    await submit();
    await page.waitForSelector(".empty");
    assert.deepEqual(await activity.allTextContents(), Array(7).fill("0"));
    assert.equal(await page.locator("article").count(), 0);
    await openNotes();
    assert.equal(await page.locator(".noteCard").count(), 0);
    await sidebar();
    await click('aside [data-id="Today"]');
    await click("[data-action=add]");
    await page.fill("[name=title]", "Only in second planner");
    await submit();
    await page.reload();
    await page.getByText("Only in second planner").waitFor();
    await sidebar();
    await click("[data-action=profiles]");
    await click('[data-action=switchProfile][data-id=""]');
    await page.waitForSelector(".dailyTitle");
    assert.equal(await page.getByText("Only in second planner").count(), 0);
    assert.equal(
      await page.evaluate(() => localStorage.getItem("dayridge-v1")),
      originalProfile,
    );
    console.log(width, "passed");
    await page.close();
  }
  const small = await browser.newPage({
    viewport: { width: 360, height: 640 },
    timezoneId: "Asia/Tehran",
  });
  small.setDefaultTimeout(3000);
  await small.clock.setFixedTime(new Date("2024-02-28T12:00:00Z"));
  await small.goto(server.resolvedUrls.local[0]);
  await small.evaluate(() => {
    const db = JSON.parse(localStorage.getItem("dayridge-v1"));
    db.goals = [
      {
        type: "daily",
        name: "Daily walk",
        target: 50,
        id: "walk",
        dates: ["2024-02-22", "2024-02-22", "2024-02-28", "2024-02-21"],
      },
    ];
    db.tasks = Array.from({ length: 6 }, (_, i) => ({
      id: "t" + i,
      title: "Reading " + i,
      done: true,
      date: "2024-02-26",
      duration: i === 2 ? 90 : 15,
      ...(i === 2 ? { loggedDays: { "2024-02-21": 25, "2024-02-28": 5 } } : {}),
      ...(i === 0
        ? {}
        : { completedOn: i === 1 ? "2024-02-27" : "2024-02-28" }),
    }));
    localStorage.setItem("dayridge-v1", JSON.stringify(db));
  });
  await small.reload();
  await small.waitForSelector(".activityDay");
  assert.deepEqual(await small.locator(".activityDay span").allTextContents(), [
    "0",
    "0",
    "0",
    "0",
    "≈1",
    "1",
    "4",
  ]);
  const times = small.locator(".dayTime");
  assert.deepEqual(await times.allTextContents(), [
    "0:00",
    "0:00",
    "0:00",
    "0:00",
    "0:15",
    "0:15",
    "1:50",
  ]);
  const week = (direction) =>
    small.locator(`.weekNav [data-id="${direction}"]`);
  assert(await week("next").isDisabled());
  await small.screenshot({ path: "screenshots/week.png" });
  await week("previous").click();
  assert.equal(await times.last().innerText(), "0:25");
  assert.equal(
    await small.locator(".activityDay time").last().getAttribute("datetime"),
    "2024-02-21",
  );
  assert.equal(await small.locator(".activityDay[aria-current]").count(), 0);
  await week("previous").click();
  await week("next").click();
  assert.equal(await times.last().innerText(), "0:25");
  await week("current").click();
  assert.equal(await times.last().innerText(), "1:50");
  await small.click("header [data-action=language]");
  assert.equal(await times.last().innerText(), "۱:۵۰");
  await week("previous").click();
  assert.equal(await times.last().innerText(), "۰:۲۵");
  assert(
    await small.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  await small.evaluate(() => localStorage.removeItem("dayridge-v1"));
  await small.reload();
  const tap = (selector) => small.locator(selector).click();
  await tap("header [data-action=theme]");
  await tap("[data-action=add]");
  await tap("[data-schedule=date]");
  await small.keyboard.press("ArrowRight");
  await small.keyboard.press("Enter");
  await tap("[data-pick=apply]");
  assert.equal(await small.locator("[name=date]").inputValue(), "2024-02-29");
  await tap("[data-schedule=time]");
  await tap("[data-pick=at19]");
  await small.screenshot({
    path: "screenshots/light.png",
    animations: "disabled",
  });
  await tap("[data-pick=apply]");
  await tap("dialog form .top [data-action=close]");
  await small.clock.setFixedTime(new Date("2024-03-19T12:00:00Z"));
  await tap("header [data-action=language]");
  await tap("[data-action=add]");
  await tap("[data-schedule=date]");
  await tap("[data-pick=next]");
  assert.equal(
    await small.locator('[data-date="2024-03-20"]').innerText(),
    "۱",
  );
  await tap('[data-date="2024-03-20"]');
  await tap("[data-pick=apply]");
  assert.equal(await small.locator("[name=date]").inputValue(), "2024-03-20");
  await tap("dialog form .top [data-action=close]");
  await tap("header [data-action=theme]");
  await tap("[data-pomo=open]");
  await small.fill("#pomo-focus", "۱۵");
  await small.fill("#pomo-break", "۳");
  assert.equal(await small.locator(".dial [role=timer]").innerText(), "۱۵:۰۰");
  await small.screenshot({ path: "screenshots/pomoFa.png" });
  await tap("[data-pomo=toggle]");
  await tap("[data-pomo=reset]");
  await tap("dialog .primary");
  await tap("[data-pomo=break]");
  assert.equal(await small.locator(".dial [role=timer]").innerText(), "۰۳:۰۰");
  await small.close();
  console.log("Leap day and Nowruz passed");
} finally {
  await browser?.close();
  server.httpServer.close();
}
