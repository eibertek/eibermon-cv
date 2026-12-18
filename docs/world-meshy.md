# Plaza Jacarandá · Meshy

Use each description with this common prompt. Export GLB with origin at body center, looking toward +Z. Replace the geometry inside Creature, keeping the movement group and eye line.

Original stylized low-poly creature, soft cel shading, sunset pastel palette, readable silhouette at phone size, flat colors, one 512px texture, under 3000 triangles. Single subject, neutral pose, no base, scenery, text, brands or accessories.

- Lúmiri — Curious floating turquoise spindle seed, paired long folded saffron cotyledons reaching upwards, two tiny hanging pollen lights, recessed indigo oval with two cream light slits, no limbs.
- Brumel — Timid walking moss shelter, overlapping chartreuse cushion lobes like a shaggy canopy, two thin forked root stilts, shadowy opening with small vertical luminous eyes, crouched silhouette.
- Vértalo — Defiant upright amethyst geode balanced on a single facet, two flared terracotta shale plates standing high at the sides, angular black cavity with a pair of narrow pale luminescent inclusions.

## Criaturas integradas en /world

Los GLB optimizados están en `public/models` con 2800 triángulos por criatura y texturas WebP de hasta 512 px. El componente Creature conserva el movimiento y usa la geometría anterior durante la carga o ante errores.

| Modelo | Tarea de geometría | Tarea de textura |
| --- | --- | --- |
| world-lumiri | 01a27c16-d023-765f-a348-857a663f720b | 01a27c17-49c5-7389-abcf-3099176975f1 |
| world-brumel | 01a27c16-db59-71a9-9519-36bea623f7cd | 01a27c17-8aa0-7051-a222-8b2e94412a2c |
| world-vertalo | 01a27c16-e52f-73d3-8477-6faf94962b3a | 01a27c17-988e-7637-8f39-3f9a839605c3 |

Para recuperar una descarga, consultá la tarea de textura con `GET /openapi/v2/text-to-3d/{id}`. Volver a ejecutar el generador crea tareas pagas. El script prioriza `MESHY_API_KEY_2` en el entorno. Para optimizar una descarga, reemplazá ID por el nombre del modelo.

```sh
node_modules/.bin/gltf-transform optimize models-src/ID.glb public/models/ID.glb --compress meshopt --simplify false --texture-size 512 --texture-compress webp
npm run assets:check
```

## Meshy en Codex

La configuración del proyecto registra el servidor oficial de Meshy en `.codex/config.toml`. No contiene credenciales. Para autorizar tu propia cuenta, abrí esta rama como proyecto de confianza en Codex y ejecutá `codex mcp login meshy` en tu terminal. Si tu versión de la CLI solo busca servidores globales, usá `codex -c 'mcp_servers.meshy.url="https://mcp.meshy.ai/mcp"' mcp login meshy`.

Completá la autorización en el navegador. Cada persona usa su propia cuenta. La conexión es para crear recursos durante el desarrollo. El juego funciona sin iniciar sesión en Meshy.

[Servidor oficial de Meshy](https://docs.meshy.ai/en/api/remote-mcp) · [Configuración MCP en Codex](https://developers.openai.com/codex/mcp/)

## Jordan en Plaza Jacarandá

El primer encuentro está junto a la puerta de HappyFunCorp. La escena de prueba es `/world?test&scene=office`. El nombre y el saludo se leen de `cv.jobs`.

El identificador para generar únicamente esta variante es `world-jordan`. Antes de enviar un pedido con costo, comprobá si existe un trabajo pendiente en Meshy o un GLB descargado. Con la clave disponible, el comando para una sola generación es `node --import tsx scripts/generate-meshy.ts world-jordan`. Conservá los identificadores de las tareas para evitar duplicados.

El archivo de salida es `models-src/world-jordan.glb`. Para optimizar solo ese archivo, usá `node_modules/.bin/gltf-transform optimize models-src/world-jordan.glb public/models/world-jordan.glb --compress meshopt --simplify false`. Ejecutá `npm run assets:check` y verificá el tamaño y la escala dentro de la escena. Mientras falte la variante, la ciudad carga el modelo existente de HappyFunCorp. Conservá `public/models/npc-happyfuncorp.glb` sin cambios.

[Vista provisional de Jordan con el modelo existente](world/jordan.jpg)
