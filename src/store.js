// Guardado local del progreso (responsable: persona 1)
// Sin servidor: los ejercicios y resultados se guardan en el navegador.
import { EXAMPLE_EXERCISES } from './contracts.js';

const KEY = 'logocasa';

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? { exercises: EXAMPLE_EXERCISES, results: {} };
  } catch {
    return { exercises: EXAMPLE_EXERCISES, results: {} };
  }
}

function save(data) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    /* sin espacio o modo privado: seguimos en memoria */
  }
}

export function getExercises() {
  return load().exercises;
}

export function addExercise(exercise) {
  const data = load();
  data.exercises = [...data.exercises.filter((e) => e.id !== exercise.id), exercise];
  save(data);
}

export function getResult(exerciseId) {
  return load().results[exerciseId];
}

export function saveResult(result) {
  const data = load();
  data.results[result.exerciseId] = result;
  save(data);
}
