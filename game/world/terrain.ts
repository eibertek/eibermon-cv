import { signals } from "./traffic";
import { cv } from "../../data/cv";
// Metres, +Z south. Lots face the plaza. Job indices follow cv.jobs.
export const offices = [
  [-43, -43],
  [-10, -43],
  [10, -43],
  [43, -43],
  [-43, 43],
  [43, 43],
];
const jordanIndex = cv.jobs.findIndex((job) => job.id === "happyfuncorp");
const entrance = offices[jordanIndex];
export const host = entrance && {
  job: cv.jobs[jordanIndex],
  x: entrance[0] + 1.55,
  z: entrance[1] - Math.sign(entrance[1]) * 9.68,
};
export const tower = { x: -10, z: -43 };
export const roof = { x: 43, z: -10, h: 8.4 };
export const axis = [-63, -43, -10, 10, 43, 63];
export const lots = axis.flatMap((x, i) =>
  axis
    .filter((z) => Math.abs(x) > 21 || Math.abs(z) > 21)
    .map((z, j) => {
      const job = offices.findIndex(([a, b]) => a === x && b === z);
      const terrace = x === roof.x && z === roof.z;
      const floors =
        terrace || (x === 10 && z === -63) ? 3 : 3 + ((i * 5 + j * 3) % 8);
      const h = [17, 24, 10, 18, 18, 14][job] ?? floors * 2.8;
      return {
        x,
        z,
        job,
        floors,
        h,
        terrace,
        dir: -Math.sign(z),
        width: job === 1 ? 8 : 15,
      };
    }),
);
export const stairs = Array.from({ length: 8 }, (_, i) => ({
  x: 33 + i * 2.2,
  z: 0,
  w: 2.2,
  d: 4.2,
  h: 1.05 * (i + 1),
}));
export const beds = [-1, 1].flatMap((i) =>
  [-1, 1].map((j) => ({ x: i * 12, z: j * 12 })),
);
export const trees = beds.flatMap(({ x, z }) =>
  [
    [8.9, 6.7, 1.09],
    [15, 15, 1.25],
    [8.6, 17, 0.84],
  ].map(([a, b, s]) => [Math.sign(x) * a, Math.sign(z) * b, s]),
);
export const planters = Array.from({ length: 10 }, (_, i) => ({
  x: -70 + i * 3.7,
  z: i % 2 ? -1.85 : 1.85,
}));
type Box = { x: number; z: number; w: number; d: number; h: number };
const obstacles: Box[] = [];
// Allow walking beneath projecting balconies and shop awnings.
const overhangs = lots.map((l) => ({
  x: l.x,
  z: l.z + l.dir * 8.2,
  w: l.job < 0 ? 13 : Math.min(l.width, 8),
  d: l.job < 0 ? 1.55 : 2.05,
  bottom: l.job < 0 ? 2.2 : 2.98,
  h: l.h,
}));
function add(x: number, z: number, w: number, d: number, h: number) {
  obstacles.push({ x, z, w, d, h });
}
for (const l of lots)
  if (!l.terrace) {
    add(l.x, l.z, l.width, 15, l.h);
    if (l.job >= 0) add(l.x, l.z + l.dir * 7.8, 3.5, 0.62, 3.2);
  }
for (const [x, z, s] of trees) add(x, z, 0.55, 0.55, 4 * s);
for (const { x, z } of planters) add(x, z, 2, 1, 1.4);
for (const i of [-1, 1])
  for (const j of [-1, 1]) {
    add(i * 3.27, j * 5.4, 0.8, 2.65, 1.04);
    add(i * 3.55, j * 7.4, 0.38, 0.38, 4.48);
  }
