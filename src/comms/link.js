// Comunicación paciente <-> logopeda (responsable: persona 4)
//
// Uso:
//   const stop = onMessage((msg) => { ... });
//   send({ type: 'result', exerciseId: 'e1', done: 3, best: 4.2 });
//
// Usa PeerJS (DataChannel) para conectar dos dispositivos.
// El logopeda espera con su código y el paciente se conecta a él.
// TODO (persona 4): añadir la videollamada (call + MediaStream).

import Peer from 'peerjs';
import { getExercises, getResult } from '../store.js';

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
    conn.on('error', () => setStatus('error')); // la red no permite la conexión
    conn.on('open', () => {
      setStatus('on');
      // Envía lo que el paciente hizo sin conexión
      getExercises().forEach((e) => {
        const result = getResult(e.id);
        if (result) send(result);
      });
    });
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