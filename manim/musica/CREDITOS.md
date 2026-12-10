# Música de los videos — créditos y licencias

Registro de cada pista que suena en los videos de algosMATCOM (REQ-5.6, RNF-8). Toda pista nueva
se apunta aquí **y** en `THIRD_PARTY` de `src/lib/credits.ts`, que alimenta la página «Acerca de».
Solo se admiten licencias CC0 o equivalentes.

| Archivo               | Pista                         | Autor   | Origen                                       | Licencia | Elegida                                           |
| --------------------- | ----------------------------- | ------- | -------------------------------------------- | -------- | ------------------------------------------------- |
| `calm-track-loop.ogg` | Calm Track (versión en bucle) | pmiller | <https://opengameart.org/content/calm-track> | CC0 1.0  | 2026-12-10, por Josué Javier Senarega Claro (T32) |

## Detalles

### Calm Track

- **Archivo original:** `calm_track-loop.ogg` (renombrado sin guion bajo), Ogg Vorbis estéreo a
  44,1 kHz, unos 110 kbps, 4 min 9 s, 3,4 MB.
- **Descargada de:** <https://opengameart.org/sites/default/files/calm_track-loop.ogg> el
  2026-12-10.
- **Licencia, según la página:** «CC0». El autor añade que es de dominio público y que no hace
  falta atribución; aun así se le cita.
- **Por qué esta:** evoluciona despacio durante 4 minutos, así que en un video de 90 s no se nota
  ninguna repetición. Además, es tranquila y no compite con el texto en pantalla.
- **Cómo se usa:** `render.ps1` la mezcla muy baja (unos −24 LUFS) con fundidos de entrada y
  salida de 1 s. El video se entiende igual sin sonido.
