// Motor de audio (responsable: persona 2)
//
// Uso desde cualquier pantalla:
//   const stop = onAudio((frame) => { ... frame.db, frame.spectrum ... });
//   await startMic();      // dentro de un clic del usuario (política de autoplay)
//   stop();                // al salir de la pantalla
//
// Mientras no hay micrófono, se emiten datos de PRUEBA para que los demás puedan
// trabajar (gráficos, sonómetro...). Formato: ver AudioFrame en contracts.js.

import { rmsDb } from './utils.js';

let ctx = null;
let analyser = null;
let stream = null;
let rafId = null;
const listeners = new Set();
let mediaRecorder = null;
let recordArray = [];
let audioData = null;

/** Suscribirse a los frames de audio. Devuelve la función para desuscribirse. */
export function onAudio(fn) {
  listeners.add(fn);
  if (!rafId) loop();
  return () => {
    listeners.delete(fn);
    if (listeners.size === 0 && rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  };
}

/** Pedir el micrófono y montar el grafo: micro -> filtro paso alto -> analyser. */
export async function startMic() {
  if (!ctx) ctx = new AudioContext();
  await ctx.resume();
  if (stream) return;
  stream = await navigator.mediaDevices.getUserMedia({
    audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
  });
  const src = ctx.createMediaStreamSource(stream);
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = 80; // quita zumbidos y ruido grave de fondo
  analyser = ctx.createAnalyser();
  analyser.fftSize = 2048;
  src.connect(hp).connect(analyser); // no se conecta a destination: no queremos oírnos
}

/** Apagar el micrófono (para que se apague el indicador del navegador). */
export function stopMic() {
  stream?.getTracks().forEach((t) => t.stop());
  stream = null;
  analyser = null;
}

export function isMicOn() {
  return !!analyser;
}

export async function switchMic() {
  stopMic();
  await startMic();
}

// TODO (persona 2): grabar y reproducir (MediaRecorder o AudioBuffer) para «Grabar y comparar»
export async function startRecording() {
  let audioIN = { audio: true };
  // audio: true, para grabar

  // pedir el micrófono
  try {
    stream = await navigator.mediaDevices.getUserMedia(audioIN);


    // Pasa el audio stream a MediaRecorder
    mediaRecorder = new MediaRecorder(stream);

    mediaRecorder.ondataavailable = function (ev) {
      recordArray.push(ev.data);
    };

    mediaRecorder.onerror = () => {
      stopMic();
      recordArray = [];
      mediaRecorder = null;
    };

    mediaRecorder.start();



  } catch (err) {
    console.log(err.name, err.message);
  }
}


export function stopRecording() {
  if (!mediaRecorder || mediaRecorder.state === 'inactive') {
    return Promise.resolve(null);
  }

  const recorder = mediaRecorder;

  return new Promise((resolve, reject) => {
    recorder.onstop = () => {
      stopMic();
      const type = recorder.mimeType || recordArray[0]?.type || 'audio/webm';
      audioData = new Blob(recordArray, { type });
      recordArray = [];
      mediaRecorder = null;
      resolve(audioData);
    };

    recorder.onerror = (ev) => {
      stopMic();
      recordArray = [];
      mediaRecorder = null;
      reject(ev.error);
    };

    recorder.stop();
  });
}

export function isRecordingOn() {
  return !!mediaRecorder;
}

// TODO (persona 2): metrónomo con scheduler de look-ahead (T1) y eco retardado con DelayNode

function loop() {
  const frame = analyser ? realFrame() : fakeFrame();
  listeners.forEach((fn) => fn(frame));
  rafId = requestAnimationFrame(loop);
}

const timeBuf = new Float32Array(2048);
const freqBuf = new Float32Array(1024);

function realFrame() {
  analyser.getFloatTimeDomainData(timeBuf);
  analyser.getFloatFrequencyData(freqBuf);
  return { db: rmsDb(timeBuf), spectrum: freqBuf, sampleRate: ctx.sampleRate };
}

// Datos de prueba: una voz que sube y baja de volumen, con un pico de frecuencia
function fakeFrame() {
  const t = performance.now() / 1000;
  const db = -22 + 8 * Math.sin(t * 0.9);
  for (let i = 0; i < freqBuf.length; i++) {
    const peak = Math.exp(-((i - 40) ** 2) / 200) * 50;
    freqBuf[i] = -100 + peak + 10 * Math.random() + (db + 22);
  }
  return { db, spectrum: freqBuf, sampleRate: 48000 };
}
