import { describe, expect, it } from 'vitest';
import { contrastRatio, WCAG_AA } from './contrast';
import { palette, paletteCss, STATE_NAMES, THEMES } from './palette';

// Comprueba la paleta contra REQ-8.3 y docs/guia-visual.md. Si un cambio de color
// rompe alguno de estos mínimos, la prueba falla antes de publicar.

describe('contraste de la interfaz', () => {
  for (const theme of THEMES) {
    const t = palette.themes[theme];
    describe(`tema ${theme}`, () => {
      it.each([
        ['ink', 'paper'],
        ['ink', 'surface'],
        ['ink', 'sunken'],
        ['inkMuted', 'paper'],
        ['inkMuted', 'surface'],
        ['primary', 'paper'],
        ['primary', 'surface'],
        ['onPrimary', 'primary'],
      ] as const)('%s sobre %s cumple AA para texto', (fg, bg) => {
        expect(contrastRatio(t[fg], t[bg])).toBeGreaterThanOrEqual(WCAG_AA.text);
      });

      it.each(['paper', 'surface'] as const)(
        'el anillo de foco y el contorno de estados se distinguen sobre %s',
        (bg) => {
          expect(contrastRatio(t.focus, t[bg])).toBeGreaterThanOrEqual(WCAG_AA.graphics);
          expect(contrastRatio(t.outline, t[bg])).toBeGreaterThanOrEqual(WCAG_AA.graphics);
        },
      );
    });
  }
});

describe('contraste de los estados', () => {
  for (const theme of THEMES) {
    describe(`tema ${theme}`, () => {
      it.each(STATE_NAMES)('las etiquetas sobre «%s» cumplen AA para texto grande', (state) => {
        const { fill, on } = palette.states[state][theme];
        expect(contrastRatio(fill, on)).toBeGreaterThanOrEqual(WCAG_AA.largeText);
      });
    });
  }

  it.each(STATE_NAMES.filter((s) => s !== 'discarded' && s !== 'hint'))(
    'en tema oscuro, el relleno de «%s» se distingue del fondo sin contorno',
    (state) => {
      const { surface } = palette.themes.dark;
      expect(contrastRatio(palette.states[state].dark.fill, surface)).toBeGreaterThanOrEqual(
        WCAG_AA.graphics,
      );
    },
  );

  it('todos los estados documentan su señal redundante (REQ-8.3)', () => {
    for (const state of STATE_NAMES) {
      expect(palette.states[state].cue.trim()).not.toBe('');
    }
  });
});

describe('paletteCss', () => {
  const css = paletteCss();

  it('declara el tema claro por defecto y el oscuro bajo data-theme', () => {
    expect(css.startsWith(':root{')).toBe(true);
    expect(css).toContain(':root[data-theme="dark"]{');
    expect(css).toContain('--paper:#FAF8F3;');
    expect(css).toContain('--ink-muted:#5B6272;');
  });

  it('expone relleno y texto de cada estado', () => {
    for (const state of STATE_NAMES) {
      expect(css).toContain(`--state-${state}:`);
      expect(css).toContain(`--state-${state}-on:`);
    }
  });
});
