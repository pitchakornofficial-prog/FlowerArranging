import type { FlowerSpeciesId } from '../types/bouquet';
import { FLOWER_MAP, type FlowerColorVariant } from './catalog';

export interface BotanicalSvgProps {
  species: FlowerSpeciesId;
  colorVariant?: string;
  stemBend?: number;
  showStem?: boolean;
  exportSafe?: boolean;
}

export interface BotanicalThumbSvgProps {
  species: FlowerSpeciesId;
  colorVariant?: string;
}

function resolveVariant(
  species: FlowerSpeciesId,
  colorVariant?: string
): FlowerColorVariant {
  const spec = FLOWER_MAP[species] ?? FLOWER_MAP.rose;
  if (!colorVariant) return spec.variants[0];
  return (
    spec.variants.find((variant) => variant.id === colorVariant) ??
    spec.variants[0]
  );
}

function PaperStem({
  species,
  stemBend,
  stemColor,
  useFilters,
}: {
  species: FlowerSpeciesId;
  stemBend: number;
  stemColor: string;
  useFilters: boolean;
}) {
  const clampedBend = Math.max(-25, Math.min(25, stemBend));
  const cx = clampedBend * 1.35;
  const stemPath = `M 0,10 Q ${cx},105 0,200`;
  const creasePath = `M 0.9,12 Q ${cx + 0.9},105 0.6,198`;

  return (
    <g filter={useFilters ? 'url(#shadow-stem)' : undefined}>
      {/* Main 250gsm cut stem */}
      <path
        d={stemPath}
        fill="none"
        stroke={stemColor}
        strokeWidth={species === 'babys_breath' ? 4.2 : 5.6}
        strokeLinecap="round"
      />
      {/* Fold crease highlight */}
      <path
        d={creasePath}
        fill="none"
        stroke="#B3C8AC"
        strokeWidth={1.3}
        strokeLinecap="round"
        strokeOpacity={0.55}
      />

      {/* Species-specific stem leaves */}
      {species === 'tulip' && (
        <g transform={`translate(${cx * 0.48}, 118)`}>
          <path
            d="M 0,12 C -14,-8 -18,-44 -6,-72 C -1,-46 4,-16 0,12 Z"
            fill="#6E8E6E"
            stroke="#FFFDF9"
            strokeWidth={0.8}
            strokeOpacity={0.35}
          />
          <path
            d="M -2,8 C -8,-18 -10,-42 -6,-66"
            fill="none"
            stroke="#9EB89B"
            strokeWidth={1}
            strokeOpacity={0.6}
          />
        </g>
      )}

      {species === 'rose' && (
        <g transform={`translate(${cx * 0.45}, 92)`}>
          <path
            d="M 0,0 C 12,-6 24,-16 28,-28 C 14,-28 4,-16 0,0 Z"
            fill="#6E8D6D"
            stroke="#FFFDF9"
            strokeWidth={0.8}
            strokeOpacity={0.35}
          />
          <path
            d="M 2,-2 L 22,-22"
            fill="none"
            stroke="#9CB899"
            strokeWidth={0.9}
            strokeOpacity={0.6}
          />
        </g>
      )}

      {species === 'sunflower' && (
        <g transform={`translate(${cx * 0.45}, 102)`}>
          <path
            d="M 0,0 C -14,-8 -26,-18 -29,-31 C -15,-30 -4,-16 0,0 Z"
            fill="#6C8B69"
            stroke="#FFFDF9"
            strokeWidth={0.8}
            strokeOpacity={0.35}
          />
        </g>
      )}

      {species === 'eucalyptus' && (
        <g transform={`translate(${cx * 0.25}, 56)`}>
          <ellipse
            cx={-10}
            cy={-8}
            rx={8.5}
            ry={7}
            transform="rotate(-24 -10 -8)"
            fill={stemColor}
            stroke="#FFFDF9"
            strokeWidth={0.75}
            strokeOpacity={0.35}
          />
          <ellipse
            cx={11}
            cy={12}
            rx={8}
            ry={6.6}
            transform="rotate(22 11 12)"
            fill={stemColor}
            stroke="#FFFDF9"
            strokeWidth={0.75}
            strokeOpacity={0.35}
          />
        </g>
      )}
    </g>
  );
}

