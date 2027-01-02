// Prepara una grabación para dibujar su espectrograma (responsable: persona 3)

export const RATE = 32000; // muestras por segundo. Permite ver hasta 16 kHz

/** Convierte la grabación (Blob) en muestras de audio entre -1 y 1. */
export async function loadSamples(blob) {
  // decodeAudioData descomprime el audio y lo pasa a la frecuencia de muestreo del contexto,
  // así las grabaciones de cualquier dispositivo se analizan igual
  const ctx = new OfflineAudioContext(1, 1, RATE);
  const audio = await ctx.decodeAudioData(await blob.arrayBuffer());
  const samples = audio.getChannelData(0).slice();

  // Se iguala el volumen (pico = 1) para comparar la pronunciación y no lo fuerte que se habla
  let peak = 0;
  for (const s of samples) peak = Math.max(peak, Math.abs(s));
  if (peak > 0) for (let i = 0; i < samples.length; i++) samples[i] /= peak;
  return samples;
}

// Tamaño del espectrograma: la imagen tiene una celda por píxel
export const COLS = 240; // instantes de tiempo
export const ROWS = 96; // frecuencias
export const MAX_HZ = 12000; // fila de arriba
export const WINDOW = 512; // muestras que se analizan en cada instante (16 ms)

// Energía -> 0..1: por debajo de -70 dB es fondo y por encima de -15 dB es el máximo
export const MIN_DB = -70;
export const MAX_DB = -15;

// Colores del mockup, de menos a más energía: [r, g, b] entre 0 y 1
export const COLORS = [
  [0.06, 0.09, 0.19], // azul casi negro
  [0.11, 0.37, 0.66], // azul
  [0.95, 0.55, 0.16], // naranja
  [1.0, 0.91, 0.66], // crema
];
