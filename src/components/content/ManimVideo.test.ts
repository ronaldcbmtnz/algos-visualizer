import type * as Fs from 'node:fs';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { builtinEnvironments } from 'vitest/runtime';
import ManimVideo from './ManimVideo.astro';
import { formatDuration, setupManimVideos, spokenDuration } from './manim-video';

// Los archivos de public/videos/ se simulan: «existen» todos salvo los que se llaman «falta…».
vi.mock('node:fs', async (importOriginal) => {
  const fs = await importOriginal<typeof Fs>();
  return {
    ...fs,
    existsSync: (path: string) =>
      /[\\/]videos[\\/]/.test(String(path)) ? !/falta/.test(String(path)) : fs.existsSync(path),
  };
});

const VIDEO = { src: 'maximo.mp4', poster: 'maximo.webp', seconds: 75 };
const SUMMARY = '<p>En un recorrido, m guarda el mayor elemento visto.</p>';

let container: AstroContainer;
let videoHtml = '';
let teardown: () => unknown;

// Igual que en quiz.test.ts: se renderiza en Node y luego se activa jsdom para probar el script.
beforeAll(async () => {
  container = await AstroContainer.create();
  videoHtml = await container.renderToString(ManimVideo, {
    props: { video: VIDEO, title: 'Máximo de un arreglo' },
    slots: { default: SUMMARY },
  });
  const environment = await builtinEnvironments.jsdom.setup(globalThis, {});
  teardown = () => environment.teardown(globalThis);
});

afterAll(async () => {
  await teardown();
});

describe('formatDuration y spokenDuration', () => {
  it('escriben la duración como m:ss y en palabras', () => {
    expect(formatDuration(75)).toBe('1:15');
    expect(formatDuration(60)).toBe('1:00');
    expect(formatDuration(45)).toBe('0:45');
    expect(spokenDuration(75)).toBe('1 minuto y 15 segundos');
    expect(spokenDuration(60)).toBe('1 minuto');
    expect(spokenDuration(31)).toBe('31 segundos');
    expect(spokenDuration(121)).toBe('2 minutos y 1 segundo');
  });
});

describe('ManimVideo', () => {
  let figure: HTMLElement;

  beforeEach(() => {
    document.body.innerHTML = videoHtml;
    figure = document.querySelector<HTMLElement>('[data-manim-video]')!;
  });

  it('no descarga nada hasta que se pide: preload="none" y portada (REQ-5.2)', () => {
    const video = figure.querySelector('video')!;

    expect(video.getAttribute('preload')).toBe('none');
    expect(video.hasAttribute('autoplay')).toBe(false);
    expect(video.getAttribute('poster')).toMatch(/\/videos\/maximo\.webp$/);
    expect(video.querySelector('source')!.getAttribute('src')).toMatch(/\/videos\/maximo\.mp4$/);
    expect(video.querySelector('source')!.getAttribute('type')).toBe('video/mp4');
  });

  it('enlaza el video con la ruta base del sitio (RNF-5)', () => {
    const base = import.meta.env.BASE_URL.replace(/\/$/, '');
    expect(figure.querySelector('source')!.getAttribute('src')).toBe(`${base}/videos/maximo.mp4`);
  });

  it('muestra siempre el resumen y lo usa como descripción del video (REQ-5.3)', () => {
    const video = figure.querySelector('video')!;
    const caption = figure.querySelector('figcaption')!;

    expect(caption.textContent).toContain('m guarda el mayor elemento visto');
    expect(caption.textContent).toContain('1:15 · sin voz');
    expect(video.getAttribute('aria-describedby')).toBe(caption.id);
    expect(video.getAttribute('aria-label')).toBe(
      'Video sin voz: Máximo de un arreglo, la idea en 1 minuto y 15 segundos',
    );
  });

  it('si el video no carga, avisa y deja la portada y el resumen (REQ-5.4)', () => {
    setupManimVideos();
    const notice = figure.querySelector<HTMLElement>('[data-video-error]')!;
    expect(notice.hidden).toBe(true);

    figure.querySelector('source')!.dispatchEvent(new Event('error'));

    expect(notice.hidden).toBe(false);
    expect(figure.dataset.videoFailed).toBe('true');
    expect(figure.querySelector('video')!.getAttribute('poster')).toMatch(/maximo\.webp$/);
    expect(figure.querySelector('figcaption')!.textContent).toContain('mayor elemento visto');
  });

  it('también reacciona al error del propio <video>', () => {
    setupManimVideos();
    figure.querySelector('video')!.dispatchEvent(new Event('error'));
    expect(figure.querySelector<HTMLElement>('[data-video-error]')!.hidden).toBe(false);
  });
});

describe('ManimVideo al construir', () => {
  it('sin video (borrador) dibuja un hueco con aviso y conserva el resumen', async () => {
    const html = await container.renderToString(ManimVideo, {
      props: { title: 'Máximo de un arreglo' },
      slots: { default: SUMMARY },
    });

    expect(html).not.toContain('<video');
    expect(html).toContain('El video todavía no está listo');
    expect(html).toContain('m guarda el mayor elemento visto');
  });

  it('rompe el build si falta el archivo del video o de la portada', async () => {
    await expect(
      container.renderToString(ManimVideo, {
        props: { video: { ...VIDEO, poster: 'falta.webp' }, title: 'Máximo' },
        slots: { default: SUMMARY },
      }),
    ).rejects.toThrow('no existe public/videos/falta.webp');
  });

  it('rompe el build si falta el resumen en texto (REQ-5.3)', async () => {
    await expect(
      container.renderToString(ManimVideo, { props: { video: VIDEO, title: 'Máximo' } }),
    ).rejects.toThrow('falta el resumen en texto');
  });
});
