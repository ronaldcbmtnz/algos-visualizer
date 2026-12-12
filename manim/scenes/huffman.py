"""Video de los códigos de Huffman (T43).

Sigue el guion de la guía de contenido (§7) con el texto de la demo de la página, «ferrocarril»,
y el mismo árbol. Render: ``.\\manim\\render.ps1 huffman``

Guion (unos 50 s, sin voz):
  1. Portada.
  2. El problema: en ASCII, 88 bits; la «r» aparece 4 veces y las demás letras, una.
  3. La idea en acción: une siempre los dos árboles menos frecuentes, de abajo arriba.
  4. El resultado: el código es el camino (0 a la izquierda, 1 a la derecha); 31 bits.
  5. Cortinilla algosMATCOM.

El bosque crece de abajo arriba sin que nada se mueva: las hojas ocupan desde el principio el
orden que tendrán en el árbol final, así que cada fusión une dos árboles vecinos y el nodo nuevo
aparece encima de ellos. Si los árboles se reordenaran como en la cola, unos tendrían que pasar
por encima de otros. Con «ferrocarril» las hojas siguen ordenadas por frecuencia; solo cambia el
orden entre las empatadas. Estados (guía visual §3): en la cola, «frontera»; los que se unen,
«actual»; el camino del código que se lee, «aceptado».
"""

import heapq
from collections import Counter

import numpy as np
from manim import DOWN, LEFT, RIGHT, UP, FadeIn, FadeOut, LaggedStart, Transform, VGroup

from estilo import (
    INK_MUTED,
    MIN_SIZE,
    SMALL_SIZE,
    TITLE_SIZE,
    AlgosScene,
    Node,
    layout_tree,
    legend,
    mono,
    tree_edge,
)

TEXT = "ferrocarril"
GAP = 1.15
LEVEL = 1.05
BASE = DOWN * 1.6 + LEFT * 1.6  # línea de las hojas; el bosque, algo a la izquierda
BIT_OFFSET = 0.22  # distancia del 0 o el 1 a su arista, hacia fuera del árbol


def huffman(text_: str):
    """Huffman con las reglas de la demo: a igual frecuencia sale el más antiguo.

    Devuelve los símbolos (en orden de primera aparición), el peso de cada nodo, los hijos
    (izquierdo, derecho) de cada nodo interno y las fusiones (x, y, z) en orden.
    """
    counts = Counter(text_)  # en orden de primera aparición
    symbols = list(counts)
    weight = {i: counts[s] for i, s in enumerate(symbols)}
    heap = [(w, i) for i, w in weight.items()]
    heapq.heapify(heap)
    children: dict[int, tuple[int, int]] = {}
    merges = []
    while len(heap) > 1:
        _, x = heapq.heappop(heap)
        _, y = heapq.heappop(heap)
        z = len(weight)
        weight[z] = weight[x] + weight[y]
        children[z] = (x, y)
        heapq.heappush(heap, (weight[z], z))
        merges.append((x, y, z))
    return symbols, weight, children, merges


def codes_of(children: dict[int, tuple[int, int]], root: int) -> dict[int, str]:
    """Código de cada hoja: 0 a la izquierda y 1 a la derecha."""
    out: dict[int, str] = {}

    def visit(v: int, prefix: str) -> None:
        if v not in children:
            out[v] = prefix or "0"
            return
        left, right = children[v]
        visit(left, prefix + "0")
        visit(right, prefix + "1")

    visit(root, "")
    return out


def height(children: dict[int, tuple[int, int]], v: int) -> int:
    """Altura del subárbol de v: 0 en una hoja."""
    return 0 if v not in children else 1 + max(height(children, c) for c in children[v])


