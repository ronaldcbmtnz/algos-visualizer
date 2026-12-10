/**
 * Lógica de `ManimVideo` (T34): la duración legible y el respaldo si el video no carga (REQ-5.4).
 * Va aparte del `.astro` para probarla con jsdom.
 */

/** Duración en formato m:ss (`75` → `1:15`). */
export function formatDuration(seconds: number): string {
  const total = Math.max(0, Math.round(seconds));
  const minutes = Math.floor(total / 60);
  const rest = total % 60;
  return `${minutes}:${String(rest).padStart(2, '0')}`;
}

/** Duración para lectores de pantalla (`75` → `1 minuto y 15 segundos`). */
export function spokenDuration(seconds: number): string {
  const total = Math.max(0, Math.round(seconds));
  const minutes = Math.floor(total / 60);
  const rest = total % 60;
  const parts = [
    minutes > 0 ? `${minutes} ${minutes === 1 ? 'minuto' : 'minutos'}` : '',
    rest > 0 || minutes === 0 ? `${rest} ${rest === 1 ? 'segundo' : 'segundos'}` : '',
  ].filter(Boolean);
  return parts.join(' y ');
}

/**
 * Activa el respaldo de cada `[data-manim-video]`: si el video o su `<source>` fallan al cargar,
 * se muestra el aviso y la figura queda marcada con `data-video-failed`. La portada y el resumen
 * siguen ahí, así que la página se entiende igual (REQ-5.4). Con `preload="none"` el error solo
 * llega cuando el estudiante pulsa reproducir.
 */
export function setupManimVideos(root: ParentNode = document): void {
  for (const figure of root.querySelectorAll<HTMLElement>('[data-manim-video]')) {
    const video = figure.querySelector('video');
    const notice = figure.querySelector<HTMLElement>('[data-video-error]');
    if (video === null || notice === null) continue;

    const fail = () => {
      figure.dataset.videoFailed = 'true';
      notice.hidden = false;
    };
    // El error de red de un <source> se dispara en el <source>, no en el <video>.
    video.addEventListener('error', fail);
    for (const source of video.querySelectorAll('source')) source.addEventListener('error', fail);
  }
}
