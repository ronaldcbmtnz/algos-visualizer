# Guía Manim — cómo producir el video de un algoritmo

Esta guía cubre la parte técnica de los videos (fase D; REQ-5.1 a REQ-5.6). El **contenido** del
video (guion de 3 a 5 escenas, una sola idea, sin voz) está en `docs/guia-contenido.md` §7, y los
**colores y estados** en `docs/guia-visual.md` §7.

Los videos se renderizan **en local** y el MP4 final se guarda en el repo (`public/videos/`). CI
no necesita Python, LaTeX ni ffmpeg.

## 1. Instalación (una sola vez)

Necesitas:

| Herramienta | Para qué | Cómo comprobarlo |
|---|---|---|
| Python 3.13 (o 3.12) | Manim | `py -3.13 --version` |
| ffmpeg y ffprobe | Mezcla, compresión y portada | `ffmpeg -version` |
| LaTeX (MiKTeX en Windows) | Fórmulas con `MathTex` | `latex --version` |

En MiKTeX, deja activada la instalación automática de paquetes (`initexmf
--show-config-value=[MPM]AutoInstall` debe dar `1`). El primer render con fórmulas descarga los
paquetes que falten, como `preview`.

Después, desde la raíz del repo:

```powershell
py -3.13 -m venv manim\.venv
```

```powershell
manim\.venv\Scripts\python.exe -m pip install -r manim\requirements.txt
```

```powershell
manim\.venv\Scripts\python.exe -m manim checkhealth
```

La versión de Manim va **fijada** en `manim/requirements.txt` para que todo el equipo renderice
igual. Si la red es lenta y pip corta una descarga, añade `--resume-retries 50 --timeout 120`. Los
paquetes ya descargados quedan en la caché y no se vuelven a bajar.

## 2. Qué hay en `manim/`

```
manim/
├── requirements.txt      # manim==0.22.1
├── estilo.py             # paleta, fuentes, celdas con estado, narración y cortinilla
├── fuentes/              # Atkinson Hyperlegible Next y JetBrains Mono (TTF, OFL)
├── musica/               # pistas CC0 + CREDITOS.md
├── scenes/<slug>.py      # una escena por algoritmo
├── render.ps1            # escena → MP4 ≤ 4 MB + portada .webp en public/videos/
├── .venv/                # entorno de Python (no se sube)
└── media/                # archivos intermedios de Manim (no se suben)
```

## 3. Escribir la escena

Copia `manim/scenes/maximo.py`, que es la escena de referencia, a `manim/scenes/<slug>.py`. El
`<slug>` es el nombre de la carpeta del algoritmo. Deja **una sola clase de escena por archivo**.

```python
from manim import DOWN, FadeIn
from estilo import AlgosScene, CellRow

class Kmp(AlgosScene):
    def construct(self) -> None:
        self.title_card("Knuth-Morris-Pratt", "Busca un patrón sin retroceder nunca en el texto.")
        texto = CellRow("abababc")
        self.play(FadeIn(texto))
        self.say("Compara el patrón con el texto, de izquierda a derecha.")
        self.play(texto[0].animate.set_state("current"))
        ...
        self.end_card()
```

Lo que da `estilo.py`:

| Pieza | Qué hace |
|---|---|
| `PAPER`, `INK`, `INK_MUTED`, `PRIMARY`… | Colores del tema claro de `palette.json`. **Nunca escribas un color a mano.** |
| `STATES["current"].fill` / `.on` / `.label` | Color de un estado, color del texto encima y su nombre visible. |
| `text(…)`, `mono(…)` | Prosa en Atkinson Hyperlegible Next; valores y código en JetBrains Mono. Atkinson no trae el griego (salvo π y Ω): `text()` toma esas letras de JetBrains Mono, así que «α-β» se escribe tal cual. |
| `MathTex(…)` | Fórmulas (LaTeX), ya en color tinta. |
| `Cell(valor, estado)` | Celda con el color **y la señal redundante** del estado, igual que en la web. |
| `cell.animate.set_state("visited")` | Cambia el estado con animación. |
| `CellRow(valores)` | Fila de celdas con índices debajo; `row[i]` es la celda `i`. |
| `pointer(celda, "i")` | Marcador bajo una celda. |
| `compare_link(a, b)` | Arco discontinuo con «=?» entre dos elementos que se comparan. |
| `Node(valor, estado)` | Nodo circular de un árbol, con las mismas señales de estado que `Cell`. `node.animate.set_value("≥8")` cambia su texto. |
| `layout_tree(hijos)` | Posiciones de un árbol como en la web: hojas en columnas y cada padre centrado sobre sus hijos. |
| `tree_edge(a, b, estado)` | Arista entre dos nodos: neutra, de color, con trazo doble («aceptado») o discontinua («descartado»). |
| `highlight(texto)` | Fondo de marcador del estado «pista» (su único uso permitido). |
| `legend([...])` | Leyenda de los estados que aparecen. |
| `self.title_card(título, subtítulo)` | Portada de unos 3 s. |
| `self.say("…")` | Narración en pantalla abajo; espera lo necesario para leerla. |
| `self.end_card()` | Cortinilla «algosMATCOM» con el logotipo animado (RNF-7). |
| `SAFE_X`, `SAFE_Y`, `fit_safe(…)` | Márgenes de seguridad del 5 % y ajuste al área segura. |
| `TITLE_SIZE` … `MIN_SIZE` | Escala tipográfica. No bajes de `MIN_SIZE`. |

