import { test, expect, type Page } from "@playwright/test";
import { cv } from "../../data/cv";
const pose = async (page: Page) =>
  (await page.locator("canvas").getAttribute("data-pose"))!
    .split(",")
    .map(Number);
async function enter(page: Page, scene = "") {
  await page.goto("/world?test&scene=" + scene);
  await expect(page.locator("canvas[data-pose]")).toBeVisible();
  await page.waitForLoadState("networkidle");
}
test.beforeEach(({ page }) => {
  page.on("pageerror", (error) => {
    throw error;
  });
});
test("fixed views and bilingual job", async ({ page }, info) => {
  for (const scene of ["plaza", "alley", "roof", "street", "office"]) {
    await enter(page, scene);
    if (scene === "office") {
      await expect(page.locator("article")).toContainText(cv.jobs[0].role.es);
      await expect(page.locator("article")).toContainText(cv.jobs[0].npc.greeting.es);
    }
    await page.screenshot({ path: info.outputPath(scene + ".png") });
  }
  await page.locator(".lang").click();
  await expect(page.locator("article")).toContainText(cv.jobs[0].role.en);
  await expect(page.locator("article")).toContainText(cv.jobs[0].npc.greeting.en);
});
test("street ambience is opt-in, bilingual and can be muted", async ({ page }) => {
  await enter(page, "street");
  const sound = page.getByRole("button", { name: "Sonido ambiental" });
  await expect(sound).toHaveAttribute("aria-pressed", "false");
  await sound.click();
  await expect(sound).toHaveAttribute("aria-pressed", "true");
  await page.locator(".lang").click();
  const english = page.getByRole("button", { name: "Ambient sound" });
  await english.click();
  await expect(english).toHaveAttribute("aria-pressed", "false");
});
test("walk and turn together", async ({ page, isMobile }) => {
  await enter(page);
  if (isMobile) {
    const session = await page.context().newCDPSession(page);
    const touch = (a: number, b: number) =>
      session.send("Input.dispatchTouchEvent", {
        type: a ? "touchMove" : "touchStart",
        touchPoints: [
          { id: 1, x: 72, y: 770 - a },
          { id: 2, x: 223 + b, y: 340 },
        ],
      });
    await touch(0, 0);
    await touch(46, 80);
  } else {
    await page.keyboard.down("w");
    await page.mouse.move(340, 320);
    await page.mouse.down();
    await page.mouse.move(450, 320);
    await page.mouse.up();
  }
  await expect.poll(async () => (await pose(page))[2]).toBeLessThan(11.9);
  await expect.poll(async () => (await pose(page))[3]).toBeGreaterThan(0.15);
});
test("tutorial dodges, catch, reload, keep original save", async ({
  page,
  isMobile,
}, info) => {
  await enter(page);
  await page.evaluate(() =>
    localStorage.setItem(
      "cv-city-progress",
      '{"state":{"started":false},"version":0}',
    ),
  );
  const action = page.locator("section button:not(.skip)");
  if (isMobile) await action.tap();
  else await action.click();
  await expect(page.locator("[data-phase=fight]")).toBeVisible();
  await page.screenshot({ path: info.outputPath("pulse.png") });
  for (let i = 0; i < 2; i++) {
    await expect(action).toHaveAttribute("data-active", "true");
    await expect(page.locator(".goal")).toContainText("Esquivá " + i + "/2");
    if (isMobile) await action.tap();
    else await page.keyboard.press("q");
    await expect(action).toHaveAttribute("data-active", "false");
  }
  await expect(page.locator("[data-phase=bind]")).toBeVisible();
  if (isMobile) await action.tap();
  else await page.keyboard.press("e");
  await expect(page.locator(".bonds")).toContainText("Lúmiri");
  await page.reload();
  await expect(page.locator(".bonds")).toContainText("Lúmiri");
  expect(
    await page.evaluate(() => localStorage.getItem("cv-city-progress")),
  ).toBe('{"state":{"started":false},"version":0}');
});
test("original routes", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".start h1")).toHaveText(cv.profile.name);
  await page.locator(".start .btn--primary").click();
  await expect(page.locator("canvas")).toBeVisible();
  await page.goto("/cv");
  await expect(page.locator(".cvpage h1")).toContainText(cv.profile.name);
});
