// Vinilo que gira y barras de ecualizador que siguen el volumen de la voz
import { useCurrentFrame } from "remotion";

export const Vinilo: React.FC<{ x: number; y: number; r: number; color: string }> = ({ x, y, r, color }) => {
  const f = useCurrentFrame();
  return (
    <svg style={{ position: "absolute", left: x - r, top: y - r }} width={r * 2} height={r * 2} viewBox={`${-r} ${-r} ${r * 2} ${r * 2}`}>
      <g transform={`rotate(${f * 2.2})`}>
        <circle r={r} fill="#111" />
        {[0.92, 0.82, 0.72, 0.62, 0.52].map((k) => <circle key={k} r={r * k} fill="none" stroke="#2a2a2a" strokeWidth={3} />)}
        <circle r={r * 0.3} fill={color} />
        <circle r={r * 0.04} fill="#111" />
        <path d={`M ${-r * 0.7} ${-r * 0.5} A ${r * 0.86} ${r * 0.86} 0 0 1 ${r * 0.1} ${-r * 0.86}`} stroke="#ffffff22" strokeWidth={r * 0.08} fill="none" />
      </g>
    </svg>
  );
};

export const Ecualizador: React.FC<{ y: number; boca?: number[]; color: string; barras?: number }> = ({ y, boca = [], color, barras = 24 }) => {
  const f = useCurrentFrame();
  const v = boca[Math.min(f, boca.length - 1)] ?? 0.3;
  return (
    <div style={{ position: "absolute", left: 140, right: 140, top: y, height: 140, display: "flex", alignItems: "flex-end", gap: 10 }}>
      {Array.from({ length: barras }, (_, i) => {
        const h = 14 + (0.25 + v * 0.75) * 120 * Math.abs(Math.sin(f / (5 + (i % 5)) + i * 1.3));
        return <div key={i} style={{ flex: 1, height: h, background: color, borderRadius: 8, opacity: 0.85, boxShadow: `0 0 18px ${color}` }} />;
      })}
    </div>
  );
};
