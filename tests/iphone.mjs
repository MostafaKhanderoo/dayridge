import { chromium, devices } from "playwright";
import assert from "node:assert/strict";
import { preview } from "vite";

const server = process.argv.includes("--local")
  ? await preview({base:"/dayridge/",preview:{host:"127.0.0.1",port:0}})
  : null;
const browser = await chromium.launch({ channel: "chrome" });
try {
  const context = await browser.newContext(devices["iPhone 13"]);
  const page = await context.newPage();
  page.setDefaultTimeout(20000);
  const response = await page.goto(server?.resolvedUrls.local[0] ?? "https://mostafakhanderoo.github.io/dayridge/");
  assert.equal(response.status(), 200);
  if(server) await page.evaluate(async () => {await navigator.serviceWorker.register("./sw.js");});
  await page.waitForSelector(".empty");
  assert.equal(await page.locator("article").count(), 0);
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  const manifest = await page.evaluate(async () =>
    (await fetch(document.querySelector("link[rel=manifest]").href)).json());
  assert.equal(manifest.display, "standalone");
  await page.click("header button");
  const profile = page.locator("footer [data-action=profiles]");
  const settings = page.locator("footer [data-action=settings]");
  await settings.scrollIntoViewIfNeeded();
  const top = await profile.boundingBox();
  const bottom = await settings.boundingBox();
  assert(top.y + top.height <= bottom.y && bottom.height < 60);
  const avatar = await profile.locator("svg").first().boundingBox();
  const gear = await settings.locator("svg").boundingBox();
  assert(Math.abs(avatar.x - gear.x) < 1);
  await page.screenshot({path:"screenshots/iphone-sidebar.png"});
  await page.click("#shade", {position:{x:375,y:200}});
  await page.click("[data-action=add]");
  await page.fill("[name=title]", "Offline sample");
  await page.click("dialog .primary");
  await context.setOffline(true);
  await page.reload();
  await page.getByText("Offline sample").waitFor();
  console.log(server?"Local":"Live","manifest, phone sidebar and offline reload passed");
} finally {
  await browser.close();
  await server?.close();
}