function RoseHead({ v }: { v: FlowerColorVariant }) {
  const outerAngles = [0, 72, 144, 216, 288];
  const midAngles = [36, 108, 180, 252, 324];
  const innerAngles = [18, 138, 258];
  const petalPath =
    'M 0,0 C -22,-6 -28,-32 -12,-39 C -4,-42 0,-36 0,-36 C 0,-36 4,-42 12,-39 C 28,-32 22,-6 0,0 Z';

  return (
    <g>
      {outerAngles.map((deg) => (
        <path
          key={`out-${deg}`}
          d={petalPath}
          transform={`rotate(${deg})`}
          fill={v.secondary}
          stroke="#FFFDF9"
          strokeWidth={0.9}
          strokeOpacity={0.35}
        />
      ))}
      {midAngles.map((deg) => (
        <g key={`mid-${deg}`} transform={`rotate(${deg}) scale(0.8)`}>
          <path
            d={petalPath}
            fill={v.primary}
            stroke="#FFFDF9"
            strokeWidth={1.1}
            strokeOpacity={0.45}
          />
          <path
            d="M -10,-16 C -4,-10 4,-10 10,-16"
            fill="none"
            stroke={v.secondary}
            strokeWidth={1.3}
            strokeOpacity={0.35}
          />
        </g>
      ))}
      {innerAngles.map((deg) => (
        <path
          key={`in-${deg}`}
          d="M 0,4 C -15,-2 -18,-21 -6,-26 C 2,-29 14,-21 13,-8 C 12,1 4,4 0,4 Z"
          transform={`rotate(${deg}) scale(0.76)`}
          fill={v.primary}
          stroke={v.accent}
          strokeWidth={1.2}
        />
      ))}
      <circle cx={0} cy={0} r={10.5} fill={v.secondary} />
      <path
        d="M -6.5,2 C -7.5,-6 4.5,-9 7,-1.5 C 9,5 -1,8.5 -5,3.5 C -7,0.5 -2,-4 2.5,-2.5"
        fill="none"
        stroke={v.accent}
        strokeWidth={2.2}
        strokeLinecap="round"
      />
    </g>
  );
}

function TulipHead({ v }: { v: FlowerColorVariant }) {
  return (
    <g>
      {/* Calyx cup */}
      <path
        d="M -7,14 Q 0,21 7,14 L 4,22 L -4,22 Z"
        fill="#6D8C6D"
      />
      {/* Back center teardrop */}
      <path
        d="M 0,16 C -16,5 -16,-24 0,-38 C 16,-24 16,5 0,16 Z"
        fill={v.secondary}
        stroke="#FFFDF9"
        strokeWidth={0.9}
        strokeOpacity={0.35}
      />
      {/* Left cupped petal */}
      <path
        d="M -2,17 C -24,13 -29,-16 -12,-33 C -2,-21 4,-1 -2,17 Z"
        fill={v.primary}
        stroke="#FFFDF9"
        strokeWidth={1.0}
        strokeOpacity={0.48}
      />
      {/* Right cupped petal */}
      <path
        d="M 2,17 C 24,13 29,-16 12,-33 C 2,-21 -4,-1 2,17 Z"
        fill={v.primary}
        stroke="#FFFDF9"
        strokeWidth={1.0}
        strokeOpacity={0.48}
      />
      {/* Front layered fold highlight */}
      <path
        d="M -10,14 C -8,-1 -3,-13 0,-18 C 3,-13 8,-1 10,14 Q 0,19 -10,14 Z"
        fill={v.accent}
        fillOpacity={0.76}
        stroke="#FFFDF9"
        strokeWidth={0.8}
        strokeOpacity={0.45}
      />
    </g>
  );
}

