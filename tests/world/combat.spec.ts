import { test, expect } from "@playwright/test";
import { createRun } from "../../game/world/movement";
import { catchCreature, interact, tickFight, dodge } from "../../game/world/combat";

test("Brumel buffers early input, keeps progress and assists after two losses", () => {
  const p = createRun();
  p.x = -48;
  p.z = 0;
  p.caught = [0];
  interact(p);
  expect(p.fight.window).toBe(1.2);
  expect(p.fight.cycle).toBe(3);
  for (const remaining of [1, 2]) {
    tickFight(p, 3 - remaining);
    dodge(p);
    dodge(p);
    tickFight(p, remaining);
    expect(p.fight.hits).toBe(0);
  }
  expect(p.fight.seconds).toBe(5);
  tickFight(p, 5);
  expect(p.fight.tired).toBe(2);
  for (let loss = 0; loss < 2; loss++) {
    p.fight = createRun().fight;
    interact(p);
    for (let i = 0; i < 3; i++) tickFight(p, 3);
    expect(p.fight.target).toBe(-1);
  }
  interact(p);
  expect(p.fight.window).toBeGreaterThan(1.2);
});

test("Brumel with joystick and a second finger", async ({page, isMobile}, info) => {
  test.skip(!isMobile);
  await page.addInitScript(() => localStorage.setItem("eibermon-world-v1",
    JSON.stringify({state:{caught:[0],read:[],locale:"es"},version:0})));
  await page.goto("/world?test&scene=brumel");
  await expect(page.locator("canvas[data-pose]")).toBeVisible();
  const shot = (name: string) => page.screenshot({path:info.outputPath(name+".png")});
  await shot("0");
  await page.getByText("Desafiar").tap();
  const session = await page.context().newCDPSession(page);
  const stick = await page.locator(".joystick").boundingBox();
  const button = await page.locator(".timing").boundingBox();
  const first = {id:1,x:stick!.x+stick!.width/2,y:stick!.y+stick!.height/2-20};
  const second = {id:2,x:button!.x+64,y:button!.y+64};
  async function tap(frame?: string) {
    await session.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[first]});
    if (frame) await expect(page.locator(".timing")).toHaveAttribute("data-active","true");
    await Promise.all([
      frame && shot(frame),
      session.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[first,second]}),
    ]);
    await session.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  }
  await shot("1");
  for (let i=0;i<2;i++) {
    await tap(String(2+i*2));
    await expect(page.locator("output")).toHaveText("¡Bien!");
    await expect(page.locator(".goal")).toContainText("♥♥♥");
    await shot(String(3+i*2));
  }
  await expect(page.locator(".goal")).toContainText("¡Atrapala!");
  await tap();
  await expect(page.locator(".bonds")).toContainText("Brumel");
  await shot("6");
});

test("the tutorial waits for both dodges and capture", () => {
  const p = createRun();
  interact(p);
  for (let i = 0; i < 2; i++) {
    tickFight(p, 30);
    expect(p.fight.seconds).toBe(p.fight.window);
    expect(p.fight.hits).toBe(0);
    dodge(p);
    tickFight(p, p.fight.window);
  }
  tickFight(p, 30);
  expect(p.fight.seconds).toBe(5);
  interact(p);
  expect(p.caught).toEqual([0]);
});

test("catch without starting a fight", () => {
  const p = createRun();
  catchCreature(p);
  expect(p.caught).toEqual([0]);
  expect(p.fight.target).toBe(-1);
});