class HuffmanScene(AlgosScene):
    def construct(self) -> None:
        self.title_card(
            "Códigos de Huffman",
            "Comprime un texto con códigos cortos para lo frecuente.",
        )
        symbols, weight, children, merges = huffman(TEXT)
        n = len(symbols)
        root = merges[-1][2]
        # Cada nodo, en su sitio del árbol final: x como en la web y, hacia arriba, su altura.
        final = layout_tree(children, root, sibling_gap=GAP, level_gap=LEVEL)
        pos = {v: BASE + np.array([p[0], height(children, v) * LEVEL, 0.0]) for v, p in final.items()}
        leaves = sorted(range(n), key=lambda v: pos[v][0])

        # --- 2. El problema ---------------------------------------------------------------------
        word = mono(TEXT, size=TITLE_SIZE, bold=True).move_to(UP * 0.8)
        self.play(FadeIn(word, shift=UP * 0.15), run_time=0.7)
        self.say("En ASCII, cada letra ocupa 8 bits: 88 en total.")

        nodes: dict[int, Node] = {v: Node(weight[v]).move_to(pos[v]) for v in leaves}
        labels = {
            v: mono(symbols[v], size=SMALL_SIZE, bold=True).next_to(nodes[v], DOWN, buff=0.12)
            for v in leaves
        }
        # Ninguna de estas letras baja de la línea base: alineadas por abajo, quedan en la misma.
        floor = min(label.get_bottom()[1] for label in labels.values())
        for label in labels.values():
            label.align_to(np.array([0.0, floor, 0.0]), DOWN)
        key = legend(["frontier", "current", "accepted"]).move_to(UP * 3.35)
        self.play(
            FadeOut(word, shift=UP * 0.3),
            LaggedStart(
                *(FadeIn(VGroup(nodes[v], labels[v]), shift=DOWN * 0.2) for v in leaves),
                lag_ratio=0.08,
            ),
            run_time=1.4,
        )
        self.play(FadeIn(key), *(nodes[v].animate.set_state("frontier") for v in leaves), run_time=0.6)
        self.say("La r aparece 4 veces; las demás letras, una.")
        self.say("Huffman une siempre los dos árboles menos frecuentes.")

        # --- 3. La idea en acción: las fusiones --------------------------------------------------
        def bit_edge(parent: int, child: int, bit: int) -> VGroup:
            """Arista del padre al hijo con su bit por fuera: el 0 a la izquierda, el 1 a la derecha."""
            a, b = nodes[parent].get_center(), nodes[child].get_center()
            dx, dy = (b - a)[:2] / np.linalg.norm(b - a)
            # Perpendicular a la arista y hacia fuera: el bit no pisa la línea aunque esté tumbada.
            normal = np.array([dy, -dx, 0.0]) if bit == 0 else np.array([-dy, dx, 0.0])
            label = mono(str(bit), size=MIN_SIZE, color=INK_MUTED, bold=True)
            label.move_to((a + b) / 2 + normal * BIT_OFFSET)
            return VGroup(tree_edge(nodes[parent], nodes[child]), label)

        edges: dict[int, VGroup] = {}  # la arista que sube de cada nodo a su padre, con su bit
        captions = {
            0: "f y e se unen: un árbol de frecuencia 2.",
            3: "Siempre los dos menores de toda la cola.",
        }
        for k, (x, y, z) in enumerate(merges):
            slow = k in captions
            if k == 1:
                # La frase de la primera fusión ya no describe las siguientes.
                self.clear_caption()
            self.play(
                nodes[x].animate.set_state("current"),
                nodes[y].animate.set_state("current"),
                run_time=0.5 if slow else 0.35,
            )
            if k == 0:
                self.say("Hay empate entre siete letras: sirve cualquier par.")
            else:
                self.wait(0.3)
            nodes[z] = Node(weight[z], "current").move_to(pos[z])
            edges[x], edges[y] = bit_edge(z, x, 0), bit_edge(z, y, 1)
            self.play(
                FadeIn(nodes[z], shift=DOWN * 0.15),
                FadeIn(edges[x]),
                FadeIn(edges[y]),
                run_time=0.7 if slow else 0.5,
            )
            self.play(
                nodes[x].animate.set_state(None),
                nodes[y].animate.set_state(None),
                nodes[z].animate.set_state("frontier"),
                run_time=0.3,
            )
            if k in captions:
                self.say(captions[k], hold=2.2)
        self.say("Queda un solo árbol: el árbol de Huffman.")

        # --- 4. El resultado: los códigos -----------------------------------------------------
        codes = codes_of(children, root)
        r = symbols.index("r")
        path = [root]
        for bit in codes[r]:
            path.append(children[path[-1]][int(bit)])
        # El camino se enciende en cuanto aparece la frase, y la frase sigue mientras se lee.
        self.say("El código es el camino: izquierda 0, derecha 1.", hold=0.4)
        self.play(
            *(nodes[v].animate.set_state("accepted") for v in path),
            *(
                Transform(edges[child][0], tree_edge(nodes[parent], nodes[child], "accepted"))
                for parent, child in zip(path, path[1:])
            ),
            run_time=0.8,
        )
        self.wait(1.6)
        tag = mono(f"r = {codes[r]}", size=SMALL_SIZE + 6, bold=True)
        tag.next_to(nodes[r], RIGHT, buff=0.35)
        self.play(FadeIn(tag, shift=LEFT * 0.1), run_time=0.5)
        self.say("La r, la más frecuente, solo usa 2 bits.")

        table = VGroup(
            *(
                mono(f"{symbols[v]}  {codes[v]}", size=SMALL_SIZE, bold=True)
                for v in sorted(codes, key=lambda v: (len(codes[v]), codes[v]))
            )
        ).arrange(DOWN, aligned_edge=LEFT, buff=0.14)
        table.move_to(RIGHT * 4.9 + DOWN * 0.1)
        self.play(
            FadeOut(tag),
            LaggedStart(*(FadeIn(row, shift=LEFT * 0.1) for row in table), lag_ratio=0.1),
            run_time=1.2,
        )
        bits = sum(len(codes[symbols.index(c)]) for c in TEXT)
        self.say(f"{bits} bits en vez de 88: ningún código de prefijo lo mejora.")

        # --- 5. Cortinilla ------------------------------------------------------------------------
        self.end_card()
