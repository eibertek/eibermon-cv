import { test } from "node:test";
import assert from "node:assert/strict";
import { advanceTraffic, createTraffic, light, walker, signals } from "../game/world/traffic";
import { blocked, height } from "../game/world/terrain";

test("opposite signals never show green together and leave clearing time", () => {
  for (let t = 0; t < 40; t += 0.25) {
    assert.ok(light(t, true) === "red" || light(t, false) === "red");
  }
  assert.equal(light(5, true), "amber");
  assert.equal(light(8, true), "red");
  assert.equal(light(8, false), "red");
  assert.equal(light(10, false), "green");
  assert.equal(signals.length, 16);
});

test("red stops a car before the zebra crossing, then green releases it", () => {
  const car = createTraffic()[1];
  car.position = 7;
  car.speed = 7;
  for (let n = 0; n < 500; n++) advanceTraffic([car], n / 50, 0.02, 0, 0);
  assert.equal(car.position, 15.4);
  for (let n = 500; n < 800; n++) advanceTraffic([car], n / 50, 0.02, 0, 0);
  assert.ok(car.position > 36);
});

test("cars yield to a player and a delayed crossing car", () => {
  const cars = createTraffic();
  const a = cars[1], b = cars[4];
  a.position = 23;
  b.position = -36.6;
  for (let n = 0; n < 100; n++)
    advanceTraffic([a, b], n / 50, 0.02, a.lane, -26);
  assert.equal(a.position, 23);
  assert.equal(b.position, -36.6);
  for (let n = 0; n < 250; n++)
    advanceTraffic([a, b], n / 50, 0.02, 0, 0);
  assert.ok(a.position > 36.6 && b.position > -36.6);
});

test("pedestrians stay on unobstructed plaza pavement for a full lap", () => {
  for (let t = 0; t < 132; t += 0.1) {
    const { x, z } = walker(0, t);
    assert.equal(height(x,z), 0);
    assert.equal(blocked(x,z,0), false);
  }
});
