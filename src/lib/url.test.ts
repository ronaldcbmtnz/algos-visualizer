import { describe, expect, it } from 'vitest';
import { withBase } from './url';

describe('withBase', () => {
  const base = '/algos-visualizer';

  it('antepone la base a rutas internas, con o sin barra inicial', () => {
    expect(withBase('/algoritmos/kmp/', base)).toBe('/algos-visualizer/algoritmos/kmp/');
    expect(withBase('algoritmos/kmp/', base)).toBe('/algos-visualizer/algoritmos/kmp/');
    expect(withBase('/', base)).toBe('/algos-visualizer/');
  });

  it('acepta la base con barra final', () => {
    expect(withBase('/videos/kmp.mp4', '/algos-visualizer/')).toBe(
      '/algos-visualizer/videos/kmp.mp4',
    );
  });

  it('funciona con la base raíz', () => {
    expect(withBase('/acerca/', '/')).toBe('/acerca/');
  });

  it('no toca enlaces externos, mailto ni anclas', () => {
    expect(withBase('https://es.wikipedia.org/', base)).toBe('https://es.wikipedia.org/');
    expect(withBase('//cdn.example.com/x', base)).toBe('//cdn.example.com/x');
    expect(withBase('mailto:a@b.c', base)).toBe('mailto:a@b.c');
    expect(withBase('#correctitud', base)).toBe('#correctitud');
  });
});
