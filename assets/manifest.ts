/**
 * Manifest de assets 3D.
 *
 * Meshy es una herramienta de PRODUCCIÓN: una vez generado un modelo, el GLB vive en
 * /public/models y el juego nunca vuelve a llamar a ninguna API.
 * Si un GLB no existe, el juego dibuja la forma simple definida en `fallback`.
 *
 * Los assets de skills, edificios y NPCs se derivan de data/cv.ts; acá solo se
 * listan a mano los props genéricos (jugador, árbol, farol, buzón).
 */
import { cv } from "../data/cv";
import { jobColor, skillColor } from "../world/theme";

export const STYLE_PREFIX =
  "low-poly stylized game asset, flat pastel colors, clean silhouette, simple shapes, isometric game view, single object, no background";

const MESHY_LICENSE = "Meshy: verificar los términos del plan con el que se generó";
const CC0 = "CC0 1.0";

export type AssetSource = "meshy" | "kenney" | "quaternius" | "manual";

export type FallbackShape = "box" | "cylinder" | "cone" | "sphere" | "octahedron" | "capsule";

export type Fallback = {
  shape: FallbackShape;
  color: string;
  /** [ancho, alto, fondo] en metros */
  size: [number, number, number];
  /** Color del techo (solo "box"): dibuja una pirámide y una puerta al frente (+z) */
  roof?: string;
  /** Color del tronco (solo "cone"): dibuja un tronco debajo */
  trunk?: string;
};

export type AssetEntry = {
  id: string;
  /** Ruta relativa a /public, ej: "models/tree.glb" */
  file: string;
  /** Prompt para regenerarlo en Meshy */
  targetPolycount?: number;
  prompt: string;
  source: AssetSource;
  license: string;
  fallback: Fallback;
  scale?: number;
  /** Tope de peso en KB (por defecto 1500). check-assets falla si se pasa. */
  maxKB?: number;
  notes?: string;
};

function fileFor(id: string): string {
  return `models/${id}.glb`;
}

const staticAssets: AssetEntry[] = [
  {
    id: "player-female",
    file: fileFor("player-female"),
    prompt: `${STYLE_PREFIX}, cute adventurer character with a backpack, A-pose, full body, friendly look`,
    source: "meshy",
    license: MESHY_LICENSE,
    fallback: { shape: "capsule", color: "#ff7a59", size: [0.8, 1.7, 0.8] },
    maxKB: 2500,
    notes: "Rigueado con Meshy: el GLB trae esqueleto + animación de caminar.",
  },
  {
    id: "player-male",
    file: fileFor("player-male"),
    prompt: `${STYLE_PREFIX}, bald male character with a short beard, wearing blue jeans and a plain black t-shirt, arms held clearly away from the torso with visible gap at the hips, open relaxed hands not touching the body or pockets, clean A-pose for rigging, full body, friendly confident look`,
    source: "meshy",
    license: MESHY_LICENSE,
    fallback: { shape: "capsule", color: "#4a5568", size: [0.8, 1.7, 0.8] },
    maxKB: 2500,
    notes: "Rigueado con Meshy: el GLB trae esqueleto + animación de caminar.",
  },
  {
    id: "tree",
    file: fileFor("tree"),
    prompt: `${STYLE_PREFIX}, round stylized tree with a short trunk`,
    source: "kenney",
    license: CC0,
    fallback: { shape: "cone", color: "#4f9d5d", size: [1.6, 2.8, 1.6], trunk: "#7a5a3a" },
    maxKB: 400,
  },
  {
    id: "lamp",
    file: fileFor("lamp"),
    prompt: `${STYLE_PREFIX}, vintage street lamp post`,
    source: "kenney",
    license: CC0,
    fallback: { shape: "cylinder", color: "#3d405b", size: [0.25, 3, 0.25] },
    maxKB: 300,
  },
  {
    id: "mailbox",
    file: fileFor("mailbox"),
    prompt: `${STYLE_PREFIX}, big red mailbox on a post, friendly look`,
    source: "meshy",
    license: MESHY_LICENSE,
    fallback: { shape: "box", color: "#d62828", size: [0.9, 1.4, 0.7] },
    maxKB: 600,
  },
  {
    id: "archive",
    file: fileFor("archive"),
    prompt: `${STYLE_PREFIX}, an old wooden signpost with a weathered bulletin board, blank surface, no text or writing, flat board facing +Z`,
    source: "meshy",
    license: MESHY_LICENSE,
    fallback: { shape: "box", color: "#8a6d4b", size: [1.6, 1.9, 0.18] },
    maxKB: 600,
    notes: "Superficie en blanco a propósito: el contenido lo muestra el Dialog, no el modelo.",
  },
];

