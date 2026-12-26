# LogoCasa · deberes de logopedia en casa

Proyecto final de **Entornos para Desarrollo de Aplicaciones Multimedia Multiplataforma** (MUTAV, UPV).

Una PWA para que los pacientes de logopedia practiquen en casa entre sesiones y el logopeda pueda ver si hacen los ejercicios y cómo los hacen. El logopeda asigna ejercicios desde su panel y el paciente los hace con herramientas multimedia.

🔗 **App publicada:** https://logocasa-xxxx.vercel.app

Se actualiza sola cada vez que se une una PR a `main`. Cada PR tiene además su propio enlace de prueba, que Vercel añade como comentario en la PR.

**Entrega: 11 de enero de 2027** (nuestro objetivo es el 10).

## Equipo

| Persona | Parte | Carpetas |
|---|---|---|
| **Juan Marcos** · 1 | App, PWA, despliegue e integración | `src/App.jsx`, `src/pages/Deberes.jsx`, `src/store.js`, `src/components/`, `public/` |
| **Hortense** · 2 | Audio: micrófono, nivel en dBFS, grabación, espectro, (metrónomo y eco) | `src/audio/` |
| **Mario** · 3 | Gráficos: espectrogramas en WebGPU con alternativa Canvas 2D, medidor | `src/graphics/` |
| **Miriam** · 4 | Comunicación: PeerJS (datos y videollamada), panel del logopeda | `src/comms/`, `src/pages/Panel.jsx` |

Cada parte funciona con **datos de prueba**, así que nadie tiene que esperar a nadie. Busca `TODO (persona N)` en el código para ver lo que te toca.

## Arrancar el proyecto en local

```bash
npm install
npm run dev
```

Abre la dirección que aparece (por ejemplo `http://localhost:5173`).

**Probar paciente y logopeda a la vez:** abre la app en **dos pestañas** del mismo navegador. En una elige «Soy logopeda» y en la otra «Soy paciente». Si asignas un ejercicio desde el panel, aparece en los deberes del paciente. Al hacer el sonómetro, el resultado y el nivel en directo llegan al panel. De momento solo funciona entre pestañas; con PeerJS funcionará entre dos dispositivos.

**Probar la PWA (instalación y modo sin conexión):** en el enlace publicado, o en local con `npm run build` y `npm run preview`. El Service Worker solo se registra en la versión compilada.

> El micrófono solo funciona en `localhost` o en HTTPS. Para probar en el móvil, usad el enlace publicado.

## Alcance

| Prioridad | Qué |
|---|---|
| Imprescindible | Deberes, Sonómetro, Grabar y comparar, Panel del logopeda con videollamada |
| Si da tiempo | Ritmo (metrónomo y eco retardado) |
| Trabajo futuro | Espejo (cámara con guía para praxias) |

Sin servidor ni usuarios: el logopeda y el paciente se conectan directamente (PeerJS) y el progreso se guarda en el navegador.

## Contratos (no cambiar sin avisar al grupo)

Están en `src/contracts.js`:

- **Ejercicio** (logopeda → paciente): `{ id, tool, title, params }`
- **Resultado** (paciente → logopeda): `{ type: 'result', exerciseId, done, best }`
- **Mensajes del canal de datos:** `assign`, `result`, `live`
- **Frame de audio** (audio → gráficos): `{ db, spectrum, sampleRate }`, unas 60 veces por segundo con `onAudio()`

## Cómo trabajamos con Git

Resumen (los pasos completos están en [`docs/guia-git.md`](docs/guia-git.md)):

1. Nunca se trabaja en `main`: una rama por tarea (`feat/...`, `fix/...`, `docs/...`).
2. Commits pequeños con tu propia cuenta: las aportaciones cuentan para la nota.
3. Al terminar: PR con **`Closes #N`** en la descripción y **merge uno mismo**. No hace falta revisión.
4. No elegir el proyecto en la barra lateral de la PR (sale duplicada en el tablero).
5. Unir a menudo y avisar en el grupo para que todos hagan `git pull`.
6. No tocar `src/contracts.js` ni archivos de otra persona sin avisar.

Tareas y estado: pestaña **Projects → LogoCasa**.

## Calendario

| Fecha | Hito |
|---|---|
| 23 dic | ✅ Reunión inicial: reparto y contratos |
| 24 dic – 1 ene | Cada uno hace su parte por separado |
| **2 ene** | **Hito 1:** cada pieza funciona sola |
| 2 – 5 ene | Integración |
| **5 ene** | **Hito 2:** demo completa (asignar → hacer → resultado en el panel) |
| 7 – 9 ene | Pulir, probar en móviles, grabar vídeo, documento |
| **10 ene** | **Entrega** |