function SunflowerHead({ v }: { v: FlowerColorVariant }) {
  const rays = Array.from({ length: 14 }, (_, i) => i * (360 / 14));
  const seedRingOuter = Array.from({ length: 12 }, (_, i) => (i * Math.PI * 2) / 12);
  const seedRingInner = Array.from({ length: 6 }, (_, i) => (i * Math.PI * 2) / 6);

  return (
    <g>
      {rays.map((deg) => (
        <path
          key={`back-${deg}`}
          d="M 0,-12 C -5.5,-24 -4.5,-38 0,-44 C 4.5,-38 5.5,-24 0,-12 Z"
          transform={`rotate(${deg})`}
          fill={v.secondary}
          stroke="#FFFDF9"
          strokeWidth={0.7}
          strokeOpacity={0.28}
        />
      ))}
      {rays.map((deg) => (
        <g key={`front-${deg}`} transform={`rotate(${deg + 12.86})`}>
          <path
            d="M 0,-12 C -5.5,-23 -4.5,-37 0,-42 C 4.5,-37 5.5,-23 0,-12 Z"
            fill={v.primary}
            stroke="#FFFDF9"
            strokeWidth={0.85}
            strokeOpacity={0.4}
          />
          <path
            d="M 0,-15 L 0,-34"
            stroke={v.secondary}
            strokeWidth={0.8}
            strokeOpacity={0.4}
          />
        </g>
      ))}
      {/* Stippled brown disc */}
      <circle cx={0} cy={0} r={19.5} fill="#4D3220" />
      <circle
        cx={0}
        cy={0}
        r={17.5}
        fill={v.accent}
        stroke="#FFFDF9"
        strokeWidth={0.7}
        strokeOpacity={0.22}
      />
      <circle
        cx={0}
        cy={0}
        r={12.5}
        fill="none"
        stroke="#8C6242"
        strokeWidth={1.3}
        strokeDasharray="1.8 2.6"
      />
      {seedRingOuter.map((rad, idx) => (
        <circle
          key={`so-${idx}`}
          cx={Math.cos(rad) * 9.5}
          cy={Math.sin(rad) * 9.5}
          r={1.3}
          fill="#D7A74E"
          fillOpacity={0.75}
        />
      ))}
      {seedRingInner.map((rad, idx) => (
        <circle
          key={`si-${idx}`}
          cx={Math.cos(rad) * 4.8}
          cy={Math.sin(rad) * 4.8}
          r={1.2}
          fill="#3E2718"
          fillOpacity={0.8}
        />
      ))}
      <circle cx={0} cy={0} r={1.6} fill="#D7A74E" fillOpacity={0.85} />
    </g>
  );
}

function DaisyHead({ v }: { v: FlowerColorVariant }) {
  const petals = Array.from({ length: 8 }, (_, i) => i * 45);

  return (
    <g>
      {petals.map((deg) => (
        <path
          key={`sub-${deg}`}
          d="M 0,-8 C -5,-19 -5.5,-32 0,-34 C 5.5,-32 5,-19 0,-8 Z"
          transform={`rotate(${deg + 22.5})`}
          fill={v.secondary}
          stroke="#D7CEC0"
          strokeWidth={0.6}
        />
      ))}
      {petals.map((deg) => (
        <g key={`main-${deg}`} transform={`rotate(${deg})`}>
          <path
            d="M 0,-8 C -6,-19 -6.5,-35 0,-37 C 6.5,-35 6,-19 0,-8 Z"
            fill={v.primary}
            stroke={v.secondary}
            strokeWidth={0.85}
          />
          <path
            d="M 0,-12 L 0,-29"
            stroke={v.secondary}
            strokeWidth={0.9}
            strokeOpacity={0.5}
          />
        </g>
      ))}
      {/* Button center */}
      <circle cx={0} cy={0} r={11.5} fill="#CC9132" fillOpacity={0.85} />
      <circle
        cx={0}
        cy={0}
        r={9.5}
        fill={v.accent}
        stroke="#FFFDF9"
        strokeWidth={0.9}
        strokeOpacity={0.5}
      />
      <path
        d="M -5,-2.5 A 5.8,5.8 0 0 1 3.5,-5.5"
        fill="none"
        stroke="#FFFDF9"
        strokeWidth={1.3}
        strokeLinecap="round"
        strokeOpacity={0.55}
      />
      <circle cx={2.5} cy={3} r={1.1} fill="#B87A24" fillOpacity={0.55} />
      <circle cx={-3} cy={3.5} r={1.0} fill="#B87A24" fillOpacity={0.55} />
    </g>
  );
}

