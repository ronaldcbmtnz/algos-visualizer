# Validación — 001 Plataforma y primeros 6 algoritmos · 2026-12-14

¿El sitio cumple la spec? Recorre cada requisito de `spec.md`, no el código.

**Resultado:** de 56 requisitos, 55 se cumplen y 1 se cumple en parte (RNF-4: no se probó en
Firefox ni en Safari). La validación encontró dos incumplimientos, ya corregidos.

## Cómo se comprobó

- **Pruebas:** 576 de Vitest y 36 doctests de Python, en verde. Los archivos citados están en `src/`.
- **Navegador:** recorrido automático del sitio construido en Chrome 159, con ratón y teclado
  simulados, en la portada y en las 6 páginas de algoritmo (en todas las páginas cuando se indica).
- **Build:** construcciones con algoritmos temporales, ya borrados, para HU-9.
- **Lectura:** las secciones de costo y cota de los 6 algoritmos, y fotogramas de los 6 videos.
- **T47 y T48:** la evidencia de accesibilidad y rendimiento está en `tasks.md`.

Estados: ✅ se cumple · ⚠️ se cumple en parte · ❌ no se cumple.

## Requisitos funcionales

### HU-1 — Explorar el catálogo

| Requisito | Estado | Evidencia |
|---|---|---|
| REQ-1.1 | ✅ | `catalog.test.ts`; navegador: 6 tarjetas con nombre, resumen, área, paradigmas y técnicas. |
| REQ-1.2 | ✅ | `lib/catalog.test.ts`; navegador: Cadenas → 1, Cadenas o Grafos → 2, y además Admisibilidad → 1. |
| REQ-1.3 | ✅ | El build genera 6 áreas, 6 paradigmas y 8 técnicas con su descripción, todas con algoritmos. |
| REQ-1.4 | ✅ | Las 31 páginas enlazan el catálogo en la cabecera, y de ahí a cada algoritmo: 2 clics. |
| REQ-1.5 | ✅ | Navegador: sin resultados lo dice, y «Quitar filtros» devuelve las 6 tarjetas. |

### HU-2 — Seguir la ejecución paso a paso

| Requisito | Estado | Evidencia |
|---|---|---|
| REQ-2.1 | ✅ | Navegador: las 6 demos cargan en el paso 1 y siguen ahí sin reproducirse. |
| REQ-2.2 | ✅ | `usePlayback.test.ts`, `Controls.test.tsx`; navegador: en los extremos el botón está inactivo y no hace nada. |
| REQ-2.3 | ✅ | `Controls.test.tsx`; navegador: mover la barra a la mitad muestra ese paso. |
| REQ-2.4 | ✅ | 4 velocidades (0,5× a 4×); navegador: avanza a 4×, se pausa y se detiene sola en el último paso. |
| REQ-2.5 | ✅ | Navegador: en todos los pasos hay narración, una sola línea activa, variables, contadores y «Paso k de N». |
| REQ-2.6 | ✅ | `useKeyboard.test.tsx`; navegador: ← → Espacio Inicio Fin, y nada al escribir en un campo. |
| REQ-2.7 | ✅ | `Controls.test.tsx`; navegador: las 6 demos marcan de 2 a 3 fases y se puede saltar a ellas. |
| REQ-2.8 | ✅ | `CodeTabs.test.tsx`; navegador: la pestaña muestra el Python en las 6. |
| REQ-2.9 | ✅ | Navegador: los 221 pasos de las 6 demos son idénticos al avanzar y al retroceder. |
| REQ-2.10 | ✅ | `panels.test.tsx`: la narración es una región `aria-live`. Revisado con T47. |

### HU-3 — Probar con mis propios datos

| Requisito | Estado | Evidencia |
|---|---|---|
| REQ-3.1 | ✅ | Texto (KMP, Huffman), puntos y muros con clic (envolvente, A\*), hojas (Minimax) y números (Miller-Rabin); al aplicar se vuelve al paso 1. |
| REQ-3.2 | ✅ | Navegador: «Ejemplo aleatorio» y «Peor caso» funcionan en las 6. |
| REQ-3.3 | ✅ | Navegador: al pasarse, el mensaje dice el límite y se conservan la ejecución y el paso. |
| REQ-3.4 | ✅ | Navegador: con la entrada vacía, el motivo sale junto al campo y no se regenera. |
| REQ-3.5 | ✅ | `InputPanel.test.tsx`; navegador: «Restaurar» devuelve el ejemplo y borra el error. |