const skillAssets: AssetEntry[] = cv.skills.map((skill) => ({
  id: `skill-${skill.id}`,
  file: fileFor(`skill-${skill.id}`),
  prompt:
    skill.assetPrompt ??
    `${STYLE_PREFIX}, a magical floating crystal totem symbolizing ${skill.name.en}, ${
      skill.category === "tech" ? "futuristic tech vibe" : "warm friendly vibe"
    }`,
  source: "meshy",
  license: MESHY_LICENSE,
  fallback: {
    shape: skill.category === "tech" ? "octahedron" : "sphere",
    color: skillColor(skill),
    size: skill.category === "tech" ? [0.8, 1.2, 0.8] : [0.9, 0.9, 0.9],
  },
  maxKB: 800,
}));

/**
 * 5 moldes de edificio reutilizables (en vez de uno por trabajo). JobSite.tsx elige
 * uno por índice (`index % 5`) y le aplica un tinte de color por código (ver
 * `jobColor` en world/theme.ts) — así la variedad crece con los trabajos sin generar
 * un GLB nuevo cada vez. Fachadas claras/neutras a propósito: el tinte multiplica el
 * color de la textura, así que arrancar de un color neutro es lo que deja ver bien el tinte.
 */
const BUILDING_FOOTPRINT = "footprint about 6.4 by 5.2 meters, several floors tall";
// "Glass"/"reflective"/"curtain-wall" wording kept producing a shattered, cracked-looking
// facade (bad texture/geometry from Meshy, not a post-processing artifact — confirmed by
// re-optimizing without fixing it). Windows are now flat painted rectangles on a solid
// wall, explicitly undamaged, no glass/transparency anywhere.
const SAFE_FACADE = "solid pristine undamaged matte walls, flat painted rectangular windows (not glass, not transparent), no cracks, no damage";
const buildingTypes: { id: string; prompt: string }[] = [
  {
    id: "building-modern",
    prompt: `${STYLE_PREFIX}, tall modern office building with a flat roof and a grid of flat painted windows on a light concrete facade, ${SAFE_FACADE}, door on the front facing +Z, ${BUILDING_FOOTPRINT}`,
  },
  {
    id: "building-glass",
    prompt: `${STYLE_PREFIX}, tall contemporary office tower with a flat roof and a grid of flat painted facade panels in a light neutral tone, ${SAFE_FACADE}, door on the front facing +Z, ${BUILDING_FOOTPRINT}`,
  },
  {
    id: "building-tower",
    prompt: `${STYLE_PREFIX}, tall narrow office tower with a flat roof and rows of small flat painted square windows stacked in a grid, light concrete facade, ${SAFE_FACADE}, door on the front facing +Z, ${BUILDING_FOOTPRINT}`,
  },
  {
    id: "building-stepped",
    prompt: `${STYLE_PREFIX}, tall modern office building with a stepped tiered silhouette, solid concrete facade, ${SAFE_FACADE}, flat roof, door on the front facing +Z, ${BUILDING_FOOTPRINT}`,
  },
  {
    id: "building-corporate",
    prompt: `${STYLE_PREFIX}, tall sleek corporate office tower with a flat roof, a small rooftop antenna, solid steel-grey panel facade, ${SAFE_FACADE}, door on the front facing +Z, ${BUILDING_FOOTPRINT}`,
  },
];