function LavenderHead({ v }: { v: FlowerColorVariant }) {
  const tiers = [
    { y: 6, scale: 1.04, spread: 8.5 },
    { y: -5, scale: 0.98, spread: 8 },
    { y: -16, scale: 0.92, spread: 7.2 },
    { y: -27, scale: 0.84, spread: 6.2 },
    { y: -37, scale: 0.74, spread: 4.8 },
  ];

  return (
    <g>
      {/* Slender spike stem */}
      <path
        d="M 0,16 L 0,-45"
        fill="none"
        stroke={v.stem ?? '#6F8B6F'}
        strokeWidth={3.2}
        strokeLinecap="round"
      />
      {/* Basal tiny leaves */}
      <path
        d="M 0,14 C -8,8 -13,-1 -14,-8 C -6,-4 -2,5 0,14 Z"
        fill="#7B987A"
      />
      <path
        d="M 0,14 C 8,8 13,-1 14,-8 C 6,-4 2,5 0,14 Z"
        fill="#7B987A"
      />

      {tiers.map((tier, idx) => (
        <g key={`tier-${idx}`} transform={`translate(0, ${tier.y}) scale(${tier.scale})`}>
          {/* Left bud */}
          <ellipse
            cx={-tier.spread}
            cy={0}
            rx={4.5}
            ry={6.5}
            transform={`rotate(-28 ${-tier.spread} 0)`}
            fill={v.secondary}
            stroke="#FFFDF9"
            strokeWidth={0.75}
            strokeOpacity={0.4}
          />
          {/* Right bud */}
          <ellipse
            cx={tier.spread}
            cy={0}
            rx={4.5}
            ry={6.5}
            transform={`rotate(28 ${tier.spread} 0)`}
            fill={v.secondary}
            stroke="#FFFDF9"
            strokeWidth={0.75}
            strokeOpacity={0.4}
          />
          {/* Center front bud */}
          <ellipse
            cx={0}
            cy={-2}
            rx={4.6}
            ry={6.8}
            fill={v.primary}
            stroke="#FFFDF9"
            strokeWidth={0.85}
            strokeOpacity={0.48}
          />
          <circle cx={-1} cy={-4} r={1.4} fill={v.accent} fillOpacity={0.85} />
        </g>
      ))}
      {/* Crown tip bud */}
      <ellipse
        cx={0}
        cy={-46}
        rx={3.8}
        ry={6.2}
        fill={v.accent}
        stroke="#FFFDF9"
        strokeWidth={0.8}
        strokeOpacity={0.5}
      />
    </g>
  );
}

function BabysBreathFloret({
  x,
  y,
  r,
  v,
}: {
  x: number;
  y: number;
  r: number;
  v: FlowerColorVariant;
}) {
  const lobes = [0, 72, 144, 216, 288];
  const dist = r * 0.44;
  const lobeR = r * 0.45;
  return (
    <g transform={`translate(${x}, ${y})`}>
      {lobes.map((deg) => {
        const rad = (deg * Math.PI) / 180;
        return (
          <circle
            key={deg}
            cx={Math.cos(rad) * dist}
            cy={Math.sin(rad) * dist}
            r={lobeR}
            fill={v.primary}
            stroke={v.secondary}
            strokeWidth={0.75}
          />
        );
      })}
      <circle cx={0} cy={0} r={r * 0.24} fill={v.accent} />
    </g>
  );
}