### HU-4 — Entender por qué funciona y cuánto cuesta

| Requisito | Estado | Evidencia |
|---|---|---|
| REQ-4.1 | ✅ | El build falla si falta una sección obligatoria o cambia el orden; las 6 páginas tienen las 15. |
| REQ-4.2 | ✅ | En las 6, la idea va antes que la primera demostración, y todas las demostraciones salen plegadas. |
| REQ-4.3 | ✅ | Lectura de las 6. **Corregido:** la envolvente daba Θ(n) de espacio sin justificarlo. |
| REQ-4.4 | ✅ | Lectura de las 6: cota, modelo, esbozo y veredicto (A\* y Miller-Rabin no son óptimos, y se dice). |
| REQ-4.5 | ✅ | Las 6 citan sus cotas; toda referencia se cita y toda cita tiene su referencia. |
| REQ-4.6 | ✅ | Navegador sin JavaScript: las fórmulas se ven (213 en KMP). |
| REQ-4.7 | ✅ | `SummaryCard.astro`: la ficha de las 6 trae costo, espacio, cota, área, paradigmas y técnicas. |

### HU-5 — Ver la idea clave en un video

| Requisito | Estado | Evidencia |
|---|---|---|
| REQ-5.1 | ✅ | De 58 a 83 s; los fotogramas usan los colores y las marcas de estado de la web. |
| REQ-5.2 | ✅ | Navegador: al abrir solo se descarga la portada; al reproducir, el video carga y avanza. |
| REQ-5.3 | ✅ | `ManimVideo.test.ts`: sin resumen el build falla. Las 6 tienen el suyo. |
| REQ-5.4 | ✅ | Navegador, con los MP4 borrados: aparece el aviso y quedan la portada y el resumen. |
| REQ-5.5 | ✅ | El mayor, KMP, pesa 1,6 MB. |
| REQ-5.6 | ✅ | Sin voz; una pista CC0 registrada en `CREDITOS.md` y en «Acerca de»; volumen de −23,4 a −24,3 LUFS. |

### HU-6 y HU-7 — Comparar, medir y autoevaluarse

| Requisito | Estado | Evidencia |
|---|---|---|
| REQ-6.1 | ✅ | `Compare.test.tsx`; las 6 comparan dos algoritmos con la misma entrada y sus contadores. |
| REQ-6.2 | ✅ | `ComplexityPlot.test.tsx`; las 6 miden de 6 a 9 tamaños junto a la curva teórica. |
| REQ-7.1 | ✅ | 4 preguntas con explicación en cada una; con menos de 3 o más de 5, el build falla. |
| REQ-7.2 | ✅ | Navegador, en las 24 preguntas: sin elegir, la pide sin revelar nada; al responder, corrige y explica. |

### HU-8 — Leer cómodo y con accesibilidad

| Requisito | Estado | Evidencia |
|---|---|---|
| REQ-8.1 | ✅ | Navegador: claro por defecto aunque el sistema esté en oscuro; el elegido se recuerda y se aplica antes de pintar. |
| REQ-8.2 | ✅ | Navegador: ninguna de las 31 páginas se desplaza en horizontal, a 360 ni a 768 px. |
| REQ-8.3 | ✅ | `palette.test.ts` comprueba los contrastes; cada estado lleva forma, trazo o etiqueta. |
| REQ-8.4 | ✅ | Navegador, con movimiento reducido: ninguna transición pasa de 0,01 ms. |
| REQ-8.5 | ✅ | Navegador: con Tab se alcanza el 100 % de los controles de las 6 páginas, la portada y «Acerca de», siempre con foco visible. |
| REQ-8.6 | ✅ | T47: 100 en las 31 páginas (2026-12-13). No se ha repetido tras los cambios del 2026-12-14; ver la deuda. |

### HU-9 — Ampliar el catálogo

| Requisito | Estado | Evidencia |
|---|---|---|
| REQ-9.1 | ✅ | Build con una carpeta nueva y nada más: sale en la portada, en su área y en su paradigma. ESLint impide que el motor importe algoritmos. |
| REQ-9.2 | ✅ | Build con una ficha sin resumen y con un área inexistente: falla y nombra el algoritmo y los dos datos. |
| REQ-9.3 | ✅ | Build con un borrador: no se genera su página ni aparece en ninguna lista. |
| REQ-9.4 | ✅ | `deploy.yml`; GitHub Actions ha verificado y publicado cada integración en `main`. |
| REQ-9.5 | ✅ | Por construcción: «Publicar» depende de «Pruebas y build». Aún no ha habido un fallo real que lo demuestre. |

