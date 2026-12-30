// Barras del espectro con WebGPU (responsable: persona 3)
//
// La CPU solo envía la altura de cada barra. La GPU calcula las esquinas de todos
// los rectángulos (vertex shader) y los pinta (fragment shader).

const SHADER = /* wgsl */ `
struct Params {
  color: vec4f,
  count: f32,  // número de barras
  gap: f32,    // hueco a cada lado, como fracción del ancho de una barra
}
@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var<storage, read> bars: array<f32>;

@vertex
fn vs(@builtin(vertex_index) v: u32, @builtin(instance_index) i: u32) -> @builtin(position) vec4f {
  // Un rectángulo son 2 triángulos: 6 vértices
  var corners = array<vec2f, 6>(
    vec2f(0, 0), vec2f(1, 0), vec2f(0, 1),
    vec2f(0, 1), vec2f(1, 0), vec2f(1, 1),
  );
  let c = corners[v];
  let x = (f32(i) + mix(params.gap, 1.0 - params.gap, c.x)) / params.count; // 0..1
  let y = c.y * bars[i];                                                    // 0..1
  return vec4f(x * 2.0 - 1.0, y * 2.0 - 1.0, 0.0, 1.0);                     // -1..1 (clip space)
}

@fragment
fn fs() -> @location(0) vec4f {
  return params.color;
}
`;

// '#3A8FD8' -> [r, g, b, 1], con valores entre 0 y 1
function hexToRgba(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255, 1];
}

/** Devuelve draw(bars), que dibuja una barra por cada valor entre 0 y 1. */
export function createGPUBars({ device, ctx, format }, canvas, color, count) {
  const module = device.createShaderModule({ code: SHADER });
  const pipeline = device.createRenderPipeline({
    layout: 'auto',
    vertex: { module, entryPoint: 'vs' },
    fragment: { module, entryPoint: 'fs', targets: [{ format }] },
  });

  // 8 floats: color (4), count, gap y 2 de relleno (WGSL alinea a 16 bytes)
  const paramsBuffer = device.createBuffer({ size: 32, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
  const barsBuffer = device.createBuffer({ size: count * 4, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST });
  const bindGroup = device.createBindGroup({
    layout: pipeline.getBindGroupLayout(0),
    entries: [
      { binding: 0, resource: { buffer: paramsBuffer } },
      { binding: 1, resource: { buffer: barsBuffer } },
    ],
  });

  return function draw(bars) {
    const gap = count / canvas.width; // 1 píxel a cada lado
    device.queue.writeBuffer(paramsBuffer, 0, new Float32Array([...hexToRgba(color), count, gap, 0, 0]));
    device.queue.writeBuffer(barsBuffer, 0, bars);

    const encoder = device.createCommandEncoder();
    const pass = encoder.beginRenderPass({
      colorAttachments: [{
        view: ctx.getCurrentTexture().createView(),
        loadOp: 'clear', // empieza cada frame con el canvas transparente
        clearValue: { r: 0, g: 0, b: 0, a: 0 },
        storeOp: 'store',
      }],
    });
    pass.setPipeline(pipeline);
    pass.setBindGroup(0, bindGroup);
    pass.draw(6, count); // 6 vértices por barra, repetidos «count» veces
    pass.end();
    device.queue.submit([encoder.finish()]);
  };
}
