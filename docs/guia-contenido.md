# Guía de contenido — cómo se escribe la página de un algoritmo

Esta guía es la plantilla didáctica que siguen todas las páginas. Cubre REQ-4.1 a REQ-4.7 y
REQ-7.1 de `.sdd/001-plataforma/spec.md`. Si una página necesita romper la plantilla, se discute
y se cambia aquí primero.

## 1. Tono y estilo

- **Primero el caso concreto, después la regla.** Ninguna definición formal aparece antes de un
  ejemplo pequeño que la motive.
- **Tuteo y frases cortas.** "Fíjate en que…", "¿Qué pasaría si…?". Sin "es trivial ver que" ni
  "obviamente".
- **Una idea por párrafo** y como mucho unas 5 líneas por párrafo.
- **Preguntas antes que respuestas:** plantea la duda que tendría el estudiante y respóndela.
- **Notación coherente dentro de la página.** Se declara una vez y no cambia; por ejemplo, n es
  el tamaño del texto y m el del patrón.
- **Θ, O y Ω con precisión.** No escribas O cuando la cota es ajustada y quieres decir Θ.
- **Logaritmos:** en base 2 salvo que se diga lo contrario.
- **Indexación desde 0** en pseudocódigo, visualización y Python, para que los tres coincidan. Si
  la referencia (por ejemplo, CLRS) indexa desde 1, se avisa con un recuadro.
