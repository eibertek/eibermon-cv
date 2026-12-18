import type { Run } from "./movement";
import { blocked, height, onRoof } from "./terrain";
export const species = [
  {
    name: "Lúmiri",
    skill: "react",
    x: 1.4,
    z: 9.5,
    color: "#18b7b0",
    trait: { es: "Curiosa", en: "Curious" },
  },
  {
    name: "Brumel",
    skill: "node",
    x: -53,
    z: 0,
    color: "#75aa48",
    trait: { es: "Miedosa", en: "Timid" },
  },
  {
    name: "Vértalo",
    skill: "ts",
    x: 43,
    z: -10,
    color: "#966dda",
    trait: { es: "Desafiante", en: "Defiant" },
  },
];
export function spawn() {
  return species.map((s) => ({ ...s, angle: 0, awake: false }));
}
export function roam(p: Run, dt: number) {
  p.animals.forEach((a, i) => {
    const home = species[i],
      dx = p.x - a.x,
      dz = p.z - a.z,
      d = Math.hypot(dx, dz);
    if (p.caught.includes(i)) {
      const offset = p.caught.indexOf(i) * 2.1 + 1.25 + p.yaw;
      const t = 1 - Math.exp(-dt * 4);
      a.x += (p.x + Math.sin(offset) * 1.5 - a.x) * t;
      a.z += (p.z - Math.cos(offset) * 1.5 - a.z) * t;
      a.angle = Math.atan2(dx, dz);
      return;
    }
    if (p.fight.target === i) {
      a.angle = Math.atan2(dx, dz);
      return;
    }
    a.awake = d < 8;
    const phase = p.time * 0.7 + i;
    let x = home.x + Math.sin(phase) * 1.8,
      z = home.z + Math.cos(phase) * 1.6;
    if (a.awake) {
      a.angle = Math.atan2(dx, dz);
      const force = i === 1 ? Math.min(0, d - 5) : i === 0 ? d - 2.5 : d - 3.4;
      x = a.x + Math.sin(a.angle) * force;
      z = a.z + Math.cos(a.angle) * force;
    } else a.angle = Math.atan2(x - a.x, z - a.z);
    const step = Math.min(
      1,
      (dt * (i === 1 ? 1.25 : 0.85)) /
        Math.max(0.1, Math.hypot(x - a.x, z - a.z)),
    );
    x = a.x + (x - a.x) * step;
    z = a.z + (z - a.z) * step;
    if (
      (i !== 2 || onRoof(x, z)) &&
      (i !== 1 || Math.abs(z) < 1.1) &&
      !blocked(x, z, height(x, z)) &&
      Math.hypot(x - home.x, z - home.z) < 6
    ) {
      a.x = x;
      a.z = z;
    }
  });
}
