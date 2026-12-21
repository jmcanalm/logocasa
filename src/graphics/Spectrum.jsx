// Visualización del espectro (responsable: persona 3)
//
// Ahora dibuja con Canvas 2D, que será la ALTERNATIVA cuando no haya WebGPU.
// TODO (persona 3): versión WebGPU (initGPU() de T3 devuelve null si no hay GPU)
// TODO (persona 3): modo espectrograma (tiempo en horizontal) para «Grabar y comparar»

import { useEffect, useRef } from 'react';
import { onAudio } from '../audio/audioEngine.js';

export default function Spectrum({ height = 140, color = '#3A8FD8' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const g = canvas.getContext('2d');
    return onAudio(({ spectrum }) => {
      const w = (canvas.width = canvas.clientWidth * devicePixelRatio);
      const h = (canvas.height = height * devicePixelRatio);
      g.clearRect(0, 0, w, h);
      g.fillStyle = color;
      const bins = 64; // se agrupan los bins para que se vea mejor
      const step = Math.floor(spectrum.length / 4 / bins); // solo las frecuencias bajas-medias (voz)
      const bw = w / bins;
      for (let b = 0; b < bins; b++) {
        let v = -Infinity;
        for (let k = 0; k < step; k++) v = Math.max(v, spectrum[b * step + k]);
        const norm = Math.min(1, Math.max(0, (v + 100) / 70)); // -100 dB..-30 dB -> 0..1
        g.fillRect(b * bw + 1, h - norm * h, bw - 2, norm * h);
      }
    });
  }, [height, color]);

  return <canvas ref={canvasRef} style={{ width: '100%', height, display: 'block' }} />;
}
