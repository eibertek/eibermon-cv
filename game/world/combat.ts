import type { Run } from "./movement";
import { height, onRoof } from "./terrain";
export function encounter() {
  return {
    target: -1,
    seconds: 0,
    hits: 0,
    tired: 0,
    dodge: 0,
    rest: 0,
    lost: 0,
    snare: 0,
  };
}
export const warning = [0.62, 0.8, 0.65];
const period = [2.45, 2.25, 1.95];
export function nearby(p: Run) {
  let best = 5.65,
    index = -1;
  p.animals.forEach((a, i) => {
    const distance = Math.hypot(a.x - p.x, a.z - p.z);
    if (
      !p.caught.includes(i) &&
      distance < best &&
      (i !== 2 || onRoof(p.x, p.z))
    ) {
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
      p.fight = { ...encounter(), target, seconds: period[target] };
  } else if (f.tired >= 2) {
    p.caught = [...p.caught, f.target];
    p.fight = encounter();
  }
}
export function dodge(p: Run) {
  const f = p.fight;
  if (f.target > 0 && f.rest <= 0 && f.tired < 2) {
    f.dodge = warning[f.target];
    f.rest = 1.19;
  }
}
// A ring reaches the player's feet, roots close in, or Vértalo rushes forward.
export function tickFight(p: Run, dt: number) {
  const f = p.fight;
  f.lost -= dt;
  if (f.target < 0) return;
  const a = p.animals[f.target];
  if (
    Math.hypot(p.x - a.x, p.z - a.z) > 10 ||
    (f.target === 2 && !onRoof(p.x, p.z))
  ) {
    p.fight = encounter();
    return;
  }
  f.seconds -= dt;
  f.dodge -= dt;
  f.rest -= dt;
  f.snare -= dt;
  if (f.seconds > 0) return;
  if (f.tired >= 2) f.tired = 1;
  else {
    const airborne = p.y - height(p.x, p.z) > 0.35;
    if (f.target === 0 ? airborne : f.dodge > 0) f.tired++;
    else {
      f.hits++;
      if (f.target === 1) f.snare = 0.92;
    }
  }
  if (f.hits >= 3) {
    p.fight = { ...encounter(), lost: 3 };
    return;
  }
  f.seconds = f.tired === 2 ? 2.6 : period[f.target];
}
