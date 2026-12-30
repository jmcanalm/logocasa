// Visualización del espectro (responsable: persona 3)
//
// Dibuja con WebGPU y, si no se puede, con Canvas 2D (se fuerza con ?nogpu).
// TODO (persona 3): modo espectrograma (tiempo en horizontal) para «Grabar y comparar»

import { useEffect, useRef, useState } from 'react';
import { onAudio } from '../audio/audioEngine.js';
import { initGPU } from './gpu.js';
import { createGPUBars } from './barsGPU.js';
import { createCanvasBars } from './barsCanvas.js';

const BARS = 64;
const MAX_HZ = 12000; // la energía de la «s» puede pasar de 6 kHz

// Agrupa el espectro (en dB) en 64 barras con valores entre 0 y 1
function toBars(spectrum, sampleRate, bars) {
  const hzPerBin = sampleRate / 2 / spectrum.length;
  const step = Math.floor(Math.min(spectrum.length, MAX_HZ / hzPerBin) / BARS);
  for (let b = 0; b < BARS; b++) {
    let v = -Infinity;
    for (let k = 0; k < step; k++) v = Math.max(v, spectrum[b * step + k]);
    bars[b] = Math.min(1, Math.max(0, (v + 100) / 70)); // -100 dB..-30 dB -> 0..1
  }
}

export default function Spectrum({ height = 140, color = '#3A8FD8' }) {
  const canvasRef = useRef(null);
  const [mode, setMode] = useState('webgpu'); // 'webgpu' | '2d'

  useEffect(() => {
    const canvas = canvasRef.current;
    const bars = new Float32Array(BARS);
    let stop = null;
    let closed = false; // true si se sale de la pantalla mientras se inicia la GPU

    const start = (draw) => {
      stop = onAudio(({ spectrum, sampleRate }) => {
        const w = Math.max(1, Math.round(canvas.clientWidth * devicePixelRatio));
        const h = Math.max(1, Math.round(height * devicePixelRatio));
        if (canvas.width !== w) canvas.width = w;
        if (canvas.height !== h) canvas.height = h;
        toBars(spectrum, sampleRate, bars);
        draw(bars);
      });
    };

    const startGPU = async () => {
      const gpu = await initGPU(canvas);
      if (closed) return;
      if (!gpu) return setMode('2d');
      gpu.device.lost.then(() => !closed && setMode('2d'));
      start(createGPUBars(gpu, canvas, color, BARS));
    };

    if (mode === 'webgpu') startGPU();
    else start(createCanvasBars(canvas, color));

    return () => {
      closed = true;
      stop?.();
    };
  }, [mode, height, color]);

  // key: al cambiar de modo se crea un canvas nuevo, porque un canvas no puede
  // pasar de 'webgpu' a '2d'. data-mode permite ver en el inspector cuál se usa.
  return <canvas key={mode} data-mode={mode} ref={canvasRef} style={{ width: '100%', height, display: 'block' }} />;
}
