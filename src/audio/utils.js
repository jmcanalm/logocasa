// Funciones de nivel vistas en T2 (responsable: persona 2)

import { loadSamples, RATE, WINDOW, MAX_HZ } from '../graphics/samples.js';

export const MIN_S_HZ = 2500; // por debajo suelen dominar las vocales
export const MAX_S_HZ = MAX_HZ; // 12 kHz, igual que el espectrograma

/** Nivel RMS en dBFS. -Infinity si la señal es silencio. */
export function rmsDb(samples) {
  let acc = 0;
  for (let i = 0; i < samples.length; i++) acc += samples[i] * samples[i];
  return linearToDb(Math.sqrt(acc / samples.length));
}

/** Ganancia lineal -> dB (20·log10). */
export function linearToDb(x) {
  return x > 0 ? 20 * Math.log10(x) : -Infinity;
}

/** dB -> ganancia lineal. */
export function dbToLinear(db) {
  return Math.pow(10, db / 20);
}

/** FFT radix-2 in-place (re y im deben tener longitud potencia de 2). */
function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      [re[i], re[j]] = [re[j], re[i]];
      [im[i], im[j]] = [im[j], im[i]];
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const half = len >> 1;
    const step = (-2 * Math.PI) / len;
    for (let i = 0; i < n; i += len) {
      for (let k = 0; k < half; k++) {
        const angle = step * k;
        const wRe = Math.cos(angle);
        const wIm = Math.sin(angle);
        const idx = i + k + half;
        const tRe = wRe * re[idx] - wIm * im[idx];
        const tIm = wRe * im[idx] + wIm * re[idx];
        re[idx] = re[i + k] - tRe;
        im[idx] = im[i + k] - tIm;
        re[i + k] += tRe;
        im[i + k] += tIm;
      }
    }
  }
}

/**
 * Calcula el centro de energía (centroide espectral) en kHz a partir de un espectro.
 * Si enDb es true, interpreta los valores como dB (como AnalyserNode.getFloatFrequencyData).
 * Si enDb es false, interpreta los valores como energía/potencia lineal (|X|²).
 */
export function centroEnergiaDesdeEspectro(
  spectrum,
  sampleRate,
  minHz = MIN_S_HZ,
  maxHz = MAX_S_HZ,
  enDb = true,
) {
  if (!spectrum?.length) return null;
  const hzPerBin = sampleRate / 2 / spectrum.length;
  const startBin = Math.max(0, Math.floor(minHz / hzPerBin));
  const endBin = Math.min(spectrum.length - 1, Math.ceil(maxHz / hzPerBin));

  let sumEnergy = 0;
  let sumWeightedHz = 0;
  let peakBin = startBin;
  let peakEnergy = -1;

  for (let k = startBin; k <= endBin; k++) {
    const raw = spectrum[k];
    const energy = enDb
      ? (Number.isFinite(raw) ? Math.pow(10, raw / 10) : 0) // dB -> potencia
      : Math.max(0, raw);
    const hz = k * hzPerBin;
    sumEnergy += energy;
    sumWeightedHz += hz * energy;
    if (energy > peakEnergy) {
      peakEnergy = energy;
      peakBin = k;
    }
  }

  if (sumEnergy <= 0) return null;

  // Banda donde se concentra el 50 % central de la energía (percentiles 25 y 75)
  const q25 = sumEnergy * 0.25;
  const q75 = sumEnergy * 0.75;
  let acc = 0;
  let minBandHz = startBin * hzPerBin;
  let maxBandHz = endBin * hzPerBin;
  let found25 = false;

  for (let k = startBin; k <= endBin; k++) {
    const raw = spectrum[k];
    const energy = enDb
      ? (Number.isFinite(raw) ? Math.pow(10, raw / 10) : 0)
      : Math.max(0, raw);
    acc += energy;
    const hz = k * hzPerBin;
    if (!found25 && acc >= q25) {
      minBandHz = hz;
      found25 = true;
    }
    if (acc >= q75) {
      maxBandHz = hz;
      break;
    }
  }

  return {
    centroKhz: sumWeightedHz / sumEnergy / 1000,
    picoKhz: (peakBin * hzPerBin) / 1000,
    minKhz: minBandHz / 1000,
    maxKhz: maxBandHz / 1000,
  };
}

/**
 * Localiza los instantes con fricación de «s» y calcula dónde se concentra su energía.
 * Devuelve { centroKhz, picoKhz, minKhz, maxKhz, frames } o null si no se detecta «s».
 */
