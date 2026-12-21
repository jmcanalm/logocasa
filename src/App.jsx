// Navegación de la app (responsable: persona 1)
// Sin react-router: un estado decide qué pantalla se ve.

import { useState } from 'react';
import Deberes from './pages/Deberes.jsx';
import Sonometro from './pages/Sonometro.jsx';
import Comparar from './pages/Comparar.jsx';
import Ritmo from './pages/Ritmo.jsx';
import Panel from './pages/Panel.jsx';

const TOOLS = { sonometro: Sonometro, comparar: Comparar, ritmo: Ritmo };

export default function App() {
  const [role, setRole] = useState(null); // null | 'paciente' | 'logopeda'
  const [exercise, setExercise] = useState(null); // ejercicio abierto

  if (!role) {
    return (
      <main className="screen center">
        <h1>LogoCasa</h1>
        <p className="muted">Deberes de logopedia en casa</p>
        <button className="btn primary" onClick={() => setRole('paciente')}>Soy paciente</button>
        <button className="btn" onClick={() => setRole('logopeda')}>Soy logopeda</button>
      </main>
    );
  }

  if (role === 'logopeda') return <Panel onExit={() => setRole(null)} />;

  if (exercise) {
    const Tool = TOOLS[exercise.tool];
    if (!Tool) {
      return (
        <main className="screen">
          <p>Herramienta «{exercise.tool}» todavía no disponible.</p>
          <button className="btn" onClick={() => setExercise(null)}>Volver</button>
        </main>
      );
    }
    return <Tool exercise={exercise} onBack={() => setExercise(null)} />;
  }

  return <Deberes onOpen={setExercise} onExit={() => setRole(null)} />;
}
