# LogoCasa · deberes de logopedia en casa

Proyecto final de **Entornos para Desarrollo de Aplicaciones Multimedia Multiplataforma** (MUTAV, UPV).

Una PWA para que los pacientes de logopedia practiquen en casa entre sesiones y el logopeda pueda ver si hacen los ejercicios y cómo los hacen. El logopeda asigna ejercicios desde su panel y el paciente los hace con herramientas multimedia.

**Entrega: 11 de enero de 2027** (nuestro objetivo es el 10).

## Arrancar el proyecto

```bash
npm install
npm run dev
```

Abre la dirección que aparece (por ejemplo `http://localhost:5173`).

**Probar paciente y logopeda a la vez:** abre la app en **dos pestañas** del mismo navegador. En una elige «Soy logopeda» y en la otra «Soy paciente». Si asignas un ejercicio desde el panel, aparece en los deberes del paciente. Al hacer el sonómetro, el resultado y el nivel en directo llegan al panel. De momento solo funciona entre pestañas; la persona 4 lo cambiará a PeerJS para conectar dos dispositivos.

**Probar la PWA (instalación y modo sin conexión):** `npm run build` y luego `npm run preview`. El Service Worker solo se registra en esta versión.

> El micrófono solo funciona en `localhost` o en HTTPS. Para probar en el móvil hará falta HTTPS (por ejemplo, desplegando en Netlify o Vercel).

## Alcance

| Prioridad | Qué |
|---|---|
| Imprescindible | Deberes, Sonómetro, Grabar y comparar, Panel del logopeda con videollamada |
| Si da tiempo | Ritmo (metrónomo y eco retardado) |
| Trabajo futuro | Espejo (cámara con guía para praxias) |

Sin servidor ni usuarios: el logopeda y el paciente se conectan directamente (PeerJS) y el progreso se guarda en el navegador.

## Reparto

| Persona | Parte | Carpetas |
|---|---|---|
| 1 · App + integración | React, navegación, PWA, pantalla de deberes, guardado | `src/App.jsx`, `src/pages/Deberes.jsx`, `src/store.js`, `public/` |
| 2 · Audio | Micrófono, nivel en dBFS, grabación, espectro, (metrónomo y eco) | `src/audio/` |
| 3 · Gráficos | Espectrogramas en WebGPU con alternativa Canvas 2D, medidor | `src/graphics/` |
| 4 · Comunicación | PeerJS: datos y videollamada, panel del logopeda | `src/comms/`, `src/pages/Panel.jsx` |

Cada parte ya funciona con **datos de prueba**, así que nadie tiene que esperar a nadie. Busca `TODO (persona N)` en el código para ver lo que te toca.

## Contratos (no cambiar sin avisar al grupo)

Están en `src/contracts.js`:

- **Ejercicio** (logopeda → paciente): `{ id, tool, title, params }`
- **Resultado** (paciente → logopeda): `{ type: 'result', exerciseId, done, best }`
- **Mensajes del canal de datos:** `assign`, `result`, `live`
- **Frame de audio** (audio → gráficos): `{ db, spectrum, sampleRate }`, unas 60 veces por segundo con `onAudio()`

## Cómo trabajamos con Git

1. Nunca se sube directamente a `main`.
2. Una rama por tarea: `feat/audio-grabacion`, `feat/webgpu-espectrograma`...
3. Commits pequeños con tu propia cuenta (las aportaciones cuentan para la nota).
4. Pull request revisada por otra persona del grupo. En la descripción pon `Closes #N` para cerrar la Issue.
5. Antes de empezar cada día: `git pull origin main`.

## Calendario

| Fecha | Hito |
|---|---|
| 23 dic | Reunión inicial: reparto y contratos |
| 24 dic – 1 ene | Cada uno hace su parte por separado |
| **2 ene** | **Hito 1:** cada pieza funciona sola |
| 2 – 5 ene | Integración |
| **5 ene** | **Hito 2:** demo completa (asignar → hacer → resultado en el panel) |
| 7 – 9 ene | Pulir, probar en móviles, grabar vídeo, documento |
| **10 ene** | **Entrega** |
