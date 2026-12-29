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
import { getExercises, getResult, addExercise } from '../store.js';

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
  conn.on('data', (msg) => {
    if (msg.type === 'hangup') return closeCall(); // el otro ha colgado
    if (msg.type === 'assign') addExercise(msg.exercise); // se guarda aunque esté en otra pantalla
    listeners.forEach((fn) => fn(msg));
  });
  conn.on('close', () => {
    setStatus('off');
    closeCall(); // si se pierde la conexión, se corta la llamada
  });
}

export function onMessage(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function startAsTherapist(code) {
  if (peer) return; // ya está creado

  peer = new Peer(PREFIX + code);
  listenCalls(); // para la videollamada

  peer.on('open', (id) => console.log('Esperando al paciente en', id));

  peer.on('connection', (c) => {
    setupConn(c);
    c.on('open', () => setStatus('on'));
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
  listenCalls(); // para la videollamada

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

// --- Videollamada ---
let call = null; // la llamada actual
// status: 'idle' (nada) | 'calling' (llamando) | 'ringing' (me llaman) | 'active' (en llamada)
let callState = { status: 'idle', local: null, remote: null };
const callListeners = new Set();

function setCall(changes) {
  callState = { ...callState, ...changes };
  callListeners.forEach((fn) => fn(callState));
}

// Avisa a la pantalla cada vez que cambia la llamada
export function onCall(fn) {
  callListeners.add(fn);
  fn(callState);
  return () => callListeners.delete(fn);
}

async function openCamera() {
  const local = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
  setCall({ local });
  return local;
}

function setupCall(c) {
  call = c;
  call.on('stream', (remote) => setCall({ status: 'active', remote }));
  call.on('close', closeCall);
  call.on('error', closeCall);
}

// Cuando me llaman (lo usan los dos)
function listenCalls() {
  peer.on('call', (c) => {
    if (call) return c.close(); // ya estoy en otra llamada
    setupCall(c);
    setCall({ status: 'ringing' });
  });
}

export async function startCall() {
  if (!conn?.open || call) return;
  const local = await openCamera();
  setupCall(peer.call(conn.peer, local));
  setCall({ status: 'calling' });
}

export async function answerCall() {
  const local = await openCamera();
  if (!call) return closeCall(); // han colgado mientras se abría la cámara
  call.answer(local);
}

// Cierra la llamada en este lado
function closeCall() {
  const c = call;
  call = null;
  c?.close();
  callState.local?.getTracks().forEach((t) => t.stop()); // apaga la cámara
  setCall({ status: 'idle', local: null, remote: null });
}

// Botón «Colgar»: avisa al otro y cierra
export function endCall() {
  send({ type: 'hangup' });
  closeCall();
}

// Apaga o enciende la cámara de verdad (también la luz)
export async function setCamera(on) {
  if (!on) {
    const track = callState.local.getVideoTracks()[0];
    track.enabled = false; // el otro pasa a ver negro
    await new Promise((r) => setTimeout(r, 300)); // da tiempo a que le llegue
    track.stop(); // se suelta la cámara
    return;
  }
  
  const stream = await navigator.mediaDevices.getUserMedia({ video: true });
  const track = stream.getVideoTracks()[0];
  if (!call) return track.stop(); // han colgado mientras se encendía
  const sender = call.peerConnection?.getSenders().find((s) => s.track?.kind === 'video');
  await sender?.replaceTrack(track); // cambia el vídeo sin cortar la llamada
  setCall({ local: new MediaStream([...callState.local.getAudioTracks(), track]) });
}