// Run against a local static server (npx http-server -p 8080) with Playwright installed.
// Uses a synthetic PNG, never real customer data. No real payment or GPS permission.
import {test,expect,devices} from "@playwright/test";
const base=process.env.LOOKUP_TEST_BASE||"http://127.0.0.1:8080";
test.use({...devices["iPhone 13"],viewport:{width:390,height:844}});
const png=Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aef8AAAAASUVORK5CYII=","base64");
test("88 distinct catalogue entries and atlas navigation",async({page})=>{
 await page.goto(base+"/demo/lookup-atlas.html");
 await expect(page.locator("#count")).toHaveText("88 of 88 constellations");
 await expect(page.locator("#grid .item")).toHaveCount(88);
 const data=await page.evaluate(()=>Object.values(window.LOOKUP_CONSTELLATIONS));
 expect(new Set(data.map(x=>x.hip)).size).toBe(88);
 expect(new Set(data.map(x=>x.art.url)).size).toBe(88);
 await page.locator("#search").fill("Orion");await expect(page.locator("#grid .item")).toHaveCount(1);
 await page.locator("#grid .item").click();
 await expect(page.locator("#sheet .registry-record dd").nth(3)).toHaveText("Orion");
});
test("optional private memory in both locations, no inclusion in story canvas",async({page})=>{
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.goto(base+"/demo/lookup-preview.html?v=21&review=1&constellation=Ari&soundtrack=celestial");
 await page.locator("#photo-review summary").click();
 await page.locator("#gift-photo-input").setInputFiles({name:"test.png",mimeType:"image/png",buffer:png});
 await expect(page.locator("#photo-review-status")).toContainText("Photo ready");
 await page.locator("#open-gift").click();
 await expect(page.locator("#gift-note .gift-memory")).toBeVisible();
 await page.locator("#virtual").click();
 // Directly exercise panel render; this does not simulate a successful sensor search.
 await page.evaluate(()=>showDetails());
 await expect(page.locator("#sheet .gift-memory")).toBeVisible();
 const publicData=await page.evaluate(()=>PUBLIC_DEMO_URL);
 expect(publicData).not.toContain("blob:");
 await expect(page.locator("#sheet .gift-memory img")).toHaveAttribute("src",/^blob:/);
 expect(errors).toEqual([]);
});
test("normal recipient sees no upload form",async({page})=>{
 await page.goto(base+"/demo/lookup-preview.html?v=21&constellation=Ori");
 await expect(page.locator("#photo-review")).toBeHidden();
 await expect(page.locator("#gift-note .gift-memory")).toBeHidden();
});
