# Cómo agregar un algoritmo

Un algoritmo es una carpeta, `src/algorithms/<slug>/`, con todo lo suyo: contenido, implementación,
pasos, pseudocódigo, Python, visualizador, demo y pruebas (REQ-9.1). No hace falta tocar el
reproductor, las páginas ni la navegación: al añadir la carpeta, el algoritmo aparece en el
catálogo y en las páginas de su área, paradigma y técnicas.

El punto de partida es `src/algorithms/_plantilla/`, un algoritmo de juguete (el máximo de un
arreglo) con todas las piezas funcionando y probadas. Se ve entero con `npm run dev` en
`/algos-visualizer/dev/reproductor/`.

Antes de escribir, lee también la [guía de contenido](guia-contenido.md) (cómo se escribe la página)
y la [guía visual](guia-visual.md) (colores, estados y composición).

## 1. Copia la plantilla

El nombre de la carpeta es el `slug` del algoritmo: en español y en kebab-case (`kmp`,
`envolvente-convexa`, `a-estrella`). Aparece en la URL: `/algoritmos/<slug>/`.

```powershell
Copy-Item -Recurse src/algorithms/_plantilla src/algorithms/kmp
```

En la copia:

- **Borra `plantilla.test.ts`**: solo comprueba la plantilla; tu ficha la valida el build.
- **Borra lo opcional que no uses**: `naive.ts` y `Comparison.tsx` (comparación con la solución
  ingenua), `Experiment.tsx` (experimento) y sus secciones en `index.mdx`.

## 2. Los archivos

| Archivo | Qué es |
|---|---|
| `index.mdx` | La ficha (frontmatter) y la página: prosa, fórmulas, demos, cuestionario. |
| `algorithm.ts` | La implementación pura y `generateSteps(input)`, que graba los pasos. |
| `algorithm.test.ts` | Las pruebas obligatorias (§9). |
| `pseudocode.ts` | Las líneas del pseudocódigo, con identificadores estables. |
| `input.ts` | La entrada editable: campos, validación, ejemplo aleatorio y peor caso. |
| `implementation.py` | La implementación en Python que se muestra en la pestaña, con doctests. |
| `Visualizer.tsx` | Dibuja el estado de un paso con las primitivas SVG. |
| `Demo.tsx` | La isla que se incrusta en la página: el reproductor con todo lo anterior. |
| `Demo.test.tsx` | El recorrido con ratón y teclado del reproductor de tu algoritmo. |
| `references.ts` | Las obras que cita la página. |
| `naive.ts`, `Comparison.tsx` | Opcional: la solución ingenua y la comparación lado a lado (REQ-6.1). |
| `Experiment.tsx` | Opcional: el experimento de operaciones frente a n (REQ-6.2). Si el eje no es n, pásale `variable` a `ComplexityPlot`, por ejemplo `{ symbol: 'b', label: 'b (bits de n)' }`. |

`Demo.tsx`, `Comparison.tsx` y `Experiment.tsx` existen porque una página MDX no puede pasar
funciones a una isla de React: cada algoritmo las envuelve en su propio componente.

## 3. La ficha

Es el frontmatter de `index.mdx` (`plan.md`, «Modelo de datos»). El build la valida y falla con un
mensaje que nombra el dato si algo falta o no existe (REQ-9.2).

- **Área, paradigmas y técnicas** son identificadores de `src/lib/taxonomy.ts`. Si hace falta uno
  nuevo, se añade allí (una línea) con su nombre y su descripción.
- **Las fórmulas van en TeX entre comillas simples**: `time: '\Theta(n + m)'`. Con comillas dobles
  hay que duplicar la barra (`"\\Theta(n + m)"`); con una sola, YAML da error.
- **`timeNote` y `model` son texto** y admiten fórmulas entre `$…$`:
  `timeNote: 'peor caso; con el mejor orden, $b^{d/2}$ hojas'`.