export function analizarEnergiaS(samples, sampleRate = RATE, opciones = {}) {
  const minHz = opciones.minHz ?? MIN_S_HZ;
  const maxHz = opciones.maxHz ?? MAX_S_HZ;
  if (!samples?.length) return null;

  const size = WINDOW;
  const hop = size >> 1; // 50 % solapamiento (8 ms a 32 kHz)
  const bins = size >> 1;
  const hzPerBin = sampleRate / size;

  const lowStart = Math.max(1, Math.floor(100 / hzPerBin));
  const lowEnd = Math.min(bins - 1, Math.floor(minHz / hzPerBin));
  const highStart = Math.max(lowEnd + 1, Math.floor(minHz / hzPerBin));
  const highEnd = Math.min(bins - 1, Math.ceil(maxHz / hzPerBin));

  const hann = new Float32Array(size);
  for (let n = 0; n < size; n++) {
    hann[n] = 0.5 - 0.5 * Math.cos((2 * Math.PI * n) / size);
  }

  const re = new Float32Array(size);
  const im = new Float32Array(size);
  const frameCount = samples.length <= size ? 1 : Math.floor((samples.length - size) / hop) + 1;
  const frames = [];

  let maxHighEnergy = 0;
  let maxTotalEnergy = 0;

  for (let f = 0; f < frameCount; f++) {
    const start = f * hop;
    for (let n = 0; n < size; n++) {
      re[n] = (samples[start + n] ?? 0) * hann[n];
      im[n] = 0;
    }
    fft(re, im);

    const power = new Float32Array(bins);
    let lowEnergy = 0;
    let highEnergy = 0;

    for (let k = lowStart; k <= highEnd; k++) {
      const p = re[k] * re[k] + im[k] * im[k];
      power[k] = p;
      if (k <= lowEnd) lowEnergy += p;
      else if (k >= highStart) highEnergy += p;
    }

    const totalEnergy = lowEnergy + highEnergy;
    const hfRatio = totalEnergy > 0 ? highEnergy / totalEnergy : 0;
    if (highEnergy > maxHighEnergy) maxHighEnergy = highEnergy;
    if (totalEnergy > maxTotalEnergy) maxTotalEnergy = totalEnergy;
    frames.push({ power, highEnergy, hfRatio });
  }

  // Si casi no hay energía aguda en toda la grabación, no hay una «s» clara
  if (maxHighEnergy <= 0 || maxHighEnergy < maxTotalEnergy * 0.03) return null;

  let seleccionados = frames.filter(
    (fr) => fr.highEnergy >= maxHighEnergy * 0.15 && fr.hfRatio >= 0.4,
  );
  if (seleccionados.length === 0) {
    seleccionados = frames.filter(
      (fr) => fr.highEnergy >= maxHighEnergy * 0.25 && fr.hfRatio >= 0.15,
    );
  }
  if (seleccionados.length === 0) return null;

  // Espectro medio ponderado por la energía aguda de cada instante de «s»
  const avgPower = new Float32Array(bins);
  for (const fr of seleccionados) {
    for (let k = highStart; k <= highEnd; k++) {
      avgPower[k] += fr.power[k] * fr.highEnergy;
    }
  }

  const resultado = centroEnergiaDesdeEspectro(avgPower, sampleRate, minHz, maxHz, false);
  if (!resultado) return null;
  return { ...resultado, frames: seleccionados.length };
}

/** Calcula el centro de energía de la «s» directamente desde un Blob de audio. */
export async function calcularCentroS(blob) {
  if (!blob) return null;
  const samples = await loadSamples(blob);
  return analizarEnergiaS(samples, RATE);
}

/** Compara el centro de energía de la «s» (en kHz) entre modelo y paciente. */
export function compararCentroS(modelo, paciente, toleranciaKhz = 0.6) {
  if (!modelo || !paciente) return null;
  const diffKhz = paciente.centroKhz - modelo.centroKhz;
  const absDiff = Math.abs(diffKhz);

  if (absDiff <= toleranciaKhz) {
    return {
      diffKhz,
      estado: 'ok',
      mensaje: '¡Muy parecido al modelo! La energía de tu «s» cae en la misma zona.',
    };
  }
  if (diffKhz < 0) {
    return {
      diffKhz,
      estado: 'grave',
      mensaje: 'Tu «s» suena más grave que el modelo (adelanta un poco la punta de la lengua).',
    };
  }
  return {
    diffKhz,
    estado: 'aguda',
    mensaje: 'Tu «s» suena más aguda que el modelo (prueba a relajar ligeramente el soplo).',
  };
}
