// Pantalla · Sonómetro (audio: persona 2 · medidor: persona 3)
// Ya funciona con datos de prueba; con «Activar micrófono» usa la voz real.

import { useEffect, useRef, useState } from 'react';
import { onAudio, startMic, stopMic, isMicOn, switchMic } from '../audio/audioEngine.js';
import { saveResult } from '../store.js';
import { send } from '../comms/link.js';

export default function Sonometro({ exercise, onBack }) {
  const { secs, minDb, maxDb, reps } = exercise.params;
  const [db, setDb] = useState(-Infinity);
  const [held, setHeld] = useState(0); // segundos aguantando dentro de la zona
  const [done, setDone] = useState(0);
  const [best, setBest] = useState(0);
  const [mic, setMic] = useState(isMicOn());
  const last = useRef(performance.now());
  const lastSent = useRef(0);

  useEffect(() => {
    const stop = onAudio((frame) => {
      const now = performance.now();
      const dt = (now - last.current) / 1000;
      last.current = now;
      setDb(frame.db);
      const inZone = frame.db >= minDb && frame.db <= maxDb;
      setHeld((h) => (inZone ? h + dt : 0));
      if (now - lastSent.current > 200) {
        send({ type: 'live', db: frame.db }); // nivel en directo para el logopeda, 5 veces/s
        lastSent.current = now;
      }
    });
    return () => {
      stop();
      stopMic();
    };
  }, [minDb, maxDb]);

  // Una repetición se completa al aguantar «secs» segundos
  useEffect(() => {
    if (held >= secs) {
      const d = done + 1;
      const b = Math.max(best, held);
      setDone(d);
      setBest(b);
      setHeld(0);
      const result = { type: 'result', exerciseId: exercise.id, done: d, best: Number(b.toFixed(1)) };
      saveResult(result);
      send(result);
    }
  }, [held]); // eslint-disable-line react-hooks/exhaustive-deps

  // Listener para detectar si el micrófono se deconecta por ejemplo
  useEffect(() => {
    const handleSwitchMic = async () => {
      await switchMic();
      console.log(isMicOn());
      setMic(isMicOn());
    };
    navigator.mediaDevices.addEventListener("devicechange", handleSwitchMic);

    return () => navigator.mediaDevices.removeEventListener("devicechange", handleSwitchMic);
  }, []);
  
  // Listener para detectar si el permiso de micrófono ha sido desactivado
  // const status = await navigator.permissions.query({ name: 'microphone' });
  // status.onchange = () => {
  //   console.log('Mic permission changed to:', status.state); // "granted" | "denied" | "prompt"
  // };   

  const pct = Math.min(100, Math.max(0, ((db + 60) / 60) * 100)); // -60..0 dBFS -> 0..100 %
  const msg = db < minDb ? 'Un poco más fuerte' : db > maxDb ? 'Estás forzando' : 'Volumen correcto';

  return (
    <main className="screen">
      <header className="row between">
        <button className="btn small" onClick={onBack}>← Volver</button>
        <span className="tag">{done} / {reps}</span>
      </header>
      <h1>{exercise.title}</h1>
      <section className="card center">
        {/* TODO (persona 3): medidor semicircular como en el mockup */}
        <div className="meter">
          <div className="zone" style={{ left: `${((minDb + 60) / 60) * 100}%`, width: `${((maxDb - minDb) / 60) * 100}%` }} />
          <div className="needle" style={{ left: `${pct}%` }} />
        </div>
        <strong className="big">{Number.isFinite(db) ? db.toFixed(0) : '−∞'} dBFS</strong>
        <span>{msg}</span>
      </section>
      <section className="card">
        <div className="row between"><strong>Tiempo aguantando</strong><span>{held.toFixed(1)} / {secs} s</span></div>
        <div className="bar"><div style={{ width: `${Math.min(100, (held / secs) * 100)}%` }} /></div>
      </section>
      {!mic && (
        <button className="btn primary" onClick={async () => { await startMic(); setMic(true); }}>
          Activar micrófono
        </button>
      )}
      {!mic && <p className="muted small">Ahora mismo se ven datos de prueba.</p>}
    </main>
  );
}
