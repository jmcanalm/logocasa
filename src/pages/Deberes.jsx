// Pantalla 1 · Deberes de hoy (responsable: persona 1)
//
// Qué hace:
//  - Lee los ejercicios guardados en el navegador (store.js) y los muestra como tarjetas.
//  - Escucha al logopeda: si llega un mensaje 'assign', añade el ejercicio a la lista.
//  - Marca como hechos los ejercicios que ya tienen resultado.
//  - Avisa de si hay conexión o no (la app sigue funcionando sin internet: es una PWA).

import { useEffect, useState } from 'react';
import { getExercises, addExercise, getResult } from '../store.js';
import { TOOL_NAMES } from '../contracts.js';
import { onMessage } from '../comms/link.js';
import ToolIcon, { TOOL_STYLE } from '../components/ToolIcon.jsx';
import ConnectCard from '../comms/ConnectCard.jsx';

// Texto corto bajo el título, según la herramienta y sus parámetros
function detail(e) {
  const p = e.params ?? {};
  if (e.tool === 'sonometro') return `${p.reps} veces, ${p.secs} segundos`;
  if (e.tool === 'comparar') return (p.words ?? []).join(', ');
  if (e.tool === 'ritmo') return `${p.minutes} min a ${p.bpm} pulsos/min`;
  return '';
}

// Fecha de hoy en español: "jueves, 24 de diciembre"
const today = new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });

export default function Deberes({ onOpen, onExit }) {
  const [exercises, setExercises] = useState(getExercises());
  const [online, setOnline] = useState(navigator.onLine);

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

  // Saber si hay conexión, para enseñarlo en la demo con el wifi apagado
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);

  const doneCount = exercises.filter((e) => getResult(e.id)).length;
  const pct = exercises.length ? (100 * doneCount) / exercises.length : 0;

  return (
    <main className="screen">
      <header className="row between">
        <div>
          <span className="muted small capitalize">{today}</span>
          <h1>Tus deberes</h1>
        </div>
        <button className="btn small" onClick={onExit}>Salir</button>
      </header>

      <ConnectCard /> 

      <section className="card dark">
        <div className="row between">
          <strong className="lg">Deberes de hoy</strong>
          <span className="small soft">{doneCount} de {exercises.length} hechos</span>
        </div>
        <div className="bar dark-bar"><div style={{ width: `${pct}%` }} /></div>
        <span className="small soft">
          {doneCount === exercises.length && exercises.length > 0 ? '¡Todo hecho por hoy!' : 'Puestos por tu logopeda'}
        </span>
      </section>

      {exercises.length === 0 && <p className="muted">Todavía no tienes ejercicios. Tu logopeda te los enviará.</p>}

      {exercises.map((e) => {
        const done = !!getResult(e.id);
        return (
          <button key={e.id} className="card task" onClick={() => onOpen(e)}>
            <ToolIcon tool={e.tool} />
            <span className="task-text">
              <span className="small bold" style={{ color: TOOL_STYLE[e.tool]?.fg }}>{TOOL_NAMES[e.tool]}</span>
              <strong>{e.title}</strong>
              <span className="small muted">{detail(e)}</span>
            </span>
            {done ? (
              <span className="check" aria-label="Hecho">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
                  <path d="M20 6L9 17l-5-5" />
                </svg>
              </span>
            ) : (
              <span className="pill">Empezar</span>
            )}
          </button>
        );
      })}

      {/* La videollamada la implementa Miriam (persona 4); aquí solo va el acceso */}
      <button className="card call" disabled>
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
          <rect x="2" y="6" width="14" height="12" rx="2" />
          <path d="M16 10l6-3v10l-6-3" />
        </svg>
        <span className="task-text">
          <strong>Videollamada con tu logopeda</strong>
          <span className="small muted">Disponible pronto</span>
        </span>
      </button>

      <p className={`small status ${online ? 'ok' : 'off'}`}>
        {online ? '● Conectado · funciona también sin conexión' : '● Sin conexión · tus deberes siguen aquí'}
      </p>
    </main>
  );
}
