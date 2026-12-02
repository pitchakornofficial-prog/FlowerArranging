import type { TieStyleId, WrapStyle } from '../types/bouquet';
import { TIE_STYLE_MAP, WRAP_MATERIAL_MAP } from './catalog';

export interface WrapSvgProps {
  wrapStyle: WrapStyle;
  exportSafe?: boolean;
}

export interface TieBowSvgProps {
  tie: TieStyleId;
}

const BACK_LEFT_SHEET =
  'M 122,318 L 196,272 L 314,296 L 332,560 L 366,686 L 232,686 L 264,560 Z';
const BACK_RIGHT_SHEET =
  'M 252,294 L 408,274 L 480,324 L 338,560 L 372,688 L 228,688 L 262,560 Z';
const INNER_CONE_PATH =
  'M 176,348 Q 222,314 268,332 Q 300,310 332,332 Q 378,314 424,348 L 338,558 L 262,558 Z';

const FRONT_RIGHT_FOLD =
  'M 424,432 Q 394,498 342,560 L 372,688 Q 326,695 274,690 L 260,560 Q 252,516 250,486 Q 345,450 424,432 Z';
const FRONT_LEFT_FOLD =
  'M 176,430 Q 262,438 358,480 Q 350,520 342,560 L 360,690 Q 296,696 232,688 L 258,560 Q 214,500 176,430 Z';

function SaaFibersOverlay() {
  const lightFibers = [
    'M 206,464 Q 220,456 234,468',
    'M 244,492 Q 258,504 274,494',
    'M 294,484 Q 308,475 322,487',
    'M 218,526 Q 232,518 244,532',
    'M 278,538 Q 295,548 310,536',
    'M 366,468 Q 382,458 396,470',
    'M 358,512 Q 374,522 386,510',
    'M 262,596 Q 278,588 292,602',
    'M 314,616 Q 328,608 342,622',
    'M 248,648 Q 264,658 278,644',
    'M 304,664 Q 320,656 336,668',
  ];

  const warmFibers = [
    'M 228,476 Q 240,486 252,474',
    'M 318,506 Q 332,516 342,504',
    'M 266,574 Q 278,584 290,572',
    'M 326,584 Q 338,594 350,582',
    'M 276,632 Q 292,624 306,636',
  ];

  return (
    <g aria-hidden="true">
      {lightFibers.map((d, idx) => (
        <path
          key={`sf-l-${idx}`}
          d={d}
          fill="none"
          stroke="#FFFDF9"
          strokeWidth={1.25}
          strokeLinecap="round"
          strokeOpacity={0.72}
        />
      ))}
      {warmFibers.map((d, idx) => (
        <path
          key={`sf-w-${idx}`}
          d={d}
          fill="none"
          stroke="#CFC3B0"
          strokeWidth={1.05}
          strokeLinecap="round"
          strokeOpacity={0.55}
        />
      ))}
    </g>
  );
}

export function WrapBackSvg({ wrapStyle, exportSafe = false }: WrapSvgProps) {
  const outer = WRAP_MATERIAL_MAP[wrapStyle.material] ?? WRAP_MATERIAL_MAP.kraft;
  const inner =
    WRAP_MATERIAL_MAP[wrapStyle.innerMaterial] ?? WRAP_MATERIAL_MAP.saa_cream;

  const isOuterSaa = outer.texture === 'saa';
  const grainFilter = !exportSafe ? 'url(#paper-grain)' : undefined;

  return (
    <g filter="url(#shadow-wrap)">
      {/* Outer flared wrap sheets */}
      <g
        clipPath={isOuterSaa ? 'url(#saa-deckled-back)' : undefined}
        filter={grainFilter}
      >
        <path
          d={BACK_LEFT_SHEET}
          fill={outer.foldColor}
          stroke={outer.edgeStroke}
          strokeWidth={1.5}
          strokeLinejoin="round"
        />
        <path
          d={BACK_RIGHT_SHEET}
          fill={outer.color}
          stroke={outer.edgeStroke}
          strokeWidth={1.8}
          strokeLinejoin="round"
        />

        {/* Subtle origami crease folds */}
        <path
          d="M 196,278 L 270,560 M 404,282 L 328,560"
          fill="none"
          stroke={outer.foldColor}
          strokeWidth={1.4}
          strokeOpacity={0.65}
        />

        {outer.texture === 'kraft' && (
          <>
            <path d={BACK_LEFT_SHEET} fill="url(#wrap-kraft-flecks)" />
            <path d={BACK_RIGHT_SHEET} fill="url(#wrap-kraft-flecks)" />
          </>
        )}

        {isOuterSaa && (
          <>
            <path d={BACK_LEFT_SHEET} fill="url(#wrap-saa-fibers)" />
            <path d={BACK_RIGHT_SHEET} fill="url(#wrap-saa-fibers)" />
          </>
        )}
      </g>

      {/* Inner tissue cone */}
      <g>
        <path
          d={INNER_CONE_PATH}
          fill={inner.innerColor}
          stroke={inner.edgeStroke}
          strokeWidth={1.6}
          strokeLinejoin="round"
        />
        <path
          d="M 244,330 L 276,550 M 300,318 L 300,552 M 356,330 L 324,550"
          fill="none"
          stroke={inner.foldColor}
          strokeWidth={1.15}
          strokeOpacity={0.45}
        />
        {inner.texture === 'kraft' && (
          <path d={INNER_CONE_PATH} fill="url(#wrap-kraft-flecks)" />
        )}
        {inner.texture === 'saa' && (
          <path d={INNER_CONE_PATH} fill="url(#wrap-saa-fibers)" />
        )}
      </g>
    </g>
  );
}

