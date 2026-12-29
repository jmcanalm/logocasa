// Panel del logopeda (responsable: persona 4, con ayuda de la 1 en la interfaz)
// Ya asigna ejercicios y recibe resultados entre dos pestañas del mismo navegador.

import { useEffect, useState } from 'react';
import { send, onMessage } from '../comms/link.js';
import { TOOL_NAMES } from '../contracts.js';
import { startAsTherapist, getMyCode } from '../comms/link.js';

export default function Panel({ onExit }) {
  const [results, setResults] = useState([]);
  const [liveDb, setLiveDb] = useState(null);
  const [tool, setTool] = useState('sonometro');
  const [title, setTitle] = useState('Mantén la «aaa»');
  const [code] = useState(getMyCode);

  useEffect(
    () =>
      onMessage((msg) => {
        if (msg.type === 'result') setResults((r) => [msg, ...r.filter((x) => x.exerciseId !== msg.exerciseId)].slice(0, 20));
        if (msg.type === 'live') setLiveDb(msg.db);
      }),
    []
  );

  useEffect(() => {
    startAsTherapist(code); // Se asigna un código al logopeda, que el paciente debe introducir para conectarse
  }, [code]);

  const assign = () => {
    const params = {
      sonometro: { secs: 5, minDb: -30, maxDb: -15, reps: 5 },
      comparar: { words: ['silla', 'sol', 'oso'] },
      ritmo: { bpm: 80, minutes: 1, daf: true, delayMs: 100 },
    }[tool];
    send({ type: 'assign', exercise: { id: `e${Date.now()}`, tool, title, params } });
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

      {/* TODO (persona 4): videollamada con PeerJS (vídeo del paciente + el propio) */}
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
        <strong>Resultados recibidos</strong>
        {results.length === 0 && <span className="muted">Todavía nada</span>}
        {results.map((r, i) => (
          <div key={i} className="row between">
            <span>{r.exerciseId}</span>
            <span>{r.done} hechas{r.best ? ` · mejor ${r.best} s` : ''}</span>
          </div>
        ))}
      </section>
    </main>
  );
}
