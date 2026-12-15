export const lake = (x: number, z: number) =>
  Math.hypot((x - 22) / 16, (z - 4) / 15);
export const path = (x: number, z: number) =>
  Math.abs(x - 3 * Math.sin((z - 26) * 0.13));
export function height(x: number, z: number) {
  const hill = (a: number, b: number, w: number) =>
    Math.exp(-((x - a) ** 2 + (z - b) ** 2) / w);
  return (
    (2.25 +
      5 * hill(2, -22, 300) +
      4 * hill(-36, 19, 450) +
      2 * Math.sin(x * 0.09) * Math.cos(z * 0.105) +
      Math.max(0, Math.max(Math.abs(x), Math.abs(z)) - 60) * 0.36) *
      Math.min(1, Math.max(0, lake(x, z) - 0.82) / 0.5) -
    Math.max(0, 1 - lake(x, z)) * 4
  );
}
export const houses = [
  [-12, -3],
  [-20, -10],
  [-26, 0],
  [-17, 8],
  [-31, 12],
  [-32, -9],
];
export const mill = [1, -23];
export function random(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
const rng = random(401);
export const grove = Array.from({ length: 420 }, (_, i) => {
  const x = rng() * 146 - 73,
    z = rng() * 146 - 73,
    tree = i % 4 !== 0;
  return { x, z, tree, size: 0.65 + rng() * 0.82, variant: i % 5 };
}).filter(
  ({ x, z }) =>
    lake(x, z) > 1.12 &&
    path(x, z) > 4 &&
    !(x > 0 && x < 16 && z > 0 && z < 30) &&
    Math.hypot(x + 18, z) > 17 &&
    Math.hypot(x - 1, z + 23) > 6 &&
    Math.hypot(x + 9, z - 19) > 4,
);
const blocks = [
  ...houses.map(([x, z]) => ({ x, z, r: 3.6, h: 7 })),
  { x: 1, z: -23, r: 4.65, h: 12 },
  ...grove.map(({ x, z, tree, size }) => ({
    x,
    z,
    r: (tree ? 0.38 : 1) * size,
    h: (tree ? 6 : 1.4) * size,
    tree,
  })),
];
const cells = new Map<number, typeof blocks>();
const cell = (x: number, z: number) =>
  Math.floor(x / 8) * 100 + Math.floor(z / 8);
for (const b of blocks)
  for (let i = -1; i <= 1; i++)
    for (let j = -1; j <= 1; j++) {
      const k = cell(b.x + i * 8, b.z + j * 8);
      if (!cells.has(k)) cells.set(k, []);
      cells.get(k)!.push(b);
    }
export function blocked(x: number, z: number, y: number, camera = false) {
  if (
    !camera &&
    (Math.max(Math.abs(x), Math.abs(z)) > 74.6 || lake(x, z) < 1.04)
  )
    return true;
  return (
    cells.get(cell(x, z))?.some((b) => {
      const r =
        camera && "tree" in b && b.tree && y > height(b.x, b.z) + 2 ? 2.3 : b.r;
      return (
        (b.x - x) ** 2 + (b.z - z) ** 2 < (r + 0.36) ** 2 &&
        y < height(b.x, b.z) + b.h
      );
    }) ?? false
  );
}
export function boom(
  x: number,
  y: number,
  z: number,
  yaw: number,
  pitch: number,
) {
  for (let d = 0.45; d < 4.5; d += 0.14) {
    const a = x - Math.sin(yaw) * d * Math.cos(pitch) + 0.42 * Math.cos(yaw),
      b = z + Math.cos(yaw) * d * Math.cos(pitch) + 0.42 * Math.sin(yaw),
      h = y + 1.24 + d * Math.sin(pitch);
    if (h < height(a, b) + 0.22 || blocked(a, b, h, true))
      return Math.max(0.4, d - 0.2);
  }
  return 4.5;
}
