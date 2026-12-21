// Pantalla · Ritmo (responsable: persona 2) · OPCIONAL si da tiempo
// Ideas de T1: scheduler con look-ahead para el metrónomo (no setInterval).
// Eco retardado: micro -> DelayNode (50–150 ms) -> destination, con auriculares.

export default function Ritmo({ exercise, onBack }) {
  const { bpm } = exercise.params;
  return (
    <main className="screen">
      <header className="row between">
        <button className="btn small" onClick={onBack}>← Volver</button>
      </header>
      <h1>{exercise.title}</h1>
      <section className="card center">
        <strong className="big">{bpm} ppm</strong>
        <p className="muted">TODO (persona 2): metrónomo, texto por sílabas y eco retardado</p>
      </section>
    </main>
  );
}