for (const { x, z } of signals) add(x, z, 0.2, 0.2, 3.65);
if (host) add(host.x, host.z, 0.57, 0.47, 1.8);
add(-5.9, -2, 4, 2.8, 3.1);
for (const x of [5.9, 10]) add(x, -1, 3.3, 1.65, 1.3);
add(5.35, 0.89, 1.5, 0.25, 1.35);
// Static geometry. Include the widest collision margin in every occupied cell
// so a query on the other side of a cell boundary still sees the obstacle.
const playerRadius = 0.32;
const cameraRadius = 0.095;
const cell = (value: number) => Math.floor(value / 8);
function spatialIndex<T extends Box>(boxes: T[], margin: number) {
  const rows = new Map<number, Map<number, T[]>>();
  for (const box of boxes) {
    const halfW = box.w / 2 + margin;
    const halfD = box.d / 2 + margin;
    for (let z = cell(box.z - halfD); z <= cell(box.z + halfD); z++) {
      let row = rows.get(z);
      if (!row) {
        row = new Map<number, T[]>();
        rows.set(z, row);
      }
      for (let x = cell(box.x - halfW); x <= cell(box.x + halfW); x++) {
        const bucket = row.get(x);
        if (bucket) bucket.push(box);
        else row.set(x, [box]);
      }
    }
  }
  const empty: T[] = [];
  return (x: number, z: number) => rows.get(cell(z))?.get(cell(x)) ?? empty;
}
const nearbyObstacles = spatialIndex(obstacles, playerRadius);
const nearbyOverhangs = spatialIndex(overhangs, cameraRadius);
const inside = (x: number, z: number, b: Box, margin = 0) =>
  Math.abs(x - b.x) < b.w / 2 + margin && Math.abs(z - b.z) < b.d / 2 + margin;
export function onRoof(x: number, z: number) {
  return Math.abs(x - roof.x) <= 7.5 && Math.abs(z - roof.z) <= 7.5;
}
export function height(x: number, z: number) {
  if (onRoof(x, z)) return roof.h;
  if (x > 31 && x < 50 && Math.abs(z) < 2.11) {
    const step = stairs.find((b) => inside(x, z, b, 0.00001));
    if (step) return step.h;
  }
  if (
    Math.abs(x) < 20 &&
    Math.abs(z) < 20 &&
    Math.abs(x) > 4 &&
    Math.abs(z) > 4
  )
    return 0.25;
  return Math.min(Math.abs(Math.abs(x) - 26), Math.abs(Math.abs(z) - 26)) < 5
    ? -0.06
    : 0;
}
// A low curb is walkable, each terrace step requires a jump.
export function blocked(x: number, z: number, y: number, camera = false) {
  const r = camera ? cameraRadius : playerRadius;
  if (!camera && Math.max(Math.abs(x), Math.abs(z)) > 75 - r) return true;
  if (camera ? y < height(x, z) + r : y + 0.29 < height(x, z)) return true;
  if (Math.hypot(x, z) < 3.55 + r && (!camera || y < 0.9)) return true;
  if (camera && Math.hypot(x, z) < 1.5 && y < 3.4) return true;
  if (camera) {
    for (const b of nearbyOverhangs(x, z))
      if (y > b.bottom && y < b.h && inside(x, z, b, r)) return true;
  }
  for (const b of nearbyObstacles(x, z))
    if (y < b.h && inside(x, z, b, r)) return true;
  return false;
}
export function cameraPoint(
  x: number,
  y: number,
  z: number,
  yaw: number,
  pitch: number,
  d: number,
) {
  const side = 0.42 * Math.min(1, d / 2),
    back = d * Math.cos(pitch);
  return {
    x: x - Math.sin(yaw) * back + side * Math.cos(yaw),
    y: y + 1.24 + Math.min(0.78, d * 0.18) + d * Math.sin(pitch),
    z: z + Math.cos(yaw) * back + side * Math.sin(yaw),
  };
}
export function boom(
  x: number,
  y: number,
  z: number,
  yaw: number,
  pitch: number,
) {
  for (let step = 1; step <= 45; step++) {
    const a = cameraPoint(x, y, z, yaw, pitch, step / 10);
    if (blocked(a.x, a.z, a.y, true)) return Math.max(0.08, (step - 1) / 10);
  }
  return 4.5;
}
