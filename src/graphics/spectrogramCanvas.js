// Espectrograma con Canvas 2D (responsable: persona 3)
// Es la ALTERNATIVA sin WebGPU: hace en la CPU el mismo cálculo que spectrogramGPU.js.

import { RATE, COLS, ROWS, MAX_HZ, WINDOW, MIN_DB, MAX_DB, COLORS } from './samples.js';

// Cuánta energía hay en una frecuencia, en las WINDOW muestras que empiezan en start (0..1)
function energy(samples, start, hz) {
  const angle = (2 * Math.PI * hz) / RATE;
  let re = 0;
  let im = 0;
  for (let n = 0; n < WINDOW; n++) {
    const hann = 0.5 - 0.5 * Math.cos((2 * Math.PI * n) / WINDOW); // suaviza los bordes
    const s = (samples[start + n] ?? 0) * hann;
    re += s * Math.cos(angle * n);
    im += s * Math.sin(angle * n);
  }
  const db = 20 * Math.log10((4 * Math.hypot(re, im)) / WINDOW + 1e-9);
  return Math.min(1, Math.max(0, (db - MIN_DB) / (MAX_DB - MIN_DB)));
}

// Mezcla los dos colores más cercanos a v (0..1)
function toColor(v) {
  const x = v * (COLORS.length - 1);
  const i = Math.min(COLORS.length - 2, Math.floor(x));
  return COLORS[i].map((c, k) => 255 * (c + (COLORS[i + 1][k] - c) * (x - i)));
}

export function drawCanvasSpectrogram(canvas, samples) {
  const g = canvas.getContext('2d');
  const image = g.createImageData(COLS, ROWS);
  const hop = Math.max(0, samples.length - WINDOW) / (COLS - 1); // muestras entre columnas

  for (let col = 0; col < COLS; col++) {
    for (let row = 0; row < ROWS; row++) {
      const hz = ((ROWS - row - 0.5) / ROWS) * MAX_HZ; // la fila 0 es la de arriba: agudos
      const [r, gr, b] = toColor(energy(samples, Math.floor(col * hop), hz));
      image.data.set([r, gr, b, 255], (row * COLS + col) * 4);
    }
  }
  g.putImageData(image, 0, 0);
}
