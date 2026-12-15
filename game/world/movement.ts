import { dampAngle } from "../math";
export function createRun() {
  return {
    x: 0,
    z: 26,
    y: 0,
    vy: 0,
    yaw: 0,
    pitch: 0.22,
    distance: 4.3,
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
  p.moving = len > 0.05;
  if (p.moving) {
    p.heading = dampAngle(p.heading, Math.atan2(dx, dz), 16, dt);
    p.x += dx * speed;
    p.z += dz * speed;
  }
  if (p.jump && p.y <= 0) p.vy = 7;
  p.jump = false;
  p.vy -= 18 * dt;
  p.y = Math.max(0, p.y + p.vy * dt);
  if (!p.y) p.vy = 0;
}
