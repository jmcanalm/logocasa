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

const channel = new BroadcastChannel('logocasa');
const listeners = new Set();

channel.onmessage = (e) => listeners.forEach((fn) => fn(e.data));

export function send(msg) {
  channel.postMessage(msg);
}

export function onMessage(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
