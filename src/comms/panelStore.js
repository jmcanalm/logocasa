// Guardado local del panel del logopeda
// exercises: los ejercicios asignados · results: el último resultado de cada uno
import { EXAMPLE_EXERCISES } from '../contracts.js';

const KEY = 'logocasa-panel';
const EMPTY = { exercises: EXAMPLE_EXERCISES, results: {} };

export function loadPanel() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? EMPTY;
  } catch (err) {
    return EMPTY;
    console.warn('No se han podido leer los datos del panel:', err);
  }
}

export function savePanel(data) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch (err) {
    console.error('No se han podido guardar los datos del panel:', err);
  }
}
