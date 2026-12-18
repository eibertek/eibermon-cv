# Plaza Jacarandá

Entrá en `/world` para explorar una ciudad de 150 × 150 m. La plaza tiene una fuente en el centro, un kiosco al oeste y un café al este. La torre está al norte. La flecha junto al contador de vínculos señala su dirección respecto de la cámara cuando otras fachadas la tapan.

Acercate a las entradas con cartel para leer las seis experiencias de `cv.jobs`. El idioma, los lugares visitados y las criaturas vinculadas se guardan en `eibermon-world-v1`. Al volver empezás en la plaza con tus compañeros. El juego de `/` usa su propia partida.

## Tránsito y sonido

Los peatones recorren la vereda de la plaza. Los autos frenan ante las sendas en rojo y te ceden el paso si estás delante. Podés cruzar sin perder energía ni progreso.

Tocá el altavoz para escuchar la fuente y el tránsito. El volumen cambia con la distancia. El sonido se pausa al ocultar la pestaña y empieza apagado en cada visita.

## Controles

- Caminá con WASD o joystick. Corré con Mayús o llevando el joystick al borde.
- Arrastrá el mouse o un segundo dedo para mirar alrededor. Saltá con Espacio o ↑.
- Elegí Eco o HD en la esquina superior derecha. Eco reduce la densidad y el detalle de la vegetación, la resolución en pantallas de alta densidad y las sombras.
- Usá E o Desafiar cerca de una criatura. Superá dos ataques y usá E o Resonar durante el anillo dorado. Si perdés tres corazones, podés reintentar sin perder vínculos.

| Criatura | Recorrido desde la fuente | Cómo esquivar | Habilidad |
| --- | --- | --- | --- |
| Lúmiri | Buscala al sur, en el paseo de la plaza. | Saltá cuando la onda llegue a tus pies. | Luces hacia el próximo encuentro. |
| Brumel | Seguí al oeste, cruzá la calle y entrá en el callejón de las jardineras. | Usá Q o Esquivar cuando se cierren las raíces. | Caída lenta. |
| Vértalo | Cruzá hacia el este. Saltá los ocho bloques de borde claro, girá al norte y saltá a la terraza. | Usá Q o Esquivar durante la embestida. | Segundo salto en el aire. |

## Verificación

Con Node 22 o superior, ejecutá `npm ci`, `npx playwright install chromium`, `npm run typecheck`, `node --import tsx --test test/*.test.ts`, `npm run build` y `npm run test:world`. Playwright inicia el servidor de producción en el puerto 3250. La variable opcional CHROMIUM_PATH permite indicar un Chromium local.

Para las capturas, Playwright abre `/world?test&scene=plaza` con almacenamiento vacío. Las otras escenas fijas son `alley`, `roof`, `street` y `office`. Los PNG quedan en test-results. La emulación móvil comprueba las entradas táctiles y la composición. Las metas de rendimiento requieren mediciones en hardware físico.

[Escritorio](desktop.jpg) · [Celular](mobile.jpg) · [Cruce en escritorio](street.jpg) · [Cruce en celular](street-mobile.jpg) · [Recorrido](stages.jpg) · [Prompts de criaturas](../world-meshy.md)
