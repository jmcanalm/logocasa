// Panel del logopeda (responsable: persona 4, con ayuda de la 1 en la interfaz)
// Ya asigna ejercicios y recibe resultados entre dos pestañas del mismo navegador.

import { useEffect, useState } from 'react';
import { send, onMessage } from '../comms/link.js';
import { TOOL_NAMES } from '../contracts.js';
import { startAsTherapist, getMyCode, onStatus } from '../comms/link.js';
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

// Título que se propone al elegir cada herramienta
const TITLES = {
  sonometro: 'Mantén la «aaa»',
  comparar: 'Palabras con «s»',
  ritmo: 'Lectura con metrónomo',
};

export default function Panel({ onExit }) {
  //const [results, setResults] = useState([]);
  const [data, setData] = useState(loadPanel); // { exercises, results }
  const [liveDb, setLiveDb] = useState(null);
  const [tool, setTool] = useState('sonometro');
  const [title, setTitle] = useState('Mantén la «aaa»');
  const [code] = useState(getMyCode);
  const [form, setForm] = useState({ words: 'sopa, mesa, casa', secs: 5, reps: 5, bpm: 80, minutes: 1 });
  const setField = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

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

  // Al conectarse el paciente, se le envían todos sus deberes
  useEffect(
    () =>
      onStatus((s) => {
        if (s === 'on') loadPanel().exercises.forEach((exercise) => send({ type: 'assign', exercise }));
      }),
    []
  );

  useEffect(() => {
    startAsTherapist(code); // Se asigna un código al logopeda, que el paciente debe introducir para conectarse
  }, [code]);

  // Si dejan de llegar datos del sonómetro, el nivel vuelve a «—»
  useEffect(() => {
    if (liveDb === null) return;
    const timer = setTimeout(() => setLiveDb(null), 2000);
    return () => clearTimeout(timer);
  }, [liveDb]);

  // Parámetros del ejercicio según la herramienta (formato de contracts.js)
  const params = {
    sonometro: { secs: Number(form.secs), minDb: -30, maxDb: -15, reps: Number(form.reps) },
    comparar: { words: form.words.split(',').map((w) => w.trim()).filter(Boolean) },
    ritmo: { bpm: Number(form.bpm), minutes: Number(form.minutes), daf: true, delayMs: 100 },
  }[tool];

  const valid = title.trim() !== '' && {
    sonometro: params.secs > 0 && params.reps > 0,
    comparar: params.words?.length > 0,
    ritmo: params.bpm > 0 && params.minutes > 0,
  }[tool];

  const assign = () => {
    const exercise = { id: `e${Date.now()}`, tool, title: title.trim(), params };
    send({ type: 'assign', exercise });
    setData((d) => ({ ...d, exercises: [...d.exercises, exercise] }));
  };

/*   return (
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
          <select value={tool} onChange={(e) => { setTool(e.target.value); setTitle(TITLES[e.target.value]); }}>
            {Object.entries(TOOL_NAMES).filter(([k]) => k !== 'espejo').map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
        <label>Título
          <input value={title} onChange={(e) => setTitle(e.target.value)} />
        </label>

        {tool === 'comparar' && (
          <label>Palabras, separadas por comas
            <input value={form.words} onChange={setField('words')} />
          </label>
        )}
        {tool === 'sonometro' && (
          <div className="fields">
            <label>Segundos<input type="number" min="1" value={form.secs} onChange={setField('secs')} /></label>
            <label>Repeticiones<input type="number" min="1" value={form.reps} onChange={setField('reps')} /></label>
          </div>
        )}
        {tool === 'ritmo' && (
          <div className="fields">
            <label>Pulsos por minuto<input type="number" min="1" value={form.bpm} onChange={setField('bpm')} /></label>
            <label>Minutos<input type="number" min="1" value={form.minutes} onChange={setField('minutes')} /></label>
          </div>
        )}

        <button className="btn primary" onClick={assign} disabled={!valid}>Enviar al paciente</button>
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
  ); */

  return (
    <main className="screen wide panel">
      <header className="row between">
        <strong className="panel-brand">LogoCasa · <span>Consulta</span></strong>
        <button className="btn small" onClick={onExit}>Salir</button>
      </header>

       <VideoCall name="paciente" title="Tu paciente" />

      {/* Arriba: código y nivel en directo */}
      <div className="panel-grid">
        <section className="card">
          <strong>Tu código</strong>
          <span className="big">{code}</span>
          <span className="muted small">Dáselo a tu paciente para que se conecte contigo</span>
        </section>

        <section className="card">
          <strong>Nivel del paciente en directo</strong>
          <span className="big">{liveDb === null ? '—' : `${Number.isFinite(liveDb) ? liveDb.toFixed(0) : '−∞'} dBFS`}</span>
          <span className="muted small">Se ve mientras hace el sonómetro</span>
        </section>
      </div>

      {/* Abajo: deberes a la izquierda y asignar a la derecha */}
      <div className="panel-grid panel-main">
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

        <section className="card">
          <strong>Asignar ejercicio</strong>
          <label>Herramienta
            <select value={tool} onChange={(e) => { setTool(e.target.value); setTitle(TITLES[e.target.value]); }}>
              {Object.entries(TOOL_NAMES).filter(([k]) => k !== 'espejo').map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </label>
          <label>Título
            <input value={title} onChange={(e) => setTitle(e.target.value)} />
          </label>

          {tool === 'comparar' && (
            <label>Palabras, separadas por comas
              <input value={form.words} onChange={setField('words')} />
            </label>
          )}
          {tool === 'sonometro' && (
            <div className="fields">
              <label>Segundos<input type="number" min="1" value={form.secs} onChange={setField('secs')} /></label>
              <label>Repeticiones<input type="number" min="1" value={form.reps} onChange={setField('reps')} /></label>
            </div>
          )}
          {tool === 'ritmo' && (
            <div className="fields">
              <label>Pulsos por minuto<input type="number" min="1" value={form.bpm} onChange={setField('bpm')} /></label>
              <label>Minutos<input type="number" min="1" value={form.minutes} onChange={setField('minutes')} /></label>
            </div>
          )}

          <button className="btn primary" onClick={assign} disabled={!valid}>Enviar al paciente</button>
        </section>
      </div>
    </main>
  );

}
