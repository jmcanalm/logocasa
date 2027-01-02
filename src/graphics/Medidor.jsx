// Medidor semicircular del sonómetro (responsable: persona 3)
//
// Uso: <Medidor db={-21} minDb={-30} maxDb={-15} />
// Escala de -60 dBFS (izquierda) a 0 dBFS (derecha), con la zona objetivo en verde.
// Es SVG: solo hay que girar una aguja, así que no hace falta la GPU.

const LOW = -60; // dBFS en el extremo izquierdo. El derecho es 0 dBFS
const ARC = 'M 20 100 A 80 80 0 0 1 180 100'; // semicírculo de radio 80 con centro en (100, 100)

// Posición en la escala: de 0 (izquierda) a 60 (derecha). El silencio (-Infinity) queda en 0
const toScale = (db) => Math.min(0, Math.max(LOW, db)) - LOW;

// Trozo del arco entre dos niveles. Con pathLength, el arco mide 60: una unidad por dB
function Zone({ from, to, color }) {
  const start = toScale(from);
  const length = toScale(to) - start;
  return (
    <path d={ARC} pathLength={-LOW} fill="none" stroke={color} strokeWidth="16"
      strokeDasharray={`${length} ${-LOW * 2}`} strokeDashoffset={-start} />
  );
}

export default function Medidor({ db, minDb, maxDb }) {
  const angle = (toScale(db) / -LOW) * 180 - 90; // -90° izquierda, 0° arriba, 90° derecha

  return (
    <div style={{ width: '100%', maxWidth: 280 }}>
      <svg viewBox="0 0 200 110" style={{ width: '100%', display: 'block' }} role="img"
        aria-label={`Medidor de volumen. Objetivo: entre ${minDb} y ${maxDb} dBFS`}>
        <Zone from={LOW} to={minDb} color="#DDE6F0" />
        <Zone from={minDb} to={maxDb} color="#8FD39A" />
        <Zone from={maxDb} to={0} color="#F5B5AE" />
        <line x1="100" y1="100" x2="100" y2="28" stroke="#1D2B4F" strokeWidth="3" strokeLinecap="round"
          style={{ transform: `rotate(${angle}deg)`, transformOrigin: '100px 100px', transition: 'transform 0.08s linear' }} />
        <circle cx="100" cy="100" r="6" fill="#1D2B4F" />
      </svg>
      <div className="row between small muted">
        <span>Muy bajo</span><span>Objetivo</span><span>Forzando</span>
      </div>
    </div>
  );
}