## Requisitos no funcionales

| Requisito | Estado | Evidencia |
|---|---|---|
| RNF-1 | ✅ | T48: contenido principal en 1,0–1,3 s con 4G lenta; de 70 a 89 KB de JavaScript por página. |
| RNF-2 | ✅ | T48: generar, 63 ms y 561 pasos como máximo; cambiar de paso, 30 ms en Chrome (un caso suelto de 75 ms en Edge). |
| RNF-3 | ✅ | Navegador: las 31 páginas no piden nada a otros dominios ni dejan cookies. Solo se guarda el tema, en `localStorage`. |
| RNF-4 | ⚠️ | Probado en Chrome 159 y Edge 158. **Sin probar en Firefox ni en Safari.** Ver abajo. |
| RNF-5 | ✅ | El sitio responde en su URL; los 893 enlaces internos llevan a algo que existe. |
| RNF-6 | ✅ | `BaseLayout.test.ts`; las 31 páginas declaran `lang="es"`. |
| RNF-7 | ✅ | Nombre exacto en la cabecera, en las 31 pestañas y en la cortinilla de los 6 videos. |
| RNF-8 | ✅ | «Acerca de»: propósito, autoría, referencias, inspiración (alg0.dev) y licencias de fuentes y música. |

## Casos borde

| Situación | Estado | Evidencia |
|---|---|---|
| Entrada vacía | ✅ | REQ-3.4. |
| Entrada en el límite de tamaño | ✅ | RNF-2. |
| Más de 3000 pasos | ✅ | `AlgorithmPlayer.test.tsx`: lo explica y conserva la ejecución. Con los límites actuales no puede ocurrir. |
| Casos degenerados | ✅ | Con prueba: un solo símbolo, mapa sin camino, árbol de un nodo, n par o menor que 4. Los puntos repetidos o todos alineados se rechazan explicando el motivo. |
| Escribir en un campo | ✅ | REQ-2.6. |
| Sin JavaScript | ✅ | Se leen la prosa, las fórmulas y el pseudocódigo, con aviso en el reproductor. **Corregido:** el Python quedaba oculto. |
| El video no carga | ✅ | REQ-5.4. |
| Salir durante la reproducción | ✅ | `usePlayback.test.ts`: al desmontar no quedan temporizadores. |
| Cambiar la entrada al reproducir | ✅ | `AlgorithmPlayer.test.tsx` y navegador: se detiene y empieza en el paso 1. |

## Discrepancias y decisión

| Requisito | Salida elegida | Acción |
|---|---|---|
| REQ-4.3 | Código incorrecto | Se añadió a la envolvente de dónde sale el Θ(n) de espacio. |
| Sin JavaScript | Código incorrecto | `BaseLayout` muestra el Python bajo el pseudocódigo cuando no hay JavaScript, con su prueba. |
| RNF-4 | Se acepta sin probar | Decidido con el usuario el 2026-12-14. Las funciones que usa el sitio están en las dos últimas versiones de Firefox y Safari, pero nadie lo ha visto funcionar ahí. |

## Deuda declarada

- **Firefox y Safari (RNF-4).** Basta abrir una página de algoritmo en cada uno, recorrer la demo y
  reproducir el video. Safari es el de más riesgo, por el video y los estilos.
- **Lighthouse (REQ-8.6).** El 100 es anterior a los cambios de la portada, las fórmulas, el
  contraste y la carga. Esos cambios corrigen hallazgos de T47 y no añaden controles, pero conviene
  repetirlo en la web publicada.
- **Cambio de paso en equipos lentos (RNF-2).** Con la CPU ralentizada ×4, el percentil 95 va de 44 a
  124 ms. La spec no fija el equipo de medida.
- **Figuras anchas en móvil (REQ-8.2).** El mapa de testigos de Miller-Rabin y la tabla de «Acerca
  de» se deslizan dentro de su recuadro; la página no.
- **Ampliar las piezas compartidas (REQ-9.1).** Añadir un algoritmo no obliga a tocar el motor, pero
  cuatro de los seis pidieron algo nuevo y genérico: el editor visual (envolvente), los bosques de
  `TreeView` (Huffman), los nodos de Manim (Minimax) y la variable del eje (Miller-Rabin).
