// Icono y colores de cada herramienta (responsable: persona 1)
// Se usa en la pantalla de deberes y se puede reutilizar en el panel del logopeda.

export const TOOL_STYLE = {
  sonometro: { bg: '#FDEBDD', fg: '#A04A00', path: 'M11 5L6 9H2v6h4l5 4V5zM15.5 8.5a5 5 0 010 7M19 5a10 10 0 010 14' },
  comparar: { bg: '#E3EEFB', fg: '#1D5FA8', path: 'M12 2a3 3 0 00-3 3v7a3 3 0 006 0V5a3 3 0 00-3-3zM19 10v2a7 7 0 01-14 0v-2M12 19v3' },
  ritmo: { bg: '#F3E8FB', fg: '#7440A8', path: 'M9 18V5l12-2v13M9 9l12-2M6 21a3 3 0 100-6 3 3 0 000 6zM18 19a3 3 0 100-6 3 3 0 000 6z' },
  espejo: { bg: '#E4F6E6', fg: '#2F6B3A', path: 'M12 3a7 9 0 100 18 7 9 0 000-18zM9 14c1.5 1.5 4.5 1.5 6 0' },
};

export default function ToolIcon({ tool, size = 52 }) {
  const s = TOOL_STYLE[tool] ?? TOOL_STYLE.sonometro;
  return (
    <div className="tool-icon" style={{ width: size, height: size, background: s.bg }}>
      <svg width={size * 0.54} height={size * 0.54} viewBox="0 0 24 24" fill="none" stroke={s.fg}
        strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={s.path} />
      </svg>
    </div>
  );
}
