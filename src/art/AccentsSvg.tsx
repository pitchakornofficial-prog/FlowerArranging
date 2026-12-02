import { useId } from 'react';
import type { StickerId, WashiPatternId } from '../types/bouquet';
import { STICKER_MAP } from './catalog';

export interface WashiTapeSvgProps {
  patternId: WashiPatternId;
  width?: number;
  height?: number;
}

export interface StickerSvgProps {
  stickerId: StickerId;
}

function buildTornTapePath(width: number, height: number): string {
  const hw = width / 2;
  const hh = height / 2;
  const steps = Math.max(4, Math.round(height / 5.5));
  const stepH = height / steps;

  const parts: string[] = [`M ${(-hw).toFixed(1)},${(-hh).toFixed(1)}`];

  // Top crisp straight tape edge
  parts.push(`L ${hw.toFixed(1)},${(-hh).toFixed(1)}`);

  // Right zigzag torn edge
  for (let i = 1; i <= steps; i++) {
    const y = -hh + i * stepH;
    const xJitter = i % 2 === 1 ? -3.4 : 0.8;
    parts.push(`L ${(hw + xJitter).toFixed(1)},${y.toFixed(1)}`);
  }

  // Bottom straight edge
  parts.push(`L ${(-hw).toFixed(1)},${hh.toFixed(1)}`);

  // Left zigzag torn edge
  for (let i = steps - 1; i >= 0; i--) {
    const y = -hh + i * stepH;
    const xJitter = i % 2 === 1 ? 3.4 : -0.6;
    parts.push(`L ${(-hw + xJitter).toFixed(1)},${y.toFixed(1)}`);
  }

  parts.push('Z');
  return parts.join(' ');
}

function LocalWashiPatternDef({
  id,
  patternId,
}: {
  id: string;
  patternId: WashiPatternId;
}) {
  switch (patternId) {
    case 'gingham_rose':
      return (
        <pattern id={id} width="16" height="16" patternUnits="userSpaceOnUse">
          <rect width="16" height="16" fill="#F8EAE9" />
          <rect width="16" height="8" fill="#DF9B9C" fillOpacity="0.34" />
          <rect width="8" height="16" fill="#DF9B9C" fillOpacity="0.34" />
          <rect width="8" height="8" fill="#C97C7E" fillOpacity="0.2" />
        </pattern>
      );
    case 'dots_sage':
      return (
        <pattern id={id} width="18" height="18" patternUnits="userSpaceOnUse">
          <rect width="18" height="18" fill="#EEF4EC" />
          <circle cx="4.5" cy="4.5" r="2.2" fill="#8DAF8E" fillOpacity="0.72" />
          <circle cx="13.5" cy="13.5" r="2.2" fill="#8DAF8E" fillOpacity="0.72" />
          <circle cx="13.5" cy="4.5" r="1.1" fill="#B5CEB5" fillOpacity="0.65" />
          <circle cx="4.5" cy="13.5" r="1.1" fill="#B5CEB5" fillOpacity="0.65" />
        </pattern>
      );
    case 'stripe_butter':
      return (
        <pattern
          id={id}
          width="14"
          height="14"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(28)"
        >
          <rect width="14" height="14" fill="#FAF2D7" />
          <rect width="5.5" height="14" fill="#E2BA65" fillOpacity="0.62" />
          <rect x="8.5" width="1.8" height="14" fill="#EDD18C" fillOpacity="0.75" />
        </pattern>
      );
    case 'kraft_plain':
      return (
        <pattern id={id} width="24" height="24" patternUnits="userSpaceOnUse">
          <rect width="24" height="24" fill="#D8B991" />
          <circle cx="5" cy="6" r="0.8" fill="#9E794E" fillOpacity="0.3" />
          <circle cx="18" cy="10" r="0.65" fill="#EFE0C9" fillOpacity="0.45" />
          <circle cx="11" cy="19" r="0.9" fill="#8C6840" fillOpacity="0.24" />
          <path
            d="M 3,15 L 8,16 M 15,20 L 20,18"
            stroke="#B38D60"
            strokeWidth="0.75"
            strokeLinecap="round"
            strokeOpacity="0.35"
          />
        </pattern>
      );
    case 'lavender_grid':
      return (
        <pattern id={id} width="14" height="14" patternUnits="userSpaceOnUse">
          <rect width="14" height="14" fill="#F2EEF8" />
          <path
            d="M 14,0 L 0,0 0,14"
            fill="none"
            stroke="#A996CB"
            strokeWidth="1.0"
            strokeOpacity="0.58"
          />
        </pattern>
      );
  }
}

