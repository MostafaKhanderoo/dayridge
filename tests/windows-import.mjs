import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({channel:"chrome"});
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(5000);
  await page.route("https://dayridge.invalid/**", async route => {
    const path = new URL(route.request().url()).pathname;
    await route.fulfill({ path: "dist"+path });
  });
  await page.addInitScript(() => {
    window.chrome.webview = {hostObjects:{sync:{vault:{
      Read:key=>localStorage.getItem(key),
      Write:(key,value)=>localStorage.setItem(key,value)
    }}}};
  });
  await page.goto("https://dayridge.invalid/index.html");
  await page.waitForSelector(".empty");
  const raw=()=>page.evaluate(()=>localStorage.getItem("dayridge-v1"));
  const before=await raw();
  const data=JSON.parse(before);
  data.goals=[{id:"exercise",name:"ورزش",target:50,type:"daily",dates:["2026-03-10"]}];
  data.notes=[{id:"plan",title:"",body:"جلسه اول",goal:"exercise",updatedAt:Date.now()}];
  data.goals.push({id:"study",name:"Study",target:6000,adjustmentMinutes:600});
  await page.click('[data-action=settings]');
  async function upload(value,accept) {
    const chooser=page.waitForEvent("filechooser");
    await page.click('[data-action=restore]');
    const dialog=page.waitForEvent("dialog");
    await (await chooser).setFiles({name:"planner.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(value))});
    const message=await dialog;
    assert.equal(message.type(),value===data?"confirm":"alert");
    if(accept) await message.accept(); else await message.dismiss();
  }
  await upload({tasks:[]},false);
  await upload({...data,goals:[data.goals[0],{...data.goals[1],adjustmentMinutes:1.5}]},false);
  await upload({...data,notes:[{...data.notes[0],goal:"missing"}]},false);
  assert.equal(await raw(),before);
  await upload(data,false);
  assert.equal(await raw(),before);
  await upload(data,true);
  await page.waitForSelector(".dailyCard");
  assert.deepEqual(JSON.parse(await raw()),data);
  console.log("Invalid, cancelled and confirmed imports passed");
} finally { await browser.close(); }