export function WrapFrontSvg({ wrapStyle, exportSafe = false }: WrapSvgProps) {
  const outer = WRAP_MATERIAL_MAP[wrapStyle.material] ?? WRAP_MATERIAL_MAP.kraft;
  const inner =
    WRAP_MATERIAL_MAP[wrapStyle.innerMaterial] ?? WRAP_MATERIAL_MAP.saa_cream;
  const grainFilter = !exportSafe ? 'url(#paper-grain)' : undefined;

  return (
    <g filter="url(#shadow-wrap)">
      <g filter={grainFilter}>
        {/* Inner lining pocket rim inside V-collar */}
        <path
          d="M 188,434 Q 300,468 412,434 L 340,560 L 260,560 Z"
          fill={inner.innerColor}
          stroke={inner.edgeStroke}
          strokeWidth={1.4}
        />

        {/* Right diagonal under-fold panel */}
        <path
          d={FRONT_RIGHT_FOLD}
          fill={outer.foldColor}
          stroke={outer.edgeStroke}
          strokeWidth={2}
          strokeLinejoin="round"
        />
        {outer.texture === 'kraft' && (
          <path d={FRONT_RIGHT_FOLD} fill="url(#wrap-kraft-flecks)" />
        )}
        {outer.texture === 'saa' && (
          <path d={FRONT_RIGHT_FOLD} fill="url(#wrap-saa-fibers)" />
        )}

        {/* Soft shadow cast by left-over-right overlap */}
        <path
          d="M 178,433 Q 262,441 356,483"
          fill="none"
          stroke="#3A332C"
          strokeWidth={4.5}
          strokeLinecap="round"
          strokeOpacity={0.09}
        />

        {/* Left-over-right front diagonal collar */}
        <path
          d={FRONT_LEFT_FOLD}
          fill={outer.color}
          stroke={outer.edgeStroke}
          strokeWidth={2}
          strokeLinejoin="round"
        />
        {/* Crisp 2px highlight edge along the front diagonal cut */}
        <path
          d="M 176,430 Q 262,438 358,480"
          fill="none"
          stroke={outer.edgeStroke}
          strokeWidth={2.2}
          strokeLinecap="round"
        />
        {/* Subtle vertical skirt pleat crease */}
        <path
          d="M 278,564 Q 294,618 302,692"
          fill="none"
          stroke={outer.foldColor}
          strokeWidth={1.4}
          strokeOpacity={0.55}
        />

        {outer.texture === 'kraft' && (
          <path d={FRONT_LEFT_FOLD} fill="url(#wrap-kraft-flecks)" />
        )}
        {outer.texture === 'saa' && (
          <>
            <path d={FRONT_LEFT_FOLD} fill="url(#wrap-saa-fibers)" />
            <SaaFibersOverlay />
          </>
        )}
      </g>
    </g>
  );
}

