# Valle del Ocaso

Entrá en `/world` y seguí el sendero hasta el molino. En el pueblo, acercate a cada casa para descubrir una experiencia laboral. El idioma, las casas visitadas y los vínculos quedan en `eibermon-world-v1`. Al volver empezás en la entrada del valle con tus compañeros.

- Caminá con WASD o el joystick. Corré con Mayús o llevando el joystick al borde. Saltá con Espacio o ↑.
- Arrastrá sobre el paisaje para mirar alrededor. Cambiá entre Eco y HD desde la esquina superior derecha.
- Cerca de una criatura, pulsá E o Desafiar. Salí del círculo, saltá o usá Q o Esquivar justo antes del pulso. Tras dos esquivas, pulsá E o Resonar mientras brille el anillo dorado. Alejate diez metros para retirarte.
- Lúmiri marca la dirección de la próxima criatura y luego del pueblo. Brumel frena la caída. Vértalo habilita un segundo salto en el aire.

## Verificación

Con Node 22 o superior, ejecutá `npm ci`, `npx playwright install chromium`, `npm run typecheck`, `node --import tsx --test test/*.test.ts`, `npm run build` y `npm run test:world`. Playwright inicia el servidor de producción en el puerto 3250. La variable opcional CHROMIUM_PATH permite indicar un Chromium local.

Las vistas fijas `/world?test&scene=meadow` y `/world?test&scene=village` se usan para capturas con almacenamiento vacío. Playwright deja los PNG en test-results. La emulación móvil comprueba las entradas táctiles y la composición, sin validar la velocidad en hardware físico.

[Escritorio](desktop.jpg) · [Celular](mobile.jpg) · [Seis etapas en orden de lectura](stages.jpg) · [Prompts de criaturas](../world-meshy.md)
