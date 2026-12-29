// Tarjeta para que el paciente se conecte con su logopeda (persona 4)
import { useEffect, useState } from 'react';
import { startAsPatient, getStatus, onStatus } from './link.js';

const KEY = 'logocasa-logopeda'; // aquí se guarda el código del logopeda

export default function ConnectCard() {
  const [code, setCode] = useState(localStorage.getItem(KEY) ?? '');
  const [status, setStatus] = useState(getStatus());

  useEffect(() => {
    const stop = onStatus(setStatus);
    if (code && getStatus() === 'off') startAsPatient(code); // ya tenía código
    return () => stop();
  }, []);

  const connect = () => {
    localStorage.setItem(KEY, code);
    startAsPatient(code);
  };

  if (status === 'on') {
    return <section className="card"><strong>● Conectado con tu logopeda</strong></section>;
  }

  return (
    <section className="card">
      <label>Código de tu logopeda
        <input value={code} inputMode="numeric" maxLength={6}
          onChange={(e) => setCode(e.target.value.trim())} />
      </label>
      <button className="btn primary" onClick={connect}
        disabled={code.length !== 6 || status === 'connecting'}>
        {status === 'connecting' ? 'Conectando…' : 'Conectar'}
      </button>
      {status === 'error' && (
        <span className="small">No se ha podido conectar. Revisa el código o prueba más tarde.</span>
      )}
    </section>
  );
}