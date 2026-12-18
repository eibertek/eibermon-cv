import { cv } from "@/data/cv";
import { t, type Locale } from "@/data/i18n";
import { offices } from "./terrain";
import { species } from "./creatures";
export function jobAt(x: number, z: number) {
  const index = offices.findIndex(
    ([a, b]) => Math.hypot(x - a, z - b + Math.sign(b) * 8) < 3.3,
  );
  return cv.jobs[index];
}
const abilities = [
  { es: "Senda de luz", en: "Light trail" },
  { es: "Caída suave", en: "Slow fall" },
  { es: "Salto doble", en: "Double jump" },
];
export function bond(index: number, locale: Locale) {
  const a = species[index],
    skill = cv.skills.find((s) => s.id === a.skill);
  return [
    a.name,
    skill && t(skill.name, locale),
    t(abilities[index], locale),
  ].join(" · ");
}