export function TieBowSvg({ tie }: TieBowSvgProps) {
  if (tie === 'none') return null;
  const spec = TIE_STYLE_MAP[tie] ?? TIE_STYLE_MAP.twine_jute;

  if (tie === 'twine_jute') {
    return (
      <g transform="translate(300, 560)" filter="url(#shadow-petal)">
        {/* Hanging rustic jute tails */}
        <path
          d="M -2,4 Q -14,34 -24,66"
          fill="none"
          stroke={spec.color}
          strokeWidth={4.2}
          strokeLinecap="round"
        />
        <path
          d="M -2,4 Q -14,34 -24,66"
          fill="none"
          stroke={spec.shadowColor}
          strokeWidth={1.5}
          strokeDasharray="2.5 3.5"
          strokeLinecap="round"
          strokeOpacity={0.65}
        />
        <path
          d="M 3,4 Q 15,38 26,72"
          fill="none"
          stroke={spec.color}
          strokeWidth={4.2}
          strokeLinecap="round"
        />
        <path
          d="M 3,4 Q 15,38 26,72"
          fill="none"
          stroke={spec.shadowColor}
          strokeWidth={1.5}
          strokeDasharray="2.5 3.5"
          strokeLinecap="round"
          strokeOpacity={0.65}
        />

        {/* Wrapped waist strands */}
        <path
          d="M -44,-6 Q 0,3 44,-6"
          fill="none"
          stroke={spec.shadowColor}
          strokeWidth={4.5}
          strokeLinecap="round"
        />
        <path
          d="M -45,0 Q 0,9 45,0"
          fill="none"
          stroke={spec.color}
          strokeWidth={4.8}
          strokeLinecap="round"
        />
        <path
          d="M -43,6 Q 0,14 43,6"
          fill="none"
          stroke={spec.highlightColor}
          strokeWidth={2.4}
          strokeLinecap="round"
          strokeOpacity={0.75}
        />
        <path
          d="M -44,0 Q 0,9 44,0"
          fill="none"
          stroke={spec.shadowColor}
          strokeWidth={1.6}
          strokeDasharray="2 4"
          strokeLinecap="round"
          strokeOpacity={0.7}
        />

        {/* Twine bow loops */}
        <path
          d="M -4,0 C -26,-26 -48,-12 -40,4 C -32,16 -12,10 -4,2"
          fill="none"
          stroke={spec.color}
          strokeWidth={4.6}
          strokeLinecap="round"
        />
        <path
          d="M -6,-1 C -25,-22 -43,-10 -37,3"
          fill="none"
          stroke={spec.highlightColor}
          strokeWidth={1.4}
          strokeLinecap="round"
          strokeOpacity={0.8}
        />
        <path
          d="M 4,0 C 26,-26 48,-12 40,4 C 32,16 12,10 4,2"
          fill="none"
          stroke={spec.color}
          strokeWidth={4.6}
          strokeLinecap="round"
        />
        <path
          d="M 6,-1 C 25,-22 43,-10 37,3"
          fill="none"
          stroke={spec.highlightColor}
          strokeWidth={1.4}
          strokeLinecap="round"
          strokeOpacity={0.8}
        />

        {/* Center twine knot */}
        <ellipse
          cx={0}
          cy={1}
          rx={8.5}
          ry={7}
          fill={spec.color}
          stroke={spec.shadowColor}
          strokeWidth={1.5}
        />
        <path
          d="M -4,-3 L 4,4 M -4,3 L 4,-3"
          stroke={spec.highlightColor}
          strokeWidth={1.3}
          strokeLinecap="round"
          strokeOpacity={0.75}
        />
      </g>
    );
  }

  return (
    <g transform="translate(300, 560)" filter="url(#shadow-petal)">
      {/* Draped notched ribbon tails */}
      <path
        d="M -5,4 L -32,74 L -19,65 L -10,77 L 0,10 Z"
        fill={spec.shadowColor}
        stroke={spec.highlightColor}
        strokeWidth={1}
        strokeLinejoin="round"
      />
      <path
        d="M 5,4 L 34,76 L 20,66 L 11,78 L 0,10 Z"
        fill={spec.color}
        stroke={spec.highlightColor}
        strokeWidth={1}
        strokeLinejoin="round"
      />

      {/* Wrapped ribbon band around paper cone waist */}
      <path
        d="M -45,-7 Q 0,1 45,-7 L 43,9 Q 0,17 -43,9 Z"
        fill={spec.color}
        stroke={spec.highlightColor}
        strokeWidth={1.2}
        strokeLinejoin="round"
      />
      <path
        d="M -42,5 Q 0,13 42,5"
        fill="none"
        stroke={spec.shadowColor}
        strokeWidth={1.2}
        strokeOpacity={0.55}
      />

      {/* Left folded matte ribbon loop */}
      <path
        d="M -5,-2 C -32,-28 -58,-12 -50,10 C -44,24 -16,14 -5,5 Z"
        fill={spec.color}
        stroke={spec.highlightColor}
        strokeWidth={1.3}
        strokeLinejoin="round"
      />
      <path
        d="M -9,1 C -26,-10 -41,-3 -37,7 C -32,14 -16,9 -9,3 Z"
        fill={spec.shadowColor}
        fillOpacity={0.45}
      />

      {/* Right folded matte ribbon loop */}
      <path
        d="M 5,-2 C 32,-28 58,-12 50,10 C 44,24 16,14 5,5 Z"
        fill={spec.color}
        stroke={spec.highlightColor}
        strokeWidth={1.3}
        strokeLinejoin="round"
      />
      <path
        d="M 9,1 C 26,-10 41,-3 37,7 C 32,14 16,9 9,3 Z"
        fill={spec.shadowColor}
        fillOpacity={0.45}
      />

      {/* Center ribbon knot */}
      <rect
        x={-9}
        y={-8}
        width={18}
        height={18}
        rx={5}
        fill={spec.color}
        stroke={spec.highlightColor}
        strokeWidth={1.3}
      />
      <path
        d="M -5,-2 Q 0,1 5,-2"
        fill="none"
        stroke={spec.shadowColor}
        strokeWidth={1.2}
        strokeLinecap="round"
        strokeOpacity={0.5}
      />
    </g>
  );
}
