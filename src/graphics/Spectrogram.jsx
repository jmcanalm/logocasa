// Espectrograma de una grabación (responsable: persona 3)
//
// Uso: <Spectrogram audio={blob} />   (blob: lo que devuelve stopRecording())
// Tiempo en horizontal, frecuencia en vertical (graves abajo, agudos arriba) y energía en color.

import { useEffect, useRef, useState } from 'react';
import { initGPU } from './gpu.js';
import { loadSamples, COLS, ROWS } from './samples.js';
import { drawGPUSpectrogram } from './spectrogramGPU.js';
import { drawCanvasSpectrogram } from './spectrogramCanvas.js';

export default function Spectrogram({ audio, height = 100 }) {
  const canvasRef = useRef(null);
  const [mode, setMode] = useState('webgpu'); // 'webgpu' | '2d'
  const [error, setError] = useState(false);

  useEffect(() => {
    let closed = false; // true si llega otra grabación o se sale de la pantalla

    const draw = async () => {
      setError(false);
      try {
        const samples = await loadSamples(audio);
        if (closed) return;
        if (mode === '2d') return drawCanvasSpectrogram(canvasRef.current, samples);

        const gpu = await initGPU(canvasRef.current);
        if (closed) return;
        if (!gpu) return setMode('2d');
        gpu.device.lost.then(() => !closed && setMode('2d'));
        drawGPUSpectrogram(gpu, samples);
      } catch (err) {
        console.error('No se ha podido dibujar el espectrograma:', err);
        if (!closed) setError(true);
      }
    };

    draw();
    return () => {
      closed = true;
    };
  }, [audio, mode]);

  return (
    <>
      <canvas key={mode} data-mode={mode} ref={canvasRef} width={COLS} height={ROWS}
        style={{ width: '100%', height, display: 'block', borderRadius: 8, background: '#0F1730' }}
        role="img" aria-label="Espectrograma de la grabación" />
      <span className="small muted">
        {error ? 'No se ha podido analizar la grabación.' : 'Arriba, los agudos (hasta 12 kHz). Abajo, los graves.'}
      </span>
    </>
  );
}