function BabysBreathHead({ v }: { v: FlowerColorVariant }) {
  const twigs = [
    'M 0,14 L 0,-12 L -12,-36',
    'M 0,-12 L 13,-34',
    'M 0,-2 L -24,-24',
    'M 0,-4 L 25,-22',
    'M -12,-14 L -20,-6',
    'M 12,-13 L 20,-4',
    'M 0,-12 L 0,-42',
  ];

  const florets = [
    { x: 0, y: -42, r: 7.4 },
    { x: -13, y: -36, r: 6.8 },
    { x: 14, y: -34, r: 7.0 },
    { x: -24, y: -24, r: 7.6 },
    { x: 25, y: -22, r: 7.4 },
    { x: -19, y: -6, r: 6.5 },
    { x: 20, y: -4, r: 6.5 },
    { x: -6, y: -18, r: 7.2 },
    { x: 8, y: -15, r: 7.0 },
  ];

  return (
    <g>
      {twigs.map((d, idx) => (
        <path
          key={idx}
          d={d}
          fill="none"
          stroke={v.stem ?? '#7B9375'}
          strokeWidth={1.9}
          strokeLinecap="round"
        />
      ))}
      {florets.map((f, idx) => (
        <BabysBreathFloret key={idx} x={f.x} y={f.y} r={f.r} v={v} />
      ))}
    </g>
  );
}

