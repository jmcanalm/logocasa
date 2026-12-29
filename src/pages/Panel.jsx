// Panel del logopeda (responsable: persona 4, con ayuda de la 1 en la interfaz)
// Ya asigna ejercicios y recibe resultados entre dos pestañas del mismo navegador.

import { useEffect, useState } from 'react';
import { send, onMessage } from '../comms/link.js';
import { TOOL_NAMES } from '../contracts.js';
import { startAsTherapist, getMyCode } from '../comms/link.js';
import VideoCall from '../comms/VideoCall.jsx';
import { loadPanel, savePanel } from '../comms/panelStore.js';
import { TOOL_STYLE } from '../components/ToolIcon.jsx';
import './panel.css';

// Cómo va un ejercicio: «Pendiente», «3 de 5 · mejor 4,2 s» o «Hecho · mejor 5 s»
function progress(exercise, result) {
  if (!result) return 'Pendiente';
  const reps = exercise.params?.reps;
  const best = result.best ? ` · mejor ${String(result.best).replace('.', ',')} s` : '';
  if (reps && result.done < reps) return `${result.done} de ${reps}${best}`;
  return `Hecho${best}`;
}

export default function Panel({ onExit }) {
  //const [results, setResults] = useState([]);
  const [data, setData] = useState(loadPanel); // { exercises, results }
  const [liveDb, setLiveDb] = useState(null);
  const [tool, setTool] = useState('sonometro');
  const [title, setTitle] = useState('Mantén la «aaa»');
  const [code] = useState(getMyCode);

  useEffect(
    () =>
      onMessage((msg) => {
        if (msg.type === 'result') setData((d) => ({ ...d, results: { ...d.results, [msg.exerciseId]: msg } }));
        if (msg.type === 'live') setLiveDb(msg.db);
      }),
    []
  );

  useEffect(() => {
    savePanel(data);
  }, [data]);

  useEffect(() => {
    startAsTherapist(code); // Se asigna un código al logopeda, que el paciente debe introducir para conectarse
  }, [code]);

  const assign = () => {
    const params = {
      sonometro: { secs: 5, minDb: -30, maxDb: -15, reps: 5 },
      comparar: { words: ['silla', 'sol', 'oso'] },
      ritmo: { bpm: 80, minutes: 1, daf: true, delayMs: 100 },
    }[tool];
    const exercise = { id: `e${Date.now()}`, tool, title, params };
    send({ type: 'assign', exercise });
    setData((d) => ({ ...d, exercises: [...d.exercises, exercise] }));
  };

  return (
    <main className="screen wide">
      <header className="row between">
        <h1>Panel del logopeda</h1>
        <button className="btn small" onClick={onExit}>Salir</button>
      </header>

      <section className="card">
        <strong>Tu código</strong>
        <span className="big">{code}</span>
        <span className="muted small">Dáselo a tu paciente para que se conecte contigo</span>
      </section>

      <VideoCall name="paciente" />

      <section className="card">
        <strong>Nivel del paciente en directo</strong>
        <span className="big">{liveDb === null ? '—' : `${Number.isFinite(liveDb) ? liveDb.toFixed(0) : '−∞'} dBFS`}</span>
      </section>

      <section className="card">
        <strong>Asignar ejercicio</strong>
        <label>Herramienta
          <select value={tool} onChange={(e) => setTool(e.target.value)}>
            {Object.entries(TOOL_NAMES).filter(([k]) => k !== 'espejo').map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
        <label>Título
          <input value={title} onChange={(e) => setTitle(e.target.value)} />
        </label>
        <button className="btn primary" onClick={assign}>Enviar al paciente</button>
      </section>

      <section className="card">
        <strong>Deberes de esta semana</strong>
        {data.exercises.length === 0 && <span className="muted">Todavía no has asignado nada</span>}
        {data.exercises.map((e) => (
          <div key={e.id} className="homework">
            <span className="homework-tag" style={{ background: TOOL_STYLE[e.tool]?.bg, color: TOOL_STYLE[e.tool]?.fg }}>
              {TOOL_NAMES[e.tool]}
            </span>
            <span className="homework-title">{e.title}</span>
            <span className="small muted">{progress(e, data.results[e.id])}</span>
          </div>
        ))}
      </section>


    </main>
  );
}