- **El video** es obligatorio para publicar y opcional mientras `draft: true`. Se hace con Manim
  (`manim/scenes/<slug>.py`) y `manim/render.ps1` imprime el bloque `video:` exacto; ver
  `docs/guia-manim.md`.

## 4. Los pasos

`generateSteps(input)` ejecuta el algoritmo una vez y graba un paso por cada momento que se quiere
mostrar, con `StepRecorder` (`src/core/steps.ts`):

```ts
const recorder = new StepRecorder<MiEstado>();
recorder.push({
  state: { ... },                  // lo que dibuja el visualizador: solo datos
  line: 'cmp',                     // id de la línea activa del pseudocódigo
  narration: 'Comparamos A[1] = 9 con m = 4: es mayor.',
  vars: { i: 1, m: 4 },            // panel de variables
  counters: { comparaciones: 1 },  // acumulados hasta este paso
  phase: 'recorrido',              // fase que empieza o sigue
});
return recorder.steps;
```

- Cada `push` guarda una copia congelada: puedes seguir modificando tu estado de trabajo.
- El estado son datos (objetos, arreglos, `Map`, `Set`), sin funciones ni clases.
- Una ejecución no puede pasar de 3000 pasos: los límites de la entrada deben garantizarlo.
- La narración sigue la guía de contenido (§4): qué pasa y por qué, en 1 o 2 frases.

## 5. La entrada

`input.ts` exporta un `InputSpec` (`src/core/input.ts`):

- `fields`: un campo con nombre por cada parte de la entrada (KMP: «Texto» y «Patrón»).
- `parse(raw)`: convierte lo escrito en una entrada válida o devuelve
  `{ ok: false, field, error }` con el motivo en español, que se muestra junto al campo. Si la
  entrada supera un límite, el mensaje lo dice (REQ-3.3).
- `format(value)`: lo contrario de `parse`.
- `random(seed)`: un ejemplo aleatorio con `createRandom(seed)` de `src/lib/random.ts`; la misma
  semilla da el mismo ejemplo.
- `worstCase()`: el peor caso conocido, si lo hay, del tamaño que mejor lo muestre.

Si la entrada se edita mejor sobre un dibujo (por ejemplo, poner puntos con clic), escribe un
editor visual con `InputEditorProps` (`src/components/player/InputPanel.tsx`) y pásalo como
`editor` a `AlgorithmPlayer` (y a `Compare`, si lo usas). Recibe la entrada en uso y llama a
`onChange` con la nueva, que debe validar él mismo. El campo de texto se mantiene como alternativa
con teclado. Ejemplo: `src/algorithms/envolvente-convexa/PointsEditor.tsx`.

## 6. El pseudocódigo

Cada línea es `{ id, indent, text }`. El `id` es estable: los pasos lo citan, así que al reescribir
una línea se conserva. Las palabras clave se marcan con `**…**` y los comentarios empiezan con `▹`
(guía de contenido §5).

## 7. El visualizador

Recibe `{ step }` y dibuja `step.state` con las primitivas de `src/components/svg/`, dentro de un
`<Figure>`: `ArrayRow`, `TableView`, `TreeView`, `GraphView`, `GridView`, `Points2D`, `StateMark`,
`Edge` y `CompareLink`. Las posiciones salen de `geometry.ts` (por ejemplo, `cellCenter`).
`TreeView` dibuja un árbol (`root`) o un bosque (`forest`: varios árboles uno al lado del otro,
como la cola de Huffman).

- Los colores son siempre estados (`current`, `comparing`, `frontier`…), nunca colores escritos a
  mano: las primitivas ya ponen la señal redundante de cada uno (guía visual §3).
- En `Demo.tsx`, `legend` lista solo los estados que usa tu algoritmo.

## 8. La página

`index.mdx` lleva las secciones de la guía de contenido (§3). Las 10 obligatorias van con su título
exacto y en orden: si falta una o el orden es otro, el build falla (en un borrador solo avisa).

