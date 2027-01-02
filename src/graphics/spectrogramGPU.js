// Espectrograma con WebGPU (responsable: persona 3)
//
// Dos pasos, los dos en la GPU:
//  1. Compute shader: calcula la energía de cada celda (un instante y una frecuencia).
//     Son 240 x 96 = 23.040 celdas independientes, así que se calculan en paralelo.
//  2. Render: pinta cada celda con su color.

import { RATE, COLS, ROWS, MAX_HZ, WINDOW, MIN_DB, MAX_DB, COLORS } from './samples.js';

const CONSTANTS = /* wgsl */ `
const RATE = ${RATE}.0;
const COLS = ${COLS}u;
const ROWS = ${ROWS}u;
const MAX_HZ = ${MAX_HZ}.0;
const WINDOW = ${WINDOW}u;
const MIN_DB = f32(${MIN_DB});
const MAX_DB = f32(${MAX_DB});
const TAU = 6.2831853;
`;

const COMPUTE = CONSTANTS + /* wgsl */ `
@group(0) @binding(0) var<storage, read> samples: array<f32>;
@group(0) @binding(1) var<storage, read_write> cells: array<f32>;

@compute @workgroup_size(8, 8)
fn main(@builtin(global_invocation_id) id: vec3u) {
  let col = id.x;
  let row = id.y;
  if (col >= COLS || row >= ROWS) { return; }

  let total = arrayLength(&samples);
  let hop = f32(max(total, WINDOW) - WINDOW) / f32(COLS - 1u); // muestras entre columnas
  let start = u32(f32(col) * hop);
  let hz = (f32(ROWS - row) - 0.5) / f32(ROWS) * MAX_HZ;       // la fila 0 es la de arriba: agudos

  // DFT de una frecuencia: cuánto se parece el sonido a una onda de esa frecuencia
  var sum = vec2f(0.0);
  for (var n = 0u; n < WINDOW; n++) {
    if (start + n >= total) { break; }
    let hann = 0.5 - 0.5 * cos(TAU * f32(n) / f32(WINDOW));    // suaviza los bordes
    let angle = TAU * hz * f32(n) / RATE;
    sum += samples[start + n] * hann * vec2f(cos(angle), sin(angle));
  }

  let db = 20.0 * log2(4.0 * length(sum) / f32(WINDOW) + 1e-9) / log2(10.0);
  cells[row * COLS + col] = clamp((db - MIN_DB) / (MAX_DB - MIN_DB), 0.0, 1.0);
}
`;

const RENDER = CONSTANTS + /* wgsl */ `
@group(0) @binding(0) var<storage, read> cells: array<f32>;

@vertex
fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f {
  // Un triángulo grande que tapa todo el canvas
  var p = array<vec2f, 3>(vec2f(-1, -1), vec2f(3, -1), vec2f(-1, 3));
  return vec4f(p[i], 0, 1);
}

@fragment
fn fs(@builtin(position) pos: vec4f) -> @location(0) vec4f {
  var colors = array<vec3f, ${COLORS.length}>(${COLORS.map((c) => `vec3f(${c.join(', ')})`).join(', ')});
  let v = cells[u32(pos.y) * COLS + u32(pos.x)];
  // Mezcla los dos colores más cercanos a v (0..1)
  let x = v * ${COLORS.length - 1}.0;
  let i = min(${COLORS.length - 2}u, u32(x));
  return vec4f(mix(colors[i], colors[i + 1u], x - f32(i)), 1.0);
}
`;

export function drawGPUSpectrogram({ device, ctx, format }, samples) {
  // Buffers: el sonido (entrada) y las celdas (resultado)
  const samplesBuffer = device.createBuffer({ size: samples.byteLength, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST });
  const cellsBuffer = device.createBuffer({ size: COLS * ROWS * 4, usage: GPUBufferUsage.STORAGE });
  device.queue.writeBuffer(samplesBuffer, 0, samples);

  const computeModule = device.createShaderModule({ code: COMPUTE });
  const computePipeline = device.createComputePipeline({ layout: 'auto', compute: { module: computeModule, entryPoint: 'main' } });
  const renderModule = device.createShaderModule({ code: RENDER });
  const renderPipeline = device.createRenderPipeline({
    layout: 'auto',
    vertex: { module: renderModule, entryPoint: 'vs' },
    fragment: { module: renderModule, entryPoint: 'fs', targets: [{ format }] },
  });

  const encoder = device.createCommandEncoder();

  // Paso 1: calcular. Cada grupo hace 8 x 8 celdas
  const compute = encoder.beginComputePass();
  compute.setPipeline(computePipeline);
  compute.setBindGroup(0, device.createBindGroup({
    layout: computePipeline.getBindGroupLayout(0),
    entries: [
      { binding: 0, resource: { buffer: samplesBuffer } },
      { binding: 1, resource: { buffer: cellsBuffer } },
    ],
  }));
  compute.dispatchWorkgroups(Math.ceil(COLS / 8), Math.ceil(ROWS / 8));
  compute.end();

  // Paso 2: pintar. Las celdas no pasan por la CPU
  const render = encoder.beginRenderPass({
    colorAttachments: [{ view: ctx.getCurrentTexture().createView(), loadOp: 'clear', storeOp: 'store' }],
  });
  render.setPipeline(renderPipeline);
  render.setBindGroup(0, device.createBindGroup({
    layout: renderPipeline.getBindGroupLayout(0),
    entries: [{ binding: 0, resource: { buffer: cellsBuffer } }],
  }));
  render.draw(3);
  render.end();

  device.queue.submit([encoder.finish()]);
  samplesBuffer.destroy(); // la GPU lo libera cuando termina
  cellsBuffer.destroy();
}
