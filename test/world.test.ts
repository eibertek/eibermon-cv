import assert from "node:assert/strict";
import { test } from "node:test";
import { cv } from "../data/cv";
import { createRun, move } from "../game/world/movement";
import { interact, tickFight } from "../game/world/combat";
import { height, blocked, boom, offices } from "../game/world/terrain";
import { species } from "../game/world/creatures";
import { jobAt } from "../game/world/discovery";
test("camera retracts at a building, collisions respect city limits", () => {
  assert.ok(boom(-43, height(-43, -52), -52, 0, 0.12) < 2);
  assert.equal(boom(0, height(0, 26), 26, 0, 0.12), 4.5);
  assert.ok(blocked(0, 0, 0));
  assert.ok(blocked(75, 0, 0));
  assert.ok(blocked(-43, -43, 0));
});
test("each job can be reached and each bond links to CV data", () => {
  assert.equal(offices.length, cv.jobs.length);
  offices.forEach(([x, z], i) => {
    const door = z - Math.sign(z) * 9.5;
    assert.equal(blocked(x, door, height(x, door)), false);
    assert.equal(jobAt(x, door)?.id, cv.jobs[i].id);
  });
  species.forEach((s) =>
    assert.ok(cv.skills.some((skill) => skill.id === s.skill)),
  );
});
test("run to fountain, jump, use one air boost and land", () => {
  const p = createRun();
  p.keys.add("KeyW");
  p.keys.add("ShiftLeft");
  for (let i = 0; i < 50; i++) move(p, 0.02);
  assert.ok(p.z < 6);
  assert.equal(p.y, height(p.x, p.z));
  p.caught = [1, 2];
  p.jump = true;
  for (let i = 0; i < 20; i++) move(p, 0.02);
  p.jump = true;
  move(p, 0.02);
  assert.ok(p.vy > 5 && p.boost);
  p.jump = true;
  move(p, 0.02);
  assert.ok(p.vy < 5.6);
  for (let i = 0; i < 120; i++) move(p, 0.02);
  assert.equal(p.y, height(p.x, p.z));
});
test("missed resonance and losing preserve previous bonds", () => {
  const p = createRun();
  p.caught = [1];
  interact(p);
  p.fight.tired = 2;
  tickFight(p, 2.1);
  assert.equal(p.fight.tired, 1);
  for (let i = 0; i < 3; i++) tickFight(p, 2.1);
  assert.equal(p.fight.target, -1);
  assert.ok(p.fight.lost > 0);
  assert.deepEqual(p.caught, [1]);
});