const buildingAssets: AssetEntry[] = buildingTypes.map((t) => ({
  id: t.id,
  file: fileFor(t.id),
  prompt: t.prompt,
  source: "meshy",
  license: MESHY_LICENSE,
  fallback: { shape: "box", color: "#e3ddcd", size: [6.4, 14, 5.2], roof: "#5c4b51" },
  maxKB: 2500,
  // Meshy normaliza todo a ~1.9m de alto sin importar lo que diga el prompt ("varios
  // pisos", "6 metros"...) — medido con gltf-transform inspect en los 5 GLB generados.
  // 7.4 lleva esos ~1.9m a ~14m de altura (el doble del primer ajuste, a pedido).
  scale: 7.4,
  notes: "El frente (puerta) debe mirar hacia +Z. El color final lo pone el tint por código, no el manifest.",
}));

export const buildingTypeIds: string[] = buildingTypes.map((t) => t.id);

const npcAssets: AssetEntry[] = cv.jobs.map((job, index) => ({
  id: `npc-${job.id}`,
  file: fileFor(`npc-${job.id}`),
  prompt:
    job.npcPrompt ??
    `${STYLE_PREFIX}, friendly cartoon character, ${job.npc.role.en}, A-pose, full body`,
  source: "meshy",
  license: MESHY_LICENSE,
  fallback: { shape: "capsule", color: jobColor(job, index), size: [0.8, 1.7, 0.8] },
  maxKB: 2500,
}));

// Separate export name keeps regeneration isolated from the original game.
export const cityJordan: AssetEntry = {
  id: "world-jordan",
  file: fileFor("world-jordan"),
  prompt: [
    "Original full-body adult character for a pastel anime 3D game, expressive low-poly silhouette.",
    "Friendly product lead, short swept dark hair, round glasses, cropped plum blazer over a cream shirt,",
    "teal lanyard, terracotta trousers and sneakers. Relaxed standing pose with one hand raised in greeting.",
    "Soft flat colors, clear face, facing forward, feet apart, no base, lettering, logos or scenery.",
  ].join(" "),
  source: "meshy",
  license: MESHY_LICENSE,
  fallback: { shape: "capsule", color: "#9076ae", size: [0.8, 1.7, 0.8] },
  maxKB: 2500,
};

const creatureStyle = "Original stylized low-poly creature, soft cel shading, sunset pastel palette, readable silhouette at phone size, flat colors, one 512px texture, under 3000 triangles. Single subject, neutral pose, no base, scenery, text, brands or accessories.";

const worldCreatures: AssetEntry[] = [
  ["world-lumiri", "#18b7b0", "Curious floating turquoise spindle seed, paired long folded saffron cotyledons reaching upwards, two tiny hanging pollen lights, recessed indigo oval with two cream light slits, no limbs."],
  ["world-brumel", "#75aa48", "Timid walking moss shelter, overlapping chartreuse cushion lobes like a shaggy canopy, two thin forked root stilts, shadowy opening with small vertical luminous eyes, crouched silhouette."],
  ["world-vertalo", "#966dda", "Defiant upright amethyst geode balanced on a single facet, two flared terracotta shale plates standing high at the sides, angular black cavity with a pair of narrow pale luminescent inclusions."],
].map(([id, color, description]): AssetEntry => ({
  id,
  file: fileFor(id),
  prompt: description + " " + creatureStyle,
  targetPolycount: 2800,
  source: "meshy",
  license: MESHY_LICENSE,
  fallback: { shape: "sphere", color, size: [1, 1, 1] },
  maxKB: 500,
}));

export const allAssets: AssetEntry[] = [...staticAssets, ...skillAssets, ...buildingAssets, ...npcAssets, cityJordan, ...worldCreatures];

export const manifest: Record<string, AssetEntry> = Object.fromEntries(allAssets.map((a) => [a.id, a]));

export function getAsset(id: string): AssetEntry {
  const entry = manifest[id];
  if (!entry) {
    throw new Error(`Asset "${id}" no está en assets/manifest.ts`);
  }
  return entry;
}
