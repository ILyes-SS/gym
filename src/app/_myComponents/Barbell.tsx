// Heaviest plate sits nearest the collar, as it would on a real bar.
const stack = [
  { fill: "#cf1f2e", height: 280, width: 44 },
  { fill: "#1546a8", height: 280, width: 38 },
  { fill: "#f7c600", height: 246, width: 32 },
  { fill: "#1c8a4b", height: 204, width: 28 },
  { fill: "#f2f2ee", height: 156, width: 22 },
  { fill: "#33363a", height: 118, width: 18 },
  { fill: "#8d9196", height: 92, width: 16 },
];

/** A barbell with one plate per item. Items that are still false show as outlines. */
export default function Barbell({
  loaded,
  label,
  className,
}: {
  loaded: boolean[];
  label: string;
  className?: string;
}) {
  const plates = loaded.slice(0, stack.length);
  const side = (
    <>
      <rect x="300" y="136" width="230" height="28" rx="4" fill="url(#steel)" />
      <rect x="284" y="118" width="18" height="64" rx="4" fill="url(#steel)" />
      {plates.map((on, i) => {
        const { fill, height, width } = stack[i];
        const x = 306 + stack.slice(0, i).reduce((sum, p) => sum + p.width + 3, 0);
        const y = 150 - height / 2;
        return (
          <g key={i} className="plate-slot" style={{ animationDelay: `${200 + i * 130}ms` }}>
            <rect
              x={x + 1.5}
              y={y + 1.5}
              width={width - 3}
              height={height - 3}
              rx="7"
              fill="none"
              stroke="currentColor"
              strokeOpacity=".4"
              strokeWidth="2"
              strokeDasharray="6 6"
            />
            <g
              className="plate"
              style={{ transform: on ? "none" : "translateX(90px)", opacity: on ? 1 : 0 }}
            >
              <rect x={x} y={y} width={width} height={height} rx="8" fill={fill} />
              <rect x={x} y={y} width={width} height={height} rx="8" fill="url(#round)" />
              <rect x={x + width * 0.3} y={y + 5} width="2" height={height - 10} fill="#fff" opacity=".35" />
              <rect x={x + width * 0.72} y={y + 5} width="2" height={height - 10} fill="#000" opacity=".22" />
            </g>
          </g>
        );
      })}
    </>
  );

  return (
    <svg viewBox="-540 0 1080 300" role="img" aria-label={label} className={className}>
      <defs>
        <linearGradient id="steel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d5d9dc" />
          <stop offset=".3" stopColor="#fbfcfc" />
          <stop offset=".6" stopColor="#a4aaaf" />
          <stop offset="1" stopColor="#6c7278" />
        </linearGradient>
        <linearGradient id="round" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".28" />
          <stop offset=".35" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".3" />
        </linearGradient>
      </defs>
      <rect x="-290" y="143" width="580" height="14" fill="url(#steel)" />
      {side}
      <g transform="scale(-1 1)">{side}</g>
    </svg>
  );
}
