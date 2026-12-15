import type { Run } from "./movement";
import { onRoof } from "./terrain";
export function encounter() {
  return {
    target: -1,
    seconds: 0,
    hits: 0,
    tired: 0,
    tutorial: false,
    window: 0,
    cycle: 0,
    queued: false,
    early: false,
    feedback: "" as "" | "good" | "early" | "late",
    feedbackTime: 0,
    lost: 0,
    snare: 0,
  };
}
const warning = [0.9, 1.2, 0.9];
const period = [2.45, 3, 1.95];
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
    if (target < 0) return;
    const bonus = p.losses[target] >= 2 ? 0.75 : 0;
    const cycle = period[target] + bonus;
    p.fight = {
      ...encounter(), target, cycle, seconds: cycle,
      window: warning[target] + bonus,
      tutorial: p.caught.length === 0,
    };
  } else if (f.tired === 2) catchCreature(p);
}

export function catchCreature(p: Run) {
  const target = p.fight.target < 0 ? nearby(p) : p.fight.target;
  if (target < 0) return;
  p.caught = [...p.caught, target];
  p.fight = encounter();
}

export function dodge(p: Run) {
  const f = p.fight;
  if (f.target < 0 || f.tired === 2 || f.queued) return;
  // Buffer a full second before the cue, without starting a cooldown.
  if (f.seconds <= f.window + 1) f.queued = true;
  else f.early = true;
}

export function tickFight(p: Run, dt: number) {
  const f = p.fight;
  f.lost -= dt;
  f.feedbackTime -= dt;
  if (f.target < 0) return;
  f.snare -= dt;
  if (f.tired === 2) {
    if (!f.tutorial) {
      f.seconds -= dt;
      if (f.seconds <= 0) f.seconds += 5;
    }
    return;
  }
  f.seconds -= dt;
  if (f.tutorial && !f.queued) f.seconds = Math.max(f.window, f.seconds);
  if (f.seconds > 0) return;
  f.feedback = f.queued ? "good" : f.early ? "early" : "late";
  f.feedbackTime = 1.05;
  if (typeof navigator !== "undefined") navigator.vibrate?.(25);
  if (f.queued) f.tired++;
  else {
    f.hits++;
    if (f.target === 1) f.snare = 0.92;
  }
  if (f.hits >= 3) {
    p.losses[f.target]++;
    p.fight = { ...encounter(), lost: 3, feedback: f.feedback, feedbackTime: 1 };
    return;
  }
  f.queued = f.early = false;
  f.seconds = f.tired === 2 ? 5 : f.cycle;
}
