import type { Run } from "./movement";
import { height } from "./terrain";
export function encounter() {
  return {
    target: -1,
    seconds: 0,
    hits: 0,
    tired: 0,
    x: 0,
    z: 0,
    dodge: 0,
    rest: 0,
    lost: 0,
  };
}
export function nearby(p: Run) {
  let best = 5.65,
    index = -1;
  p.animals.forEach((a, i) => {
    const distance = Math.hypot(a.x - p.x, a.z - p.z);
    if (!p.caught.includes(i) && distance < best) {
      best = distance;
      index = i;
    }
  });
  return index;
}
export function interact(p: Run) {
  const f = p.fight;
  if (f.target < 0) {
    const target = nearby(p);
    if (target >= 0)
      p.fight = { ...encounter(), target, seconds: 2, x: p.x, z: p.z };
  } else if (f.tired >= 2) {
    p.caught = [...p.caught, f.target];
    p.fight = encounter();
  }
}
export function dodge(p: Run) {
  const f = p.fight;
  if (f.target >= 0 && f.rest <= 0 && f.tired < 2) {
    f.dodge = 0.73;
    f.rest = 1.23;
  }
}
export function tickFight(p: Run, dt: number) {
  const f = p.fight;
  f.lost -= dt;
  if (f.target < 0) return;
  const a = p.animals[f.target];
  if (Math.hypot(p.x - a.x, p.z - a.z) > 10) {
    p.fight = encounter();
    return;
  }
  f.seconds -= dt;
  f.dodge -= dt;
  f.rest -= dt;
  if (f.seconds > 0) return;
  // Step clear of the marked ground, jump or time a dodge.
  if (f.tired >= 2) f.tired = 1;
  else if (
    f.dodge > 0 ||
    Math.hypot(p.x - f.x, p.z - f.z) > 1.45 ||
    p.y - height(p.x, p.z) > 0.55
  )
    f.tired++;
  else f.hits++;
  if (f.hits >= 3) {
    p.fight = { ...encounter(), lost: 3 };
    return;
  }
  f.seconds = f.tired === 2 ? 2.25 : 2 - f.target * 0.17;
  f.x = p.x;
  f.z = p.z;
}