Componentes disponibles (`src/components/content/`):

| Componente | Para qué |
|---|---|
| `<Proof title="Lema 1">` | La demostración formal, plegada (REQ-4.2). |
| `<Complexity>` y `<LowerBound>` | Costo y cota inferior, con fórmulas en TeX. |
| `<Callout kind="note \| warning \| idea">` | Un recuadro destacado. |
| `<Cite source={refs.clrs} at="§9.1" />` | Una cita autor-año, enlazada a las referencias. |
| `<References items={Object.values(refs)} />` | La lista de referencias. |
| `<Quiz>` con 3 a 5 `<Question>` | La autoevaluación (REQ-7.1). |

La demo se incrusta con su pestaña de Python, resaltado al construir el sitio:

```mdx
<Demo client:visible>
  <Code slot="python" code={python} lang="python" defaultColor={false}
    themes={{ light: 'github-light-high-contrast', dark: 'github-dark-high-contrast' }} />
</Demo>
```

**Deja una línea en blanco** tras la etiqueta de apertura de un componente y antes de la de
cierre (`<Proof>`, `<Callout>`, la explicación de una `<Question>`). Así su contenido es Markdown;
sin ella, Prettier lo trata como JSX y puede partir una fórmula `$…$` en dos líneas.

**Ninguna línea de prosa empieza con `<Cite`.** Prettier separa esa línea como un bloque aparte, y
la cita abre un párrafo nuevo: el lector ve una frase cortada y otra que empieza con «(Fano,
1949).». Si al partir las líneas una cita queda al principio, sube a esa línea alguna palabra de
la anterior. Una prueba (`src/lib/references.test.ts`) falla si queda alguna.

**Las fórmulas en bloque caben a 360 px.** Si una es larga, pártela con `\begin{aligned}` y `\\`.

## 9. Las pruebas obligatorias

Lo exige la constitución (principio 2) para publicar. La plantilla trae un ejemplo de cada una en
`algorithm.test.ts`:

- la implementación coincide con un oráculo (fuerza bruta o resultados conocidos) en al menos 100
  entradas aleatorias con semilla fija, más los casos borde;
- el último paso de `generateSteps` coincide con la implementación;
- los invariantes del algoritmo se cumplen en cada paso;
- el peor caso permitido no supera el tope de pasos;
- `parse` rechaza las entradas inválidas.

En `implementation.py`, cada función lleva docstring y al menos 2 ejemplos `>>>`, que se ejecutan
con `npm run test:py`.

## 10. Publicar

1. Mientras escribes, deja `draft: true`: el algoritmo se ve con `npm run dev`, con un aviso de
   borrador, y no se publica.
2. Cuando esté completo, con su video (`docs/guia-manim.md`) dentro de `<ManimVideo>` en «La idea
   en 60 segundos», pon `draft: false`.
3. Comprueba que todo pasa:

   ```powershell
   npm run test; npm run test:py; npm run lint; npm run check; npm run build
   ```

4. Revisa la página en el navegador en tema claro, en tema oscuro y a 360 px de ancho
   (constitución, «Definición de hecho»).

## Lista de comprobación

- [ ] La carpeta se llama como el `slug`, en español y en kebab-case.
- [ ] Borraste `plantilla.test.ts` y lo opcional que no usas.
- [ ] La ficha pasa la validación y sus valores existen en la taxonomía.
- [ ] Las 10 secciones obligatorias están con su título exacto y en orden.
- [ ] Pasan las pruebas obligatorias y los doctests.
- [ ] Cada cota y cada resultado no demostrado lleva su `<Cite>` (REQ-4.5).
- [ ] Ninguna línea empieza con `<Cite`: la cita acabaría en un párrafo aparte.
- [ ] La autoevaluación tiene entre 3 y 5 preguntas, con su explicación.
- [ ] Revisado en claro, en oscuro y a 360 px.
