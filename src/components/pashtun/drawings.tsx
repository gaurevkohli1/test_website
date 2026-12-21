/**
 * Original engraved-style line drawings. They stand in for photography the
 * restaurant has not supplied; they depict utensils, never a specific dish.
 */

const LINEN = "#f5eddd";
const INK = "#201512";

function Hatch({ id, color, gap = 6, angle = 45, width = 0.8, opacity = 1 }: {
  id: string;
  color: string;
  gap?: number;
  angle?: number;
  width?: number;
  opacity?: number;
}) {
  return (
    <pattern id={id} width={gap} height={gap} patternUnits="userSpaceOnUse" patternTransform={`rotate(${angle})`}>
      <line x1="0" y1="0" x2="0" y2={gap} stroke={color} strokeWidth={width} strokeOpacity={opacity} />
    </pattern>
  );
}

function CopperGradient({ id }: { id: string }) {
  return (
    <linearGradient id={id} x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stopColor="#5e2a14" />
      <stop offset="0.38" stopColor="#a74a22" />
      <stop offset="0.6" stopColor="#e3925f" />
      <stop offset="0.72" stopColor="#b85a2c" />
      <stop offset="1" stopColor="#4a210f" />
    </linearGradient>
  );
}

/** A copper handi: rim, neck and belly, engraved over a burnished fill. */
function Handi({ cx, baseY, scale, idPrefix }: { cx: number; baseY: number; scale: number; idPrefix: string }) {
  const s = scale;
  const rimY = baseY - 210 * s;
  return (
    <g>
      <ellipse cx={cx} cy={baseY + 6 * s} rx={170 * s} ry={16 * s} fill="#000" opacity="0.45" />
      <path
        d={`M ${cx - 110 * s} ${rimY + 22 * s}
            C ${cx - 120 * s} ${rimY + 60 * s}, ${cx - 185 * s} ${rimY + 90 * s}, ${cx - 185 * s} ${rimY + 140 * s}
            C ${cx - 185 * s} ${baseY - 20 * s}, ${cx - 100 * s} ${baseY}, ${cx} ${baseY}
            C ${cx + 100 * s} ${baseY}, ${cx + 185 * s} ${baseY - 20 * s}, ${cx + 185 * s} ${rimY + 140 * s}
            C ${cx + 185 * s} ${rimY + 90 * s}, ${cx + 120 * s} ${rimY + 60 * s}, ${cx + 110 * s} ${rimY + 22 * s} Z`}
        fill={`url(#${idPrefix}-copper)`}
      />
      <path
        d={`M ${cx - 110 * s} ${rimY + 22 * s}
            C ${cx - 120 * s} ${rimY + 60 * s}, ${cx - 185 * s} ${rimY + 90 * s}, ${cx - 185 * s} ${rimY + 140 * s}
            C ${cx - 185 * s} ${baseY - 20 * s}, ${cx - 100 * s} ${baseY}, ${cx} ${baseY}
            C ${cx + 100 * s} ${baseY}, ${cx + 185 * s} ${baseY - 20 * s}, ${cx + 185 * s} ${rimY + 140 * s}
            C ${cx + 185 * s} ${rimY + 90 * s}, ${cx + 120 * s} ${rimY + 60 * s}, ${cx + 110 * s} ${rimY + 22 * s} Z`}
        fill={`url(#${idPrefix}-hatch)`}
        stroke={LINEN}
        strokeOpacity="0.55"
        strokeWidth={1.2}
      />
      {/* contour engraving across the belly */}
      {[0.25, 0.45, 0.65, 0.82].map((t) => (
        <path
          key={t}
          d={`M ${cx - 182 * s} ${rimY + (120 + t * 90) * s} Q ${cx} ${rimY + (150 + t * 110) * s} ${cx + 182 * s} ${rimY + (120 + t * 90) * s}`}
          fill="none"
          stroke={LINEN}
          strokeOpacity={0.22}
          strokeWidth={0.9}
        />
      ))}
      {/* highlight */}
      <path
        d={`M ${cx + 40 * s} ${rimY + 70 * s} C ${cx + 90 * s} ${rimY + 90 * s}, ${cx + 120 * s} ${rimY + 140 * s}, ${cx + 105 * s} ${baseY - 40 * s}`}
        fill="none"
        stroke="#ffd9b8"
        strokeOpacity="0.8"
        strokeWidth={3 * s}
        strokeLinecap="round"
      />
      <ellipse cx={cx} cy={rimY + 22 * s} rx={110 * s} ry={20 * s} fill="#2a130a" stroke="#f0b48a" strokeWidth={2} />
      <ellipse cx={cx} cy={rimY + 18 * s} rx={124 * s} ry={24 * s} fill="none" stroke="#f0b48a" strokeOpacity="0.9" strokeWidth={1.4} />
    </g>
  );
}