Reglas:

- **Narración:** como mucho unas 12 palabras por `say`. `say` calcula el tiempo de lectura (1 s
  más 0,3 s por palabra); usa `hold=` solo para acortar textos muy obvios o para animar mientras
  se lee: `say(…, hold=0.4)`, la animación y un `wait` con el resto del tiempo.
- **Árboles que se construyen uniendo otros** (Huffman): coloca las hojas desde el principio en el
  orden del árbol final (`layout_tree` sobre el árbol completo). Así cada unión junta dos vecinos,
  nada se cruza y cada nodo nuevo aparece en su sitio; si reordenas el bosque en cada paso, unos
  árboles tienen que pasar por encima de otros.
- **Estados:** con el mismo significado que en la web (guía visual §3). El estado «pista» nunca
  va en una celda: `Cell(…, "hint")` da error a propósito.
- **Calma:** animaciones de 0,5 a 1 s, sin parpadeos ni efectos decorativos.
- **Duración total:** de 30 a 90 s, con la cortinilla incluida.

## 4. Renderizar

Mientras trabajas, un **borrador rápido** (480p, sin música, se queda en `manim/media/`):

```powershell
.\manim\render.ps1 kmp -Quick
```

La **versión final**:

```powershell
.\manim\render.ps1 kmp
```

`render.ps1` hace, por orden:

1. Renderiza a 1280×720 y 30 fps.
2. Falla si el video no dura entre 30 y 90 s (REQ-5.1).
3. Mezcla la música (por defecto `calm-track-loop.ogg`) en mono a unos −24 LUFS, con fundidos de
   1 s, y comprueba que la pista está en `musica/CREDITOS.md` (REQ-5.6).
4. Codifica en H.264 + AAC 64 kbps con `faststart`.
5. Si pasa de 4 MB, recodifica con más compresión (CRF 28 → 31 → 34). Si aun así no cabe, falla
   (REQ-5.5).
6. Saca la portada `.webp` del segundo 2, cuando ya se lee el título (cámbialo con `-PosterAt`).

Al final imprime el bloque para la ficha:

```yaml
video:
  src: kmp.mp4
  poster: kmp.webp
  seconds: 62
```

Otras opciones: `-Scene NombreDeClase`, `-Music otra-pista.ogg` y `-NoMusic`.

## 5. Ponerlo en la página

En `index.mdx`, añade el bloque `video:` a la ficha e importa el componente:

```mdx
import ManimVideo from '@/components/content/ManimVideo.astro';

## La idea en 60 segundos

<ManimVideo video={frontmatter.video} title={frontmatter.title}>

Resumen de 3 o 4 frases que cuenta lo mismo que el video (REQ-5.3).

</ManimVideo>
```

`ManimVideo`:

- no descarga nada hasta que se pulsa reproducir (`preload="none"` con portada; REQ-5.2);
- muestra siempre el resumen y lo usa como descripción accesible del video (REQ-5.3);
- si el video no carga, avisa y deja la portada y el resumen (REQ-5.4);
- presenta el video en una tarjeta con borde, para que en modo oscuro no deslumbre;
- rompe el build si el MP4 o la portada no están en `public/videos/`.

Sin `video` en la ficha (un borrador), dibuja un hueco con un aviso.

## 6. Música

Solo pistas **CC0 o equivalentes**. Para añadir una:

1. Guárdala en `manim/musica/` con un nombre sin espacios.
2. Apunta en `manim/musica/CREDITOS.md` el archivo, la pista, el autor, el enlace de origen, la
   licencia y la fecha.
3. Añádela a `THIRD_PARTY` en `src/lib/credits.ts`, que alimenta la página «Acerca de» (RNF-8).

`render.ps1` se niega a usar una pista que no esté en `CREDITOS.md`.

## 7. Lista de comprobación

- [ ] Dura de 30 a 90 s y pesa como mucho 4 MB (`render.ps1` lo comprueba).
- [ ] Se entiende **sin sonido**: velo una vez en silencio.
- [ ] Cada texto se lee con calma; ninguno pasa de unas 12 palabras.
- [ ] Los estados usan los colores y señales de la guía visual, y hay una leyenda si aparecen
  varios.
- [ ] Nada se sale del área segura del 5 %.
- [ ] La portada (`.webp`) muestra el título y no un fotograma vacío.
- [ ] Termina con la cortinilla algosMATCOM.
- [ ] El resumen en texto cuenta lo mismo en 3 o 4 frases.