function HydrangeaFloret({
  x,
  y,
  rot,
  scale,
  fill,
  accent,
}: {
  x: number;
  y: number;
  rot: number;
  scale: number;
  fill: string;
  accent: string;
}) {
  const dirs = [0, 90, 180, 270];
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${scale})`}>
      {dirs.map((deg) => (
        <path
          key={deg}
          d="M 0,0 C -5.5,-3.5 -6.5,-10 0,-12 C 6.5,-10 5.5,-3.5 0,0 Z"
          transform={`rotate(${deg})`}
          fill={fill}
          stroke="#FFFDF9"
          strokeWidth={0.9}
          strokeOpacity={0.55}
        />
      ))}
      <circle cx={0} cy={0} r={2.3} fill={accent} />
    </g>
  );
}

function HydrangeaHead({ v }: { v: FlowerColorVariant }) {
  const backFlorets = [
    { x: -21, y: -10, rot: 18, scale: 0.96 },
    { x: 21, y: -10, rot: -22, scale: 0.96 },
    { x: -18, y: 12, rot: 32, scale: 0.94 },
    { x: 18, y: 12, rot: -15, scale: 0.94 },
    { x: 0, y: -22, rot: 12, scale: 0.98 },
  ];

  const frontFlorets = [
    { x: -12, y: -13, rot: -12, scale: 1.04 },
    { x: 12, y: -13, rot: 20, scale: 1.02 },
    { x: -12, y: 5, rot: 15, scale: 1.05 },
    { x: 12, y: 5, rot: -28, scale: 1.02 },
    { x: 0, y: 15, rot: 8, scale: 0.98 },
    { x: 0, y: -3, rot: 42, scale: 1.08 },
  ];

  return (
    <g>
      {/* Underlying hydrangea foliage collar */}
      <path
        d="M -6,12 C -22,12 -36,18 -38,28 C -24,30 -10,24 -6,12 Z"
        fill="#769778"
        stroke="#FFFDF9"
        strokeWidth={0.8}
        strokeOpacity={0.35}
      />
      <path
        d="M 6,12 C 22,12 36,18 38,28 C 24,30 10,24 6,12 Z"
        fill="#769778"
        stroke="#FFFDF9"
        strokeWidth={0.8}
        strokeOpacity={0.35}
      />

      {backFlorets.map((f, idx) => (
        <HydrangeaFloret
          key={`hb-${idx}`}
          {...f}
          fill={v.secondary}
          accent={v.accent}
        />
      ))}
      {frontFlorets.map((f, idx) => (
        <HydrangeaFloret
          key={`hf-${idx}`}
          {...f}
          fill={v.primary}
          accent={v.accent}
        />
      ))}
    </g>
  );
}

function LilyHead({ v }: { v: FlowerColorVariant }) {
  const backAngles = [-60, 60, 180];
  const frontAngles = [0, 120, 240];
  const stamenAngles = [-75, -25, 25, 75, 145, 215];
  const petalPath = 'M 0,0 C -11,-14 -12,-33 0,-43 C 12,-33 11,-14 0,0 Z';

  return (
    <g>
      {backAngles.map((deg) => (
        <g key={`lb-${deg}`} transform={`rotate(${deg})`}>
          <path
            d={petalPath}
            fill={v.secondary}
            stroke="#FFFDF9"
            strokeWidth={0.9}
            strokeOpacity={0.42}
          />
          <path
            d="M 0,-4 L 0,-34"
            stroke="#FFFDF9"
            strokeWidth={0.9}
            strokeOpacity={0.45}
          />
        </g>
      ))}
      {frontAngles.map((deg) => (
        <g key={`lf-${deg}`} transform={`rotate(${deg})`}>
          <path
            d={petalPath}
            fill={v.primary}
            stroke={v.secondary}
            strokeWidth={0.85}
          />
          <path
            d="M 0,-4 L 0,-36"
            stroke="#FFFDF9"
            strokeWidth={1.3}
            strokeOpacity={0.65}
          />
          <circle cx={-2.5} cy={-12} r={1} fill={v.accent} fillOpacity={0.48} />
          <circle cx={2.5} cy={-14} r={1} fill={v.accent} fillOpacity={0.48} />
          <circle cx={0} cy={-17} r={0.9} fill={v.accent} fillOpacity={0.48} />
        </g>
      ))}
      {/* Center stamens */}
      <circle cx={0} cy={0} r={4} fill="#8FA67E" />
      {stamenAngles.map((deg) => {
        const rad = (deg * Math.PI) / 180;
        const x2 = Math.cos(rad) * 14.5;
        const y2 = Math.sin(rad) * 14.5;
        return (
          <g key={`st-${deg}`}>
            <path
              d={`M 0,0 Q ${x2 * 0.5},${y2 * 0.5 - 2} ${x2},${y2}`}
              fill="none"
              stroke="#8CA37A"
              strokeWidth={1.3}
              strokeLinecap="round"
            />
            <ellipse
              cx={x2}
              cy={y2}
              rx={2.7}
              ry={1.5}
              transform={`rotate(${deg + 90} ${x2} ${y2})`}
              fill={v.accent}
            />
          </g>
        );
      })}
    </g>
  );
}

function EucalyptusHead({ v }: { v: FlowerColorVariant }) {
  const leaves = [
    { cx: -14, cy: 4, rx: 11, ry: 9.5, rot: -26, fill: v.secondary },
    { cx: 14, cy: -4, rx: 10.5, ry: 9, rot: 24, fill: v.primary },
    { cx: -14, cy: -14, rx: 10, ry: 8.8, rot: -22, fill: v.primary },
    { cx: 13, cy: -22, rx: 9.5, ry: 8.4, rot: 20, fill: v.secondary },
    { cx: -11, cy: -31, rx: 8.5, ry: 7.4, rot: -18, fill: v.secondary },
    { cx: 9, cy: -38, rx: 7.5, ry: 6.5, rot: 16, fill: v.primary },
    { cx: 0, cy: -47, rx: 5.5, ry: 6.8, rot: 0, fill: v.primary },
  ];

  return (
    <g>
      <path
        d="M 0,16 Q -3,-16 0,-46"
        fill="none"
        stroke={v.stem ?? '#6D856E'}
        strokeWidth={2.8}
        strokeLinecap="round"
      />
      {leaves.map((leaf, idx) => (
        <g
          key={`ec-${idx}`}
          transform={`translate(${leaf.cx}, ${leaf.cy}) rotate(${leaf.rot})`}
        >
          <ellipse
            cx={0}
            cy={0}
            rx={leaf.rx}
            ry={leaf.ry}
            fill={leaf.fill}
            stroke="#FFFDF9"
            strokeWidth={0.9}
            strokeOpacity={0.38}
          />
          <path
            d={`M ${-leaf.rx * 0.45},0 L ${leaf.rx * 0.45},0`}
            stroke={v.accent}
            strokeWidth={0.95}
            strokeLinecap="round"
            strokeOpacity={0.55}
          />
        </g>
      ))}
    </g>
  );
}

function MonsteraHead({ v }: { v: FlowerColorVariant }) {
  // Sculpted heart-oval leaf with natural side fenestration cuts + inner punched holes (evenodd)
  const leafWithCutouts = [
    // Outer heart-oval silhouette with side splits
    'M 0,18',
    'C -14,19 -28,12 -33,-1',
    'L -15,-4 L -34,-9',
    'C -35,-16 -32,-22 -28,-27',
    'L -14,-20 L -25,-31',
    'C -17,-39 -7,-45 0,-47',
    'C 7,-45 17,-39 25,-31',
    'L 14,-20 L 28,-27',
    'C 32,-22 35,-16 34,-9',
    'L 15,-4 L 33,-1',
    'C 28,12 14,19 0,18 Z',
    // Inner left fenestration hole
    'M -12,-14 C -16,-15 -18,-10 -14,-8 C -10,-7 -8,-13 -12,-14 Z',
    // Inner right fenestration hole
    'M 12,-14 C 8,-13 10,-7 14,-8 C 18,-10 16,-15 12,-14 Z',
  ].join(' ');

  return (
    <g>
      <path
        d={leafWithCutouts}
        fillRule="evenodd"
        fill={v.primary}
        stroke="#FFFDF9"
        strokeWidth={1.0}
        strokeOpacity={0.38}
      />
      {/* Midrib & crisp lateral paper veins */}
      <path
        d="M 0,15 L 0,-42 M 0,4 L -24,2 M 0,4 L 24,2 M 0,-13 L -22,-18 M 0,-13 L 22,-18 M 0,-28 L -14,-33 M 0,-28 L 14,-33"
        fill="none"
        stroke={v.accent}
        strokeWidth={1.45}
        strokeLinecap="round"
        strokeOpacity={0.72}
      />
    </g>
  );
}

function BlossomHead({
  species,
  variant,
}: {
  species: FlowerSpeciesId;
  variant: FlowerColorVariant;
}) {
  switch (species) {
    case 'rose':
      return <RoseHead v={variant} />;
    case 'tulip':
      return <TulipHead v={variant} />;
    case 'sunflower':
      return <SunflowerHead v={variant} />;
    case 'daisy':
      return <DaisyHead v={variant} />;
    case 'lavender':
      return <LavenderHead v={variant} />;
    case 'babys_breath':
      return <BabysBreathHead v={variant} />;
    case 'hydrangea':
      return <HydrangeaHead v={variant} />;
    case 'lily':
      return <LilyHead v={variant} />;
    case 'eucalyptus':
      return <EucalyptusHead v={variant} />;
    case 'monstera':
      return <MonsteraHead v={variant} />;
  }
}

export function BotanicalSvg({
  species,
  colorVariant,
  stemBend = 0,
  showStem = true,
  exportSafe = false,
}: BotanicalSvgProps) {
  const variant = resolveVariant(species, colorVariant);
  const stemColor = variant.stem ?? '#6E8E6E';

  return (
    <g data-export-safe={exportSafe ? 'true' : undefined}>
      {/* Generous invisible blossom hit target for smooth pointer dragging */}
      <circle cx={0} cy={-10} r={34} fill="transparent" />
      {showStem && (
        <PaperStem
          species={species}
          stemBend={stemBend}
          stemColor={stemColor}
          useFilters
        />
      )}
      <g filter="url(#shadow-petal)">
        <BlossomHead species={species} variant={variant} />
      </g>
    </g>
  );
}

export function BotanicalThumbSvg({
  species,
  colorVariant,
}: BotanicalThumbSvgProps) {
  const variant = resolveVariant(species, colorVariant);
  const stemColor = variant.stem ?? '#6E8E6E';

  const offsetY =
    species === 'lavender' || species === 'eucalyptus'
      ? 14
      : species === 'monstera' || species === 'tulip'
        ? 10
        : species === 'babys_breath'
          ? 12
          : 0;

  return (
    <svg
      viewBox="-60 -60 120 120"
      className="w-full h-full overflow-visible"
      aria-hidden="true"
    >
      <g transform={`translate(0, ${offsetY})`}>
        <path
          d="M 0,10 L 0,30"
          fill="none"
          stroke={stemColor}
          strokeWidth={4.2}
          strokeLinecap="round"
        />
        <BlossomHead species={species} variant={variant} />
      </g>
    </svg>
  );
}
