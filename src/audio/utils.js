// Funciones de nivel vistas en T2 (responsable: persona 2)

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
