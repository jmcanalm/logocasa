// Videollamada paciente <-> logopeda
import { useEffect, useRef, useState } from 'react';
import { onCall, startCall, answerCall, endCall, getStatus, onStatus } from './link.js';
import './videocall.css';

// Un <video> que muestra un stream de cámara
function Video({ stream, className, muted = false }) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current.srcObject = stream;
  }, [stream]);
  return <video ref={ref} className={className} autoPlay playsInline muted={muted} />;
}

export default function VideoCall({ name }) {
  const [call, setCall] = useState({ status: 'idle', local: null, remote: null });
  const [connected, setConnected] = useState(getStatus() === 'on');

  useEffect(() => {
    const stopCall = onCall(setCall);
    const stopStatus = onStatus((s) => setConnected(s === 'on'));
    return () => {
      stopCall();
      stopStatus();
    };
  }, []);

  return (
    <section className="card">
      <strong>Videollamada con tu {name}</strong>

      {call.status === 'idle' && (
        <button className="btn primary" onClick={startCall} disabled={!connected}>
          {connected ? 'Llamar' : `Tu ${name} no está conectado`}
        </button>
      )}

      {call.status === 'calling' && <span className="muted">Llamando…</span>}

      {call.status === 'ringing' && (
        <>
          <span>Tu {name} te está llamando</span>
          <button className="btn primary" onClick={answerCall}>Contestar</button>
        </>
      )}

      {call.local && (
        <div className="call-videos">
          {call.remote && <Video stream={call.remote} className="call-remote" />}
          <Video stream={call.local} className="call-local" muted />
        </div>
      )}

      {call.status !== 'idle' && <button className="btn" onClick={endCall}>Colgar</button>}
    </section>
  );
}