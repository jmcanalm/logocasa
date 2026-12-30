// Inicialización de WebGPU (responsable: persona 3)
//
// Es la initGPU() de T3 pasada de TypeScript a JavaScript, con un cambio: el device
// se pide una sola vez y se comparte, porque «Grabar y comparar» tiene dos gráficas.
//
// Uso:
//   const gpu = await initGPU(canvas);
//   if (!gpu) { ... dibujar con Canvas 2D ... }
//
// Para probar la alternativa sin WebGPU, añade ?nogpu a la dirección.

let devicePromise = null;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Pide la GPU (adapter) y la conexión con ella (device). Reintenta, porque puede fallar de forma puntual. */
async function requestDevice(attempts = 3) {
  for (let i = 0; i < attempts; i++) {
    if (i > 0) await sleep(250 * i);
    try {
      const adapter = await navigator.gpu.requestAdapter();
      if (!adapter) continue;
      const device = await adapter.requestDevice();
      device.addEventListener('uncapturederror', (e) => console.error('[WebGPU]', e.error.message));
      device.lost.then((info) => {
        console.warn('[WebGPU] Se ha perdido la GPU:', info.message);
        devicePromise = null; // la próxima gráfica pedirá un device nuevo
      });
      return device;
    } catch (err) {
      console.warn('[WebGPU] Intento fallido:', err.message);
    }
  }
  return null;
}

/** Prepara el canvas para WebGPU. Devuelve { device, ctx, format }, o null si no se puede usar. */
export async function initGPU(canvas) {
  if (new URLSearchParams(location.search).has('nogpu')) return null; // forzar Canvas 2D
  if (!navigator.gpu) return null; // navegador sin WebGPU, o página sin HTTPS

  devicePromise ??= requestDevice();
  const device = await devicePromise;
  if (!device) return null;

  const ctx = canvas.getContext('webgpu');
  if (!ctx) return null;
  const format = navigator.gpu.getPreferredCanvasFormat();
  ctx.configure({ device, format, alphaMode: 'premultiplied' });
  return { device, ctx, format };
}