export function WashiTapeSvg({
  patternId,
  width = 112,
  height = 28,
}: WashiTapeSvgProps) {
  const rawUid = useId();
  const safeUid = rawUid.replace(/[^a-zA-Z0-9_-]/g, '');
  const localPatId = `washi-local-${patternId}-${safeUid}`;
  const pathData = buildTornTapePath(width, height);

  return (
    <g opacity={0.9}>
      <defs>
        <LocalWashiPatternDef id={localPatId} patternId={patternId} />
      </defs>
      {/* Subtle paper lift shadow */}
      <path
        d={pathData}
        transform="translate(0, 1.5)"
        fill="#3A332C"
        fillOpacity={0.12}
      />
      <path
        d={pathData}
        fill={`url(#${localPatId})`}
        stroke="#FFFDF9"
        strokeWidth={0.9}
        strokeOpacity={0.65}
      />
    </g>
  );
}

export function StickerSvg({ stickerId }: StickerSvgProps) {
  const spec = STICKER_MAP[stickerId] ?? STICKER_MAP.heart;

  switch (stickerId) {
    case 'heart': {
      const heartPath =
        'M 0,21 C -4,17 -24,3 -24,-10 C -24,-20 -15,-25 -7,-22 C -3,-20 0,-16 0,-14 C 0,-16 3,-20 7,-22 C 15,-25 24,-20 24,-10 C 24,3 4,17 0,21 Z';
      return (
        <g>
          <path
            d={heartPath}
            fill="#FFFDF9"
            stroke="#FFFDF9"
            strokeWidth={7}
            strokeLinejoin="round"
          />
          <path d={heartPath} fill={spec.bgColor} />
          <path
            d="M -14,-11 C -14,-15 -9,-17 -6,-15"
            fill="none"
            stroke="#FFFDF9"
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeOpacity={0.65}
          />
        </g>
      );
    }

    case 'sparkles': {
      const backing =
        'M -12,-22 C -3,-28 11,-27 17,-18 C 25,-14 27,-2 22,8 C 20,18 9,25 -2,22 C -14,24 -24,16 -24,4 C -28,-7 -22,-18 -12,-22 Z';
      const bigStar =
        'M -4,-20 Q -4,-4 -18,-4 Q -4,-4 -4,12 Q -4,-4 10,-4 Q -4,-4 -4,-20 Z';
      const smallStar =
        'M 14,-14 Q 14,-6 22,-6 Q 14,-6 14,2 Q 14,-6 6,-6 Q 14,-6 14,-14 Z';
      const tinyStar =
        'M 11,7 Q 11,13 17,13 Q 11,13 11,19 Q 11,13 5,13 Q 11,13 11,7 Z';
      return (
        <g>
          <path
            d={backing}
            fill="#FFFDF9"
            stroke="#DDD4C6"
            strokeWidth={1.2}
          />
          <path d={bigStar} fill={spec.bgColor} stroke={spec.bgColor} strokeWidth={1.5} strokeLinejoin="round" />
          <path d={smallStar} fill="#F2D488" stroke="#F2D488" strokeWidth={1.2} strokeLinejoin="round" />
          <path d={tinyStar} fill="#E39B9B" stroke="#E39B9B" strokeWidth={1.2} strokeLinejoin="round" />
        </g>
      );
    }

    case 'sun': {
      const rays = Array.from({ length: 10 }, (_, i) => i * 36);
      return (
        <g>
          {/* Die-cut white border */}
          {rays.map((deg) => (
            <path
              key={`bg-${deg}`}
              d="M 0,-18 L -4,-27 L 4,-27 Z"
              transform={`rotate(${deg})`}
              fill="#FFFDF9"
              stroke="#FFFDF9"
              strokeWidth={6}
              strokeLinejoin="round"
            />
          ))}
          <circle cx={0} cy={0} r={21} fill="#FFFDF9" />
          {rays.map((deg) => (
            <path
              key={`ray-${deg}`}
              d="M -3.5,-16 L 0,-26 L 3.5,-16 Z"
              transform={`rotate(${deg})`}
              fill={spec.bgColor}
              stroke={spec.bgColor}
              strokeWidth={1.2}
              strokeLinejoin="round"
            />
          ))}
          <circle cx={0} cy={0} r={16.5} fill={spec.bgColor} />
          <circle cx={-5.5} cy={-2} r={1.6} fill="#4A4036" />
          <circle cx={5.5} cy={-2} r={1.6} fill="#4A4036" />
          <circle cx={-9.5} cy={2} r={2.2} fill="#E99A92" fillOpacity={0.75} />
          <circle cx={9.5} cy={2} r={2.2} fill="#E99A92" fillOpacity={0.75} />
          <path
            d="M -4.5,3.5 Q 0,8 4.5,3.5"
            fill="none"
            stroke="#4A4036"
            strokeWidth={1.8}
            strokeLinecap="round"
          />
        </g>
      );
    }

    case 'smile':
      return (
        <g>
          <circle
            cx={0}
            cy={0}
            r={23}
            fill="#FFFDF9"
            stroke="#DDD4C6"
            strokeWidth={1}
          />
          <circle cx={0} cy={0} r={18.5} fill={spec.bgColor} />
          <path
            d="M -8,-3 Q -6,-7 -4,-3 M 4,-3 Q 6,-7 8,-3"
            fill="none"
            stroke={spec.accentColor}
            strokeWidth={2}
            strokeLinecap="round"
          />
          <circle cx={-10.5} cy={2.5} r={2.4} fill="#E89E96" fillOpacity={0.7} />
          <circle cx={10.5} cy={2.5} r={2.4} fill="#E89E96" fillOpacity={0.7} />
          <path
            d="M -7,3.5 Q 0,10.5 7,3.5"
            fill="none"
            stroke={spec.accentColor}
            strokeWidth={2.1}
            strokeLinecap="round"
          />
        </g>
      );

    case 'coffee': {
      const cupOutline =
        'M -14,-15 L 14,-15 L 16,-9 L 13,-9 L 10,20 L -10,20 L -13,-9 L -16,-9 Z';
      return (
        <g>
          <path
            d={cupOutline}
            fill="#FFFDF9"
            stroke="#FFFDF9"
            strokeWidth={7}
            strokeLinejoin="round"
          />
          {/* Steam puffs */}
          <path
            d="M -4,-20 Q -7,-25 -3,-29 M 4,-20 Q 1,-25 5,-29"
            fill="none"
            stroke="#9C8E7E"
            strokeWidth={1.7}
            strokeLinecap="round"
          />
          {/* Cup body */}
          <path
            d="M -13,-9 L 13,-9 L 10,20 L -10,20 Z"
            fill="#F4EFE6"
            stroke="#D8CBB8"
            strokeWidth={1}
          />
          {/* Kraft sleeve */}
          <path d="M -12,-1 L 12,-1 L 10.8,13 L -10.8,13 Z" fill={spec.bgColor} />
          {/* Tiny heart on sleeve */}
          <path
            d="M 0,9 C -2,7 -5,5 -5,2.5 C -5,0.8 -3.5,0 -2,0.5 C -1,0.8 0,1.8 0,2.2 C 0,1.8 1,0.8 2,0.5 C 3.5,0 5,0.8 5,2.5 C 5,5 2,7 0,9 Z"
            fill="#DE8888"
          />
          {/* Lid */}
          <rect
            x={-16}
            y={-14}
            width={32}
            height={5}
            rx={2}
            fill={spec.accentColor}
          />
          <path
            d="M -11,-19 L 11,-19 L 13,-14 L -13,-14 Z"
            fill="#7D5B42"
          />
        </g>
      );
    }

    case 'ribbon_mini':
      return (
        <g>
          <path
            d="M 0,-4 C -14,-18 -27,-10 -24,2 C -21,12 -7,6 0,3 C 7,6 21,12 24,2 C 27,-10 14,-18 0,-4 Z M -4,3 L -18,22 L -9,16 L -4,23 Z M 4,3 L 18,22 L 9,16 L 4,23 Z"
            fill="#FFFDF9"
            stroke="#FFFDF9"
            strokeWidth={7}
            strokeLinejoin="round"
          />
          <path
            d="M -3,2 L -17,21 L -9,16 L -4,22 L 0,4 Z"
            fill={spec.accentColor}
          />
          <path
            d="M 3,2 L 17,21 L 9,16 L 4,22 L 0,4 Z"
            fill={spec.accentColor}
          />
          <path
            d="M -3,-2 C -15,-16 -26,-9 -23,2 C -20,11 -8,6 -3,2 Z"
            fill={spec.bgColor}
          />
          <path
            d="M 3,-2 C 15,-16 26,-9 23,2 C 20,11 8,6 3,2 Z"
            fill={spec.bgColor}
          />
          <rect
            x={-5}
            y={-5}
            width={10}
            height={10}
            rx={3.5}
            fill={spec.accentColor}
          />
        </g>
      );

    case 'tag_foryou':
    case 'tag_fighting':
    case 'tag_missyou': {
      const label = spec.labelTh ?? spec.nameTh;
      const borderTint =
        stickerId === 'tag_foryou'
          ? '#D6C7B2'
          : stickerId === 'tag_fighting'
            ? '#BDCBA8'
            : '#E5BFC3';

      return (
        <g>
          {/* Die-cut white outer sticker outline */}
          <rect
            x={-45}
            y={-20}
            width={90}
            height={40}
            rx={11}
            fill="#FFFDF9"
            stroke="#DDD4C6"
            strokeWidth={1.1}
          />
          {/* Inner craft tag body */}
          <rect
            x={-41}
            y={-16}
            width={82}
            height={32}
            rx={8}
            fill={spec.bgColor}
            stroke={borderTint}
            strokeWidth={1.1}
            strokeDasharray={stickerId === 'tag_foryou' ? '3 2.5' : undefined}
          />
          {/* Left decorative dot / punched hole */}
          <circle cx={-30} cy={0} r={3} fill="#FFFDF9" stroke={borderTint} strokeWidth={1} />
          <text
            x={6}
            y={4.5}
            textAnchor="middle"
            fill={spec.accentColor}
            fontFamily="Kanit, sans-serif"
            fontSize={13.5}
            fontWeight={500}
          >
            {label}
          </text>
        </g>
      );
    }

    case 'butterfly':
      return (
        <g>
          {/* Die-cut white outline */}
          <path
            d="M 0,-7 C -10,-22 -27,-20 -25,-3 C -24,4 -16,7 -12,8 C -19,12 -19,23 -9,22 C -4,22 -1,14 0,10 C 1,14 4,22 9,22 C 19,23 19,12 12,8 C 16,7 24,4 25,-3 C 27,-20 10,-22 0,-7 Z"
            fill="#FFFDF9"
            stroke="#FFFDF9"
            strokeWidth={6.5}
            strokeLinejoin="round"
          />
          {/* Lower wings */}
          <path
            d="M -2,2 C -16,4 -19,21 -9,21 C -3,21 -1,13 -1,7 Z"
            fill="#D3DDF0"
          />
          <path
            d="M 2,2 C 16,4 19,21 9,21 C 3,21 1,13 1,7 Z"
            fill="#D3DDF0"
          />
          {/* Upper wings */}
          <path
            d="M -1,-5 C -10,-21 -26,-18 -24,-2 C -22,6 -9,7 -2,4 Z"
            fill={spec.bgColor}
          />
          <path
            d="M 1,-5 C 10,-21 26,-18 24,-2 C 22,6 9,7 2,4 Z"
            fill={spec.bgColor}
          />
          {/* Wing markings */}
          <circle cx={-13} cy={-6} r={3} fill="#FFFDF9" fillOpacity={0.65} />
          <circle cx={13} cy={-6} r={3} fill="#FFFDF9" fillOpacity={0.65} />
          {/* Body & antennae */}
          <rect x={-2} y={-8} width={4} height={20} rx={2} fill={spec.accentColor} />
          <path
            d="M -1,-8 Q -5,-16 -9,-17 M 1,-8 Q 5,-16 9,-17"
            fill="none"
            stroke={spec.accentColor}
            strokeWidth={1.4}
            strokeLinecap="round"
          />
        </g>
      );
  }
}