/** Long, low drawing of the kitchen pass. Brightest copper vessel sits right. */
export function KitchenPassArt({ className }: { className?: string }) {
  const p = "pass";
  return (
    <svg
      viewBox="0 0 1600 600"
      preserveAspectRatio="xMaxYMid slice"
      className={className}
      role="img"
      aria-label="Engraved drawing of a kitchen pass under heat lamps, with a copper handi at the right"
    >
      <defs>
        <Hatch id={`${p}-hatch`} color={LINEN} gap={5} angle={70} width={0.6} opacity={0.22} />
        <Hatch id={`${p}-counter`} color={LINEN} gap={7} angle={0} width={0.7} opacity={0.12} />
        <Hatch id={`${p}-wall`} color={LINEN} gap={9} angle={90} width={0.5} opacity={0.05} />
        <CopperGradient id={`${p}-copper`} />
        <linearGradient id={`${p}-lamp`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#e3925f" stopOpacity="0.16" />
          <stop offset="1" stopColor="#e3925f" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="1600" height="600" fill={INK} />
      <rect x="760" width="840" height="430" fill={`url(#${p}-wall)`} />
      {/* heat lamps, right half only so the left stays dark for text */}
      {[880, 1080, 1300, 1500].map((x) => (
        <g key={x}>
          <path d={`M ${x - 34} 150 L ${x + 34} 150 L ${x + 110} 432 L ${x - 110} 432 Z`} fill={`url(#${p}-lamp)`} />
          <line x1={x} y1={0} x2={x} y2={120} stroke={LINEN} strokeOpacity="0.35" strokeWidth={1} />
          <path d={`M ${x - 36} 150 L ${x - 14} 120 L ${x + 14} 120 L ${x + 36} 150 Z`} fill="#2c1e1a" stroke={LINEN} strokeOpacity="0.45" />
          <line x1={x - 36} y1={150} x2={x + 36} y2={150} stroke="#e3925f" strokeOpacity="0.6" strokeWidth={1.5} />
        </g>
      ))}
      {/* ticket rail */}
      <line x1="820" y1="205" x2="1600" y2="205" stroke={LINEN} strokeOpacity="0.3" />
      {[900, 960, 1150, 1210, 1390].map((x) => (
        <rect key={x} x={x} y={205} width={34} height={54} fill="none" stroke={LINEN} strokeOpacity="0.22" />
      ))}
      {/* the pass: counter slab */}
      <rect x="0" y="432" width="1600" height="168" fill="#1a110e" />
      <rect x="0" y="432" width="1600" height="168" fill={`url(#${p}-counter)`} />
      <line x1="0" y1="432" x2="1600" y2="432" stroke={LINEN} strokeOpacity="0.4" />
      <line x1="0" y1="446" x2="1600" y2="446" stroke={LINEN} strokeOpacity="0.12" />
      {/* plates and bowls waiting on the pass */}
      {[
        [930, 26],
        [1035, 20],
      ].map(([x, r]) => (
        <g key={x}>
          <ellipse cx={x} cy={426} rx={r * 2.6} ry={r * 0.5} fill="#2c1e1a" stroke={LINEN} strokeOpacity="0.45" />
          <ellipse cx={x} cy={422} rx={r * 1.6} ry={r * 0.28} fill="none" stroke={LINEN} strokeOpacity="0.25" />
        </g>
      ))}
      <path d="M 1110 432 L 1122 392 L 1188 392 L 1200 432 Z" fill="#2c1e1a" stroke={LINEN} strokeOpacity="0.4" />
      <ellipse cx="1155" cy="392" rx="33" ry="6" fill="none" stroke={LINEN} strokeOpacity="0.4" />
      <Handi cx={1395} baseY={432} scale={0.95} idPrefix={p} />
    </svg>
  );
}

export function SkewersArt({ className }: { className?: string }) {
  const p = "fire";
  return (
    <svg viewBox="0 0 800 620" className={className} aria-hidden="true">
      <defs>
        <Hatch id={`${p}-clay`} color={LINEN} gap={6} angle={20} width={0.7} opacity={0.2} />
        <Hatch id={`${p}-meat`} color={INK} gap={4} angle={-30} width={0.9} opacity={0.6} />
        <radialGradient id={`${p}-ember`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#f4a46f" />
          <stop offset="0.55" stopColor="#a74a22" />
          <stop offset="1" stopColor="#3a170a" />
        </radialGradient>
      </defs>
      {/* tandoor body */}
      <path d="M 170 620 L 210 330 Q 400 290 590 330 L 630 620 Z" fill="#2c1e1a" />
      <path d="M 170 620 L 210 330 Q 400 290 590 330 L 630 620 Z" fill={`url(#${p}-clay)`} stroke={LINEN} strokeOpacity="0.45" />
      {/* mouth with embers (no smoke, no steam) */}
      <ellipse cx="400" cy="330" rx="190" ry="44" fill={`url(#${p}-ember)`} />
      <ellipse cx="400" cy="330" rx="190" ry="44" fill="none" stroke={LINEN} strokeOpacity="0.6" strokeWidth={1.4} />
      {[...Array(9)].map((_, i) => (
        <circle key={i} cx={260 + i * 34} cy={330 + ((i * 37) % 19) - 9} r={2 + (i % 3)} fill="#ffd2a8" opacity="0.8" />
      ))}
      {/* skewers rising from the heat */}
      {[-14, -4, 6, 16].map((tilt, i) => {
        const x = 300 + i * 66;
        return (
          <g key={tilt} transform={`rotate(${tilt} ${x} 330)`}>
            <line x1={x} y1={40} x2={x} y2={340} stroke={LINEN} strokeOpacity="0.85" strokeWidth={2} />
            <circle cx={x} cy={36} r={5} fill="none" stroke={LINEN} strokeOpacity="0.85" strokeWidth={2} />
            <rect x={x - 13} y={110} width={26} height={160} rx={13} fill="#8a3c1c" />
            <rect x={x - 13} y={110} width={26} height={160} rx={13} fill={`url(#${p}-meat)`} stroke={LINEN} strokeOpacity="0.5" />
            {[140, 175, 210, 245].map((y) => (
              <path key={y} d={`M ${x - 13} ${y} q 13 6 26 0`} fill="none" stroke={INK} strokeOpacity="0.7" />
            ))}
          </g>
        );
      })}
    </svg>
  );
}

export function HandiArt({ className }: { className?: string }) {
  const p = "finish";
  return (
    <svg viewBox="0 0 800 620" className={className} aria-hidden="true">
      <defs>
        <Hatch id={`${p}-hatch`} color={LINEN} gap={5} angle={70} width={0.6} opacity={0.22} />
        <Hatch id={`${p}-counter`} color={LINEN} gap={7} angle={0} width={0.7} opacity={0.12} />
        <CopperGradient id={`${p}-copper`} />
      </defs>
      <rect x="0" y="500" width="800" height="120" fill="#1a110e" />
      <rect x="0" y="500" width="800" height="120" fill={`url(#${p}-counter)`} />
      <line x1="0" y1="500" x2="800" y2="500" stroke={LINEN} strokeOpacity="0.4" />
      <Handi cx={400} baseY={500} scale={1.55} idPrefix={p} />
      {/* ladle resting against the rim */}
      <path d="M 520 150 L 660 40" stroke={LINEN} strokeOpacity="0.8" strokeWidth={4} strokeLinecap="round" />
      <ellipse cx="672" cy="32" rx="22" ry="12" transform="rotate(-38 672 32)" fill="none" stroke={LINEN} strokeOpacity="0.8" strokeWidth={2} />
    </svg>
  );
}

export function TableArt({ className }: { className?: string }) {
  const p = "table";
  return (
    <svg viewBox="0 0 800 620" className={className} aria-hidden="true">
      <defs>
        <Hatch id={`${p}-weave`} color={INK} gap={8} angle={0} width={0.5} opacity={0.08} />
        <Hatch id={`${p}-plate`} color={INK} gap={5} angle={35} width={0.6} opacity={0.25} />
        <Hatch id={`${p}-rice`} color={INK} gap={3.5} angle={-55} width={0.6} opacity={0.35} />
      </defs>
      <rect width="800" height="620" fill={`url(#${p}-weave)`} />
      {/* folded linen edge */}
      <path d="M 0 520 L 800 470" stroke={INK} strokeOpacity="0.35" />
      <path d="M 0 534 L 800 484" stroke={INK} strokeOpacity="0.15" />
      {/* plate */}
      <ellipse cx="400" cy="330" rx="290" ry="150" fill="none" stroke={INK} strokeOpacity="0.75" strokeWidth={1.4} />
      <ellipse cx="400" cy="330" rx="290" ry="150" fill={`url(#${p}-plate)`} />
      <ellipse cx="400" cy="325" rx="210" ry="104" fill="#f5eddd" stroke={INK} strokeOpacity="0.5" />
      {/* mound, drawn as engraved contour only */}
      <path d="M 250 335 Q 300 200 400 195 Q 500 200 550 335 Q 400 370 250 335 Z" fill={`url(#${p}-rice)`} stroke={INK} strokeOpacity="0.7" />
      {[230, 260, 290].map((y) => (
        <path key={y} d={`M ${300 - (y - 230) * 0.4} ${y + 20} Q 400 ${y - 10} ${500 + (y - 230) * 0.4} ${y + 20}`} fill="none" stroke={INK} strokeOpacity="0.35" />
      ))}
      {/* serving spoon */}
      <path d="M 620 470 L 760 560" stroke="#a74a22" strokeWidth={6} strokeLinecap="round" />
      <ellipse cx="596" cy="452" rx="36" ry="20" transform="rotate(33 596 452)" fill="none" stroke="#a74a22" strokeWidth={3} />
    </svg>
  );
}

export function PinMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 32" className={className} aria-hidden="true">
      <path d="M12 1C6 1 1.5 5.4 1.5 11.2 1.5 19 12 31 12 31s10.5-12 10.5-19.8C22.5 5.4 18 1 12 1z" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="12" cy="11" r="3.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}
