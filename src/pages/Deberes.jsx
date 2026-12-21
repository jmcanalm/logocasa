// Pantalla 1 · Deberes de hoy (responsable: persona 1)

import { useEffect, useState } from 'react';
import { getExercises, addExercise, getResult } from '../store.js';
import { TOOL_NAMES } from '../contracts.js';
import { onMessage } from '../comms/link.js';

export default function Deberes({ onOpen, onExit }) {
  const [exercises, setExercises] = useState(getExercises());

  // Cuando el logopeda asigna un ejercicio nuevo, aparece en la lista
  useEffect(
    () =>
      onMessage((msg) => {
        if (msg.type === 'assign') {
          addExercise(msg.exercise);
          setExercises(getExercises());
        }
      }),
    []
  );

  const doneCount = exercises.filter((e) => getResult(e.id)).length;

  return (
    <main className="screen">
      <header className="row between">
        <h1>Deberes de hoy</h1>
        <button className="btn small" onClick={onExit}>Salir</button>
      </header>
      <section className="card dark">
        <strong>{doneCount} de {exercises.length} hechos</strong>
        <div className="bar"><div style={{ width: `${(100 * doneCount) / (exercises.length || 1)}%` }} /></div>
      </section>
      {exercises.map((e) => {
        const r = getResult(e.id);
        return (
          <button key={e.id} className="card task" onClick={() => onOpen(e)}>
            <span className="muted small">{TOOL_NAMES[e.tool]}</span>
            <strong>{e.title}</strong>
            <span className="tag">{r ? `Hecho · ${r.done}` : 'Empezar'}</span>
          </button>
        );
      })}
      <p className="muted small">Instalable · funciona sin conexión</p>
    </main>
  );
}
