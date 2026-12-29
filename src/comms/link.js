// Comunicación paciente <-> logopeda (responsable: persona 4)
//
// Uso:
//   const stop = onMessage((msg) => { ... });
//   send({ type: 'result', exerciseId: 'e1', done: 3, best: 4.2 });
//
// AHORA: usa BroadcastChannel, que conecta pestañas del MISMO navegador.
// Sirve para probar: abre la app en dos pestañas, una como paciente y otra como logopeda.
// TODO (persona 4): sustituir por PeerJS (DataChannel) para conectar dos dispositivos,
//                   y añadir la videollamada (call + MediaStream). La interfaz
//                   send / onMessage debe seguir siendo la misma.

import Peer from 'peerjs';

const PREFIX = 'logocasa-';
let peer = null; // mi «dispositivo»
let conn = null; // la conexión con el otro dispositivo

let status = 'off'; // Estado de la conexión del paciente: 'off' | 'connecting' | 'on' | 'error'

const statusListeners = new Set();
const listeners = new Set();

export function send(msg) {
  if (conn?.open) conn.send(msg); // si no hay conexión, no se envía
}

// Prepara la conexión para recibir mensajes (la usan los dos)
function setupConn(c) {
  conn = c;
  conn.on('data', (msg) => listeners.forEach((fn) => fn(msg)));
  //conn.on('close', () => console.log('Conexión cerrada'));
  conn.on('close', () => setStatus('off'));
}

export function onMessage(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function startAsTherapist(code) {
  if (peer) return; // ya está creado

  peer = new Peer(PREFIX + code);

  peer.on('open', (id) => console.log('Esperando al paciente en', id));

  peer.on('connection', (c) => {
    setupConn(c);
    console.log('Se ha conectado un paciente');
  });

  peer.on('error', (err) => console.log('Error de PeerJS:', err.type));
}

/* export function startAsPatient(code) {
  if (peer) return; // ya está creado

  peer = new Peer(); // sin código: PeerJS le da uno cualquiera

  peer.on('open', () => {
    setupConn(peer.connect(PREFIX + code, { serialization: 'json' }));
    conn.on('open', () => console.log('Conectado con el logopeda'));
  });

  peer.on('error', (err) => console.log('Error de PeerJS:', err.type));
} */

function setStatus(s) {
  status = s;
  statusListeners.forEach((fn) => fn(s));
}

export function getStatus() {
  return status;
}

export function onStatus(fn) {
  statusListeners.add(fn);
  return () => statusListeners.delete(fn);
}

export function startAsPatient(code) {
  if (conn?.open) return; // ya está conectado
  peer?.destroy(); // por si el intento anterior falló
  setStatus('connecting');

  peer = new Peer();
  peer.on('open', () => {
    setupConn(peer.connect(PREFIX + code, { serialization: 'json' }));
    conn.on('open', () => setStatus('on'));
  });
  peer.on('error', (err) => {
    console.log('Error de PeerJS:', err.type);
    if (!conn?.open) setStatus('error');
  });
}

// Código fijo del logopeda: se crea la primera vez y se guarda en el navegador
export function getMyCode() {
  let code = localStorage.getItem('logocasa-codigo');
  if (!code) {
    code = String(Math.floor(100000 + Math.random() * 900000));
    localStorage.setItem('logocasa-codigo', code);
  }
  return code;
}