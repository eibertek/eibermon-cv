import { cityJordan, getAsset } from "../assets/manifest";
import assert from "node:assert/strict";
import { test } from "node:test";
import { cv } from "../data/cv";
import { createRun, move } from "../game/world/movement";
import { interact, tickFight, dodge, nearby } from "../game/world/combat";
import {
  height,
  host,
  blocked,
  boom,
  offices,
  lots,
  stairs,
  onRoof,
  cameraPoint,
} from "../game/world/terrain";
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
  tickFight(p, 2.7);
  assert.equal(p.fight.tired, 1);
  for (let i = 0; i < 3; i++) tickFight(p, 2.7);
  assert.equal(p.fight.target, -1);
  assert.ok(p.fight.lost > 0);
  assert.deepEqual(p.caught, [1]);
});
test("32 lots, 26 apartment blocks and a clear ten metre grid", () => {
  assert.equal(lots.length, 32);
  assert.equal(
    lots.filter((l) => l.job < 0 && l.floors >= 3 && l.floors <= 10).length,
    26,
  );
  for (const pos of [-26, 26])
    for (let i = -74; i <= 74; i++)
      for (let n = -4; n <= 4; n++) {
        assert.ok(!blocked(pos + n, i, 0));
        assert.ok(!blocked(i, pos + n, 0));
      }
});
test("camera retracts on all sides of an office and returns in an alley", () => {
  for (const [x, z] of [
    [-51, -43],
    [-35, -43],
    [-43, -51],
    [-43, -34],
    [-52, 0],
    [43, 0],
  ]) {
    const y = height(x, z);
    for (const pitch of [-0.24, 0.16, 1.1]) {
      for (let i = 0; i < 64; i++) {
        const yaw = (i * Math.PI) / 32;
        const distance = boom(x, y, z, yaw, pitch);
        const point = cameraPoint(x, y, z, yaw, pitch, distance);
        assert.ok(
          !blocked(point.x, point.z, point.y, true),
          JSON.stringify({ x, z, yaw, pitch, point }),
        );
      }
    }
  }
  assert.equal(boom(-52, 0, 0, Math.PI / 2, 0.1), 4.5);
});
test("east steps require jumps and lead to a playable terrace", () => {
  const p = createRun();
  Object.assign(p, { x: 31, z: 0, y: 0 });
  p.keys.add("KeyD");
  for (let i = 0; i < 60; i++) move(p, 0.02);
  assert.ok(p.x < 31.91);
  for (const step of stairs) {
    p.jump = true;
    p.keys.add("KeyD");
    for (let i = 0; i < 50; i++) {
      if (p.x >= step.x) p.keys.delete("KeyD");
      move(p, 0.02);
    }
    assert.equal(p.y, step.h);
  }
  p.keys.add("KeyW");
  p.jump = true;
  for (let i = 0; i < 65; i++) move(p, 0.02);
  assert.ok(onRoof(p.x, p.z));
  assert.equal(p.y, 8.4);
});
for (const [index, s] of species.entries()) {
  test(s.name + " resists walking and responds to its own cue", () => {
    const p = createRun();
    Object.assign(p, {
      x: s.x + (index === 1 ? 3 : 0),
      z: s.z + (index === 1 ? 0 : 2),
    });
    p.y = height(p.x, p.z);
    assert.equal(nearby(p), index);
    interact(p);
    p.x += 1.65;
    tickFight(p, 3);
    assert.equal(p.fight.tired, 0);
    assert.equal(p.fight.hits, 1);
    assert.equal(p.fight.snare > 0, index === 1);
    for (let n = 0; n < 2; n++) {
      while (p.fight.seconds > 0.36) {
        move(p, 0.02);
        tickFight(p, 0.02);
      }
      if (index === 0) p.jump = true;
      else dodge(p);
      for (let k = 0; k < 20; k++) {
        move(p, 0.02);
        tickFight(p, 0.02);
      }
    }
    assert.equal(p.fight.tired, 2);
    interact(p);
    assert.deepEqual(p.caught, [index]);
  });
}

test("Jordan stands next to a reachable door and uses a separate city model", () => {
  assert.ok(host);
  assert.equal(jobAt(host.x, host.z)?.id, "happyfuncorp");
  assert.ok(blocked(host.x, host.z, 0));
  assert.equal(blocked(host.x - 1.55, host.z, 0), false);
  assert.notEqual(cityJordan.file, getAsset("npc-happyfuncorp").file);
  assert.equal(getAsset("world-jordan").file, "models/world-jordan.glb");
});

test("collision margins cover both sides of grid boundaries in the alley", () => {
  // One planter spans x = -48. Another ends at x = -56.2.
  for (const x of [-48.01, -47.99]) {
    assert.ok(blocked(x, 1.85, 0));
    assert.ok(blocked(x, 1.85, 1.3, true));
    assert.equal(blocked(x, 1.85, 1.5, true), false);
  }
  assert.ok(blocked(-56.51, 1.85, 0));
  assert.equal(blocked(-56.54, 1.85, 0), false);
});

test("shop awnings obstruct a raised camera but allow passage underneath", () => {
  for (const x of [-63, 63]) {
    for (const z of [-34.8, 34.8]) {
      assert.equal(blocked(x, z, 0), false);
      assert.equal(blocked(x, z, 2, true), false);
      assert.ok(blocked(x, z, 2.5, true));
    }
  }
});
