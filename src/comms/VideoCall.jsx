// Videollamada paciente <-> logopeda
import { useEffect, useRef, useState } from 'react';
import { onCall, startCall, answerCall, endCall, setCamera, getStatus, onStatus } from './link.js';
import './videocall.css';


// Un <video> que muestra un stream de cámara
function Video({ stream, className, muted = false }) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current.srcObject = stream;
  }, [stream]);
  return <video ref={ref} className={className} autoPlay playsInline muted={muted} />;
}

export default function VideoCall({ name, title}) {
  const [call, setCall] = useState({ status: 'idle', local: null, remote: null });
  const [connected, setConnected] = useState(getStatus() === 'on');

  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [error, setError] = useState('');

  // Al empezar una llamada nueva, micro y cámara encendidos
  useEffect(() => {
    if (call.status === 'idle') {
      setMicOn(true);
      setCamOn(true);
    }
  }, [call.status]);

  // Llama o contesta, y avisa si no hay permiso para la cámara o el micro
  const tryCall = async (action) => {
    setError('');
    try {
      await action();
    } catch {
      console.error(err); // para ver el error real en la consola
      setError('No se puede usar la cámara o el micrófono. Revisa los permisos del navegador.');
    }
  };

  const toggleMic = () => {
    call.local.getAudioTracks().forEach((t) => (t.enabled = !micOn));
    setMicOn(!micOn);
  };

  const toggleCam = () =>
    tryCall(async () => {
      await setCamera(!camOn);
      setCamOn(!camOn);
    });

  useEffect(() => {
    const stopCall = onCall(setCall);
    const stopStatus = onStatus((s) => setConnected(s === 'on'));
    return () => {
      stopCall();
      stopStatus();
    };
  }, []);

  // Sin llamada, en el panel: título y botón a la derecha
  if (call.status === 'idle' && title) {
    return (
      <div className="row between">
        <div>
          <h1>{title}</h1>
          <span className="small muted">{error || (connected ? '● Conectado' : 'No está conectado')}</span>
        </div>
        <button className="btn call-start" onClick={() => tryCall(startCall)} disabled={!connected}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="2" y="6" width="14" height="12" rx="2" />
            <path d="M16 10l6-3v10l-6-3" />
          </svg>
          Iniciar videollamada
        </button>
      </div>
    );
  }

  // Sin llamada: la tarjeta entera es el botón de llamar
  if (call.status === 'idle') {
    return (
      <button className="card call" onClick={() => tryCall(startCall)} disabled={!connected}>
        <div className="tool-icon call-icon">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="2" y="6" width="14" height="12" rx="2" />
            <path d="M16 10l6-3v10l-6-3" />
          </svg>
        </div>
        <span className="task-text">
          <strong>Videollamada con tu {name}</strong>
          <span className="small muted">
            {error || (connected ? 'Os veis y os oís en directo' : `Tu ${name} no está conectado`)}
          </span>
        </span>
        {connected && <span className="pill">Llamar</span>}
      </button>
    );
  }

  return (
    <section className="card">
      <strong>Videollamada con tu {name}</strong>

      {call.status === 'calling' && <span className="muted">Llamando…</span>}

      {call.status === 'ringing' && (
        <>
          <span>Tu {name} te está llamando</span>
          <button className="btn primary call-btn" onClick={() => tryCall(answerCall)}>Contestar</button>
        </>
      )}

      {call.local && (
        <div className="call-videos">
          {call.remote && <Video stream={call.remote} className="call-remote" />}
          <Video stream={call.local} className="call-local" muted />
        </div>
      )}

      {call.local && (
        <div className="row">
          <button className="btn small" onClick={toggleMic}>{micOn ? 'Silenciar' : 'Activar micro'}</button>
          <button className="btn small" onClick={toggleCam}>{camOn ? 'Apagar cámara' : 'Encender cámara'}</button>
        </div>
      )}

      {error && <span className="small">{error}</span>}

      {call.status !== 'idle' && <button className="btn call-btn" onClick={endCall}>Colgar</button>}
    </section>
  );
}

