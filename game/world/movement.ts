import { createTraffic, advanceTraffic } from "./traffic";
import { encounter } from "./combat";
import { spawn } from "./creatures";
import { height, blocked } from "./terrain";
import { dampAngle } from "../math";
export function createRun() {
  return {
    fixed: false,
    cars: createTraffic(),
    animals: spawn(),
    fight: encounter(),
    losses: [0, 0, 0],
    caught: [] as number[],
    boost: false,
    x: 0,
    z: 12,
    y: height(0, 12),
    vy: 0,
    yaw: 0,
    pitch: 0.041,
    distance: 4.5,
    heading: Math.PI,
    joyX: 0,
    joyY: 0,
    keys: new Set<string>(),
    jump: false,
    moving: false,
    time: 0,
  };
}
export type Run = ReturnType<typeof createRun>;
export function move(p: Run, dt: number) {
  p.time += dt;
  advanceTraffic(p.cars, p.time, dt, p.x, p.z);
  const key = (s: string) => Number(p.keys.has(s));
  const u = key("KeyD") - key("KeyA") + p.joyX,
    v = key("KeyW") - key("KeyS") + p.joyY;
  const dx = u * Math.cos(p.yaw) + v * Math.sin(p.yaw),
    dz = u * Math.sin(p.yaw) - v * Math.cos(p.yaw);
  const len = Math.hypot(dx, dz);
  const speed =
    ((key("ShiftLeft") || key("ShiftRight") || Math.hypot(p.joyX, p.joyY) > 0.88
      ? 7
      : 3.6) *
      dt) /
    Math.max(1, len);
  p.moving = len > 0.05 && p.fight.target < 0;
  const grounded = p.y <= height(p.x, p.z) + 0.001;
  if (p.moving) {
    p.heading = dampAngle(p.heading, Math.atan2(dx, dz), 16, dt);
    if (!blocked(p.x + dx * speed, p.z, p.y)) p.x += dx * speed;
    if (!blocked(p.x, p.z + dz * speed, p.y)) p.z += dz * speed;
  }
  if (p.fight.target >= 0) p.jump = false;
  if (grounded) p.boost = false;
  if (p.jump && grounded) p.vy = 7;
  else if (p.jump && p.caught.includes(2) && !p.boost) {
    p.vy = 6;
    p.boost = true;
  }
  p.jump = false;
  p.vy -= 18 * dt;
  if (p.caught.includes(1)) p.vy = Math.max(-2.5, p.vy);
  const floor = height(p.x, p.z);
  p.y =
    grounded && p.vy < 0 && p.y - floor < 0.31
      ? floor
      : Math.max(floor, p.y + p.vy * dt);
  if (p.y === floor) p.vy = 0;
}
