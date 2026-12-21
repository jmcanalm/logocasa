// CONTRATOS DEL PROYECTO
// Este archivo es el "acuerdo" entre las cuatro partes. Si alguien quiere cambiar
// un formato, se habla en el grupo antes de tocarlo.

/**
 * Un ejercicio que el logopeda asigna al paciente.
 * @typedef {Object} Exercise
 * @property {string} id
 * @property {'sonometro'|'comparar'|'ritmo'|'espejo'} tool
 * @property {string} title
 * @property {Object} params   Depende de la herramienta (ver ejemplos)
 */

/**
 * Un resultado que el paciente devuelve al logopeda.
 * @typedef {Object} Result
 * @property {'result'} type
 * @property {string} exerciseId
 * @property {number} done      Repeticiones hechas
 * @property {number} [best]    Mejor marca (segundos, dB...)
 * @property {string} [note]
 */

/**
 * Mensajes que viajan por el canal de datos (PeerJS DataChannel).
 * { type: 'assign', exercise: Exercise }   logopeda -> paciente
 * { type: 'result', ...Result }            paciente -> logopeda
 * { type: 'live', db: number }             paciente -> logopeda (nivel en directo)
 */

/**
 * Lo que el módulo de audio entrega en cada frame (unas 60 veces por segundo).
 * @typedef {Object} AudioFrame
 * @property {number} db              Nivel RMS en dBFS (-Infinity si hay silencio)
 * @property {Float32Array} spectrum  Espectro en dB (AnalyserNode.getFloatFrequencyData)
 * @property {number} sampleRate
 */

// Ejercicios de ejemplo para trabajar mientras no está la parte de comunicación
export const EXAMPLE_EXERCISES = [
  {
    id: 'e1',
    tool: 'sonometro',
    title: 'Mantén la «aaa»',
    params: { secs: 5, minDb: -30, maxDb: -15, reps: 5 },
  },
  {
    id: 'e2',
    tool: 'comparar',
    title: 'Palabras con «s»',
    params: { words: ['sopa', 'mesa', 'casa'] },
  },
  {
    id: 'e3',
    tool: 'ritmo',
    title: 'Lectura con metrónomo',
    params: { bpm: 80, minutes: 1, daf: true, delayMs: 100 },
  },
];

export const TOOL_NAMES = {
  sonometro: 'Sonómetro',
  comparar: 'Grabar y comparar',
  ritmo: 'Ritmo',
  espejo: 'Espejo',
};
