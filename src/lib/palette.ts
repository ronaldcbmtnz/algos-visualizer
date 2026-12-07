import paletteJson from '@/styles/palette.json';

export type ThemeName = 'light' | 'dark';
export type ThemeToken = keyof typeof paletteJson.themes.light;
export type StateName = keyof typeof paletteJson.states;

export interface StateStyle {
  label: string;
  meaning: string;
  cue: string;
  light: { fill: string; on: string };
  dark: { fill: string; on: string };
}

export const palette = paletteJson as {
  themes: Record<ThemeName, Record<ThemeToken, string>>;
  states: Record<StateName, StateStyle>;
};

export const THEMES: readonly ThemeName[] = ['light', 'dark'];
export const STATE_NAMES = Object.keys(palette.states) as StateName[];

/** `inkMuted` → `ink-muted`, para nombrar variables CSS. */
function kebab(name: string): string {
  return name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
}

function themeDeclarations(theme: ThemeName): string {
  const tokens = Object.entries(palette.themes[theme]).map(
    ([token, value]) => `--${kebab(token)}:${value};`,
  );
  const states = STATE_NAMES.flatMap((state) => {
    const { fill, on } = palette.states[state][theme];
    return [`--state-${state}:${fill};`, `--state-${state}-on:${on};`];
  });
  return [...tokens, ...states, `color-scheme:${theme};`].join('');
}

/**
 * CSS con las variables de la paleta. El tema claro es el de por defecto (REQ-8.1);
 * el oscuro se activa con `data-theme="dark"` en `<html>`.
 */
export function paletteCss(): string {
  return `:root{${themeDeclarations('light')}}:root[data-theme="dark"]{${themeDeclarations('dark')}}`;
}