- **Nada de muros de fórmulas.** Cada fórmula se lee en voz alta en la frase que la rodea ("es
  decir, el número de comparaciones nunca supera 2n").

## 2. Ficha del algoritmo (metadatos)

Va al principio del `index.mdx` del algoritmo. El sistema la valida y la construcción falla si
falta algo (REQ-9.2). El formato exacto se fija en la fase C; estos son los datos:

| Dato | Obligatorio | Ejemplo (KMP) |
|---|---|---|
| Nombre | Sí | Knuth-Morris-Pratt (KMP) |
| Resumen (una línea) | Sí | Busca un patrón en un texto sin retroceder nunca en el texto. |
| Área | Sí (una) | Cadenas |
| Paradigmas | Sí (uno o más) | Preprocesamiento o autómata |
| Técnicas de análisis | Sí (una o más) | Análisis amortizado, Argumento adversario |
| Costo temporal | Sí | \(\Theta(n + m)\) en el peor caso |
| Costo espacial | Sí | \(\Theta(m)\) adicional |
| Cota inferior del problema | Sí | \(\Omega(n + m)\), y el algoritmo es óptimo |
| Video | Sí en v1 | `kmp.mp4`, con duración y portada |
| Dificultad | No | intermedio |
| Relacionados | No | rabin-karp, aho-corasick |
| Borrador | No | `true` mientras no esté terminado (REQ-9.3) |

## 3. Secciones de la página, en orden

Los títulos `##` de las secciones obligatorias se escriben **exactamente** como en la tabla
(«¿Para qué sirve?», «Intuición con un ejemplo»…) y en este orden: el build lo comprueba y falla si
falta alguna o el orden es otro; en un borrador solo avisa.

En la columna "Oblig.", ✔ marca una sección obligatoria (REQ-4.1) y ○ una recomendada (se omite
solo si de verdad no aplica, dejando un comentario en el MDX con el motivo).

| # | Sección | Oblig. | Qué contiene | Extensión orientativa |
|---|---|---|---|---|
| 1 | **¿Para qué sirve?** | ✔ | Un problema real o cotidiano que el algoritmo resuelve. Sin notación. | 1 o 2 párrafos |
| 2 | **Intuición con un ejemplo** | ✔ | Un ejemplo diminuto resuelto "a mano", con un dibujo o una mini demo. Aquí nace la idea clave. | 3 a 6 párrafos |
| 3 | **La idea en 60 segundos** (video) | ✔ | El video Manim más su resumen en texto (REQ-5.3). | 1 párrafo de resumen |
| 4 | **Míralo funcionar** (visualizador) | ✔ | La demo interactiva con el ejemplo predefinido, más 2 o 3 sugerencias de "prueba esto" (por ejemplo, "pulsa *Peor caso* y mira el contador"). | — |
| 5 | **Pseudocódigo** | ✔ | Va dentro del visualizador, sincronizado, con la pestaña de Python. Debajo, un comentario breve de las líneas clave. | Breve |
| 6 | **El caso general** | ✔ | El problema formal (entrada y salida) y la idea general, ya con notación. | 2 a 4 párrafos |
| 7 | **¿Por qué es correcto?** | ✔ | Primero la intuición (el invariante en palabras). Después la demostración formal, **plegada** (REQ-4.2). | Intuición: 2 párrafos; demostración: la necesaria |
| 8 | **¿Cuánto cuesta?** | ✔ | Tiempo (peor caso como mínimo; mejor, promedio, esperado o amortizado si aplica) y espacio, cada uno justificado (REQ-4.3). Referencia al contador de operaciones de la demo. | 2 a 5 párrafos |
| 9 | **¿Se puede hacer mejor?** (cota inferior) | ✔ | La cota del problema, el modelo de cómputo, un esbozo de la prueba y el veredicto de optimalidad (REQ-4.4). | 2 a 4 párrafos |
| 10 | **Compruébalo tú** (experimento) | ○ | La gráfica de operaciones medidas frente a n junto a la curva teórica (REQ-6.2). | 1 párrafo + gráfica |
| 11 | **Frente a la solución ingenua** | ○ | La misma entrada en los dos algoritmos con sus contadores lado a lado (REQ-6.1). | 1 párrafo + demo |
| 12 | **Errores comunes** | ○ | Malentendidos típicos y por qué están mal. | 3 a 5 viñetas |
| 13 | **Variantes y extensiones** | ○ | Versiones relacionadas y hasta dónde llega la idea. | 3 a 6 viñetas |
| 14 | **Pon a prueba lo aprendido** | ○ en el esquema, pero 3 a 5 preguntas por algoritmo según REQ-7.1 | Preguntas con la explicación de la respuesta. | — |
| 15 | **Referencias** | ✔ | Toda cota y todo resultado no demostrado aquí, con su fuente (REQ-4.5). | Lista |

### Cómo escribir cada sección delicada

**Correctitud (7).** La estructura recomendada es:

1. **Invariante en una frase** y en lenguaje llano.
2. **Por qué se mantiene**, con referencia a un paso concreto de la demo ("en el paso 14 puedes
   ver que…").
3. **Por qué al final implica la respuesta correcta.**
4. **Demostración formal plegada:**
   - el enunciado como lema o teorema;
   - la prueba por inicialización, mantenimiento y terminación, por inducción o por
     intercambio, según el caso.

**Costo (8).** Siempre se responde "¿qué contamos?": comparaciones, multiplicaciones modulares,
nodos expandidos… Ese contador es el mismo que muestra el visualizador. Si el análisis es
amortizado, se explica primero con la "hucha" o el "potencial" en palabras y luego con la
fórmula.

**Cota inferior (9).** Se responden siempre estas cuatro preguntas:

1. ¿Cuál es la cota?
2. ¿En qué modelo vale? Por ejemplo, el árbol de decisión algebraico, el modelo de
   comparaciones, el de leer toda la entrada o el de algoritmos admisibles.
3. ¿Por qué? Con un esbozo (reducción, argumento adversario, teoría de la información).
4. ¿Este algoritmo la alcanza? Si no, ¿qué se sabe de la brecha?

**Autoevaluación (14).** Se mezclan tres tipos de pregunta: una de **traza** ("¿cuánto vale π[5]
para este patrón?"), una de **concepto** ("¿por qué no hace falta retroceder en el texto?") y una
de **análisis** ("¿qué entrada maximiza las comparaciones?"). Cada respuesta trae su porqué; no
basta con decir "correcto".

## 4. Narración de los pasos del visualizador

Cada paso lleva una narración (REQ-2.5) que se lee en el panel y que también oyen los lectores de
pantalla.

- Responde **qué pasa y por qué**, en presente, en 1 o 2 frases.
  - ✔ "Los caracteres no coinciden, así que movemos el patrón usando π[3] = 1: ya sabemos que
    'a' coincide, no hace falta volver a compararla."
  - ✘ "Mismatch. j = π[j−1]."
- Nombra los elementos igual que el pseudocódigo y la leyenda (mismo nombre de variables y
  mismos nombres de estado: "frontera", "cerrado", "podado"…).
- Al inicio de cada **fase** se avisa del cambio: "Fase 2: ahora usamos la tabla para buscar".
- El último paso resume el resultado y enlaza con el análisis: "Terminado: 3 apariciones con 19
  comparaciones (n = 12)".

## 5. Pseudocódigo

- **Palabras clave en español y en negrita:**
  - control: **para**, **mientras**, **si**, **si no**, **entonces**, **hacer**;
  - salida y funciones: **devolver**, **función**.

  En `pseudocode.ts` cada palabra clave se marca a mano entre `**`, como en Markdown:
  `'**para** i ← 1 **hasta** n − 1 **hacer**'`. Dentro de un comentario no se marcan.
- **Asignación con ←**, comparación con = y ≠; comentarios con ▹.
- **Indexación desde 0**, igual que en Python y en la visualización.
- **Cada línea lleva un identificador estable** que usan los pasos para resaltarla. Al reescribir
  una línea se conserva su identificador.
- **Lo más corto posible sin esconder la idea.** Las operaciones auxiliares obvias van como
  funciones con un nombre claro.

## 6. Implementación en Python

- Python 3, solo con la biblioteca estándar, y legible antes que ingeniosa.
- **Indexación y estructura iguales que en el pseudocódigo**, y los mismos nombres de variables.
- Cada función con docstring y al menos 2 ejemplos `>>>` que se ejecutan como doctests.

## 7. Video (guion)

El detalle técnico va en `docs/guia-manim.md`. Este apartado cubre solo el contenido.

- **Duración:** de 30 a 90 s (REQ-5.1).
- **Una sola idea clave**, la misma de la sección 2.
- **Guion de 3 a 5 escenas**, siempre con la misma secuencia:
  1. el problema;
  2. el ejemplo;
  3. la idea clave en acción;
  4. el resultado o la consecuencia (por ejemplo, el costo).
- Usa los mismos colores de estado que la web, con los significados de `docs/guia-visual.md`.
- **Sin voz.** Todo se cuenta con texto e imágenes en pantalla, como mucho con unas 12 palabras
  a la vez y el tiempo suficiente para leerlas. Puede llevar música suave CC0 de fondo, pero el
  video debe entenderse sin sonido (REQ-5.6).
- Termina con una cortinilla de unos 2 s con el nombre **algosMATCOM**.
- El resumen en texto que acompaña al video cuenta lo mismo en 3 o 4 frases (REQ-5.3).

## 8. Referencias recomendadas

- **[CLRS]** Cormen, Leiserson, Rivest, Stein. *Introduction to Algorithms*, 4.ª ed. MIT Press,
  2022.
- **[KT]** Kleinberg, Tardos. *Algorithm Design*. Pearson, 2006.
- **[dBCvKO]** de Berg, Cheong, van Kreveld, Overmars. *Computational Geometry: Algorithms and
  Applications*, 3.ª ed. Springer, 2008.
- **[RN]** Russell, Norvig. *Artificial Intelligence: A Modern Approach*, 4.ª ed. Pearson, 2020.
- **[MR]** Motwani, Raghavan. *Randomized Algorithms*. Cambridge University Press, 1995.
- **[CT]** Cover, Thomas. *Elements of Information Theory*, 2.ª ed. Wiley, 2006.

Además, el artículo original de cada algoritmo cuando aporte algo (por ejemplo, Knuth, Morris y
Pratt, 1977; Knuth y Moore, 1975; Dechter y Pearl, 1985).

## 9. Lista de comprobación antes de quitar el borrador

- [ ] La ficha está completa y la construcción no da avisos.
- [ ] Están las 10 secciones obligatorias, en orden.
- [ ] El ejemplo de la intuición (sección 2) es el mismo que carga el visualizador por defecto.
- [ ] La demostración formal está plegada y la intuición va antes.
- [ ] Cada cota y cada resultado no demostrado tiene su referencia.
- [ ] Pseudocódigo, Python y visualización usan los mismos nombres e índices.
- [ ] Las narraciones dicen qué pasa y por qué; ninguna es solo una fórmula.
- [ ] Hay de 3 a 5 preguntas de autoevaluación, cada una con su explicación.
- [ ] El video dura de 30 a 90 s, pesa como mucho 4 MB y tiene portada y resumen.
- [ ] Las pruebas pasan y los doctests de Python también.
- [ ] La página se revisó en tema claro, tema oscuro y móvil.
