import { chromium } from "playwright";
import assert from "node:assert/strict";
import { preview } from "vite";

const server = await preview({
  preview: { host: "127.0.0.1", port: 4181, strictPort: true },
});
const url = server.resolvedUrls.local[0];
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
const errors = [];
try {
  for (const width of [390, 820, 1366]) {
    const page = await browser.newPage({
      viewport: { width, height: 820 },
      reducedMotion: "reduce",
    });
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.location().url + " " + m.text());
    });
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    const click = (s, n = 0) => page.locator(s).nth(n).click();
    page.setDefaultTimeout(12000);
    for (const [route, selector] of [
      ["", ".lockup"],
      ["characters/", ".cards"],
      ["story/", ".chapter"],
      ["soundtrack/", ".player"],
      ["world/", ".atlas"],
    ]) {
      await page.goto(url + route);
      await page.waitForSelector(selector);
      const box = await page.locator(selector).first().boundingBox();
      assert(
        box.x >= -1 && box.x + box.width <= width + 1,
        route + " outside viewport",
      );
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      switch (route) {
        case "":
          await click(".lang button", 1);
          await click(".slider button", 1);
          assert.equal(await page.locator(".count").textContent(), "02");
          break;
        case "characters/":
          await click(".person");
          await page.waitForSelector(".bio");
          await page.keyboard.press("Escape");
          break;
        case "story/":
          assert.equal(await page.locator(".chapter").count(), 5);
          await click(".rail button", 3);
          await page.waitForSelector("#chapter3");
          break;
        case "soundtrack/":
          await page.waitForLoadState("networkidle");
          await page.context().setOffline(true);
          await click(".controls button", 1);
          await page.waitForFunction(
            () => Number(document.querySelector("input").value) > 0,
          );
          await click(".controls button", 2);
          await page.waitForSelector(
            ".playlist button:nth-of-type(2)[aria-pressed=true]",
          );
          await page.context().setOffline(false);
          break;
        case "world/":
          await click(".pin", 2);
          await click("aside .continue");
          await page.waitForSelector(".lightbox");
          await page.keyboard.press("ArrowRight");
          await page.keyboard.press("Escape");
      }
    }
    await page.close();
    console.log("Passed at " + width + "px");
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  server.httpServer.close();
}
