// Barras del espectro con Canvas 2D (responsable: persona 3)
// Es la ALTERNATIVA para los navegadores sin WebGPU.

/** Devuelve draw(bars), que dibuja una barra por cada valor entre 0 y 1. */
export function createCanvasBars(canvas, color) {
  const g = canvas.getContext('2d');
  return function draw(bars) {
    const { width: w, height: h } = canvas;
    const bw = w / bars.length;
    g.clearRect(0, 0, w, h);
    g.fillStyle = color;
    bars.forEach((v, i) => g.fillRect(i * bw + 1, h - v * h, bw - 2, v * h));
  };
}
