import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  RotateCcw,
  RotateCw,
  Trash2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  STAGE_HEIGHT,
  STAGE_WIDTH,
  type BouquetItem,
  type FlowerSpeciesId,
  type NoteCardData,
  type StickerId,
  type WashiPatternId,
  type WrapStyle,
} from '../types/bouquet';
import { PaperDefs } from '../art/PaperDefs';
import { BotanicalSvg } from '../art/BotanicalSvg';
import { TieBowSvg, WrapBackSvg, WrapFrontSvg } from '../art/WrappingSvg';
import { StickerSvg, WashiTapeSvg } from '../art/AccentsSvg';

export interface BouquetStageProps {
  items: BouquetItem[];
  wrapStyle: WrapStyle;
  note?: NoteCardData;
  selectedId: string | null;
  onSelectItem: (id: string | null) => void;
  onUpdateItem: (id: string, patch: Partial<BouquetItem>) => void;
  onDeleteItem: (id: string) => void;
  onDuplicateItem: (id: string) => void;
  onLayerShift: (id: string, direction: 'up' | 'down') => void;
  interactive?: boolean;
  svgRef?: React.RefObject<SVGSVGElement | null>;
  exportSafe?: boolean;
}

type DragState =
  | {
      mode: 'move';
      id: string;
      pointerId: number;
      startSvgX: number;
      startSvgY: number;
      itemStartX: number;
      itemStartY: number;
    }
  | {
      mode: 'rotate';
      id: string;
      pointerId: number;
      centerX: number;
      centerY: number;
      startPointerAngle: number;
      itemStartAngle: number;
    };

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function normalizeAngle(deg: number): number {
  let result = deg % 360;
  if (result > 180) result -= 360;
  if (result < -180) result += 360;
  return result;
}

function getGizmoBox(item: BouquetItem): { width: number; height: number } {
  const s = item.scale;
  if (item.kind === 'washi') {
    return { width: 126 * s, height: 42 * s };
  }
  if (item.kind === 'sticker') {
    if (item.assetId.startsWith('tag_')) {
      return { width: 102 * s, height: 54 * s };
    }
    return { width: 78 * s, height: 78 * s };
  }
  return { width: 96 * s, height: 108 * s };
}

export const BouquetStage: React.FC<BouquetStageProps> = ({
  items,
  wrapStyle,
  selectedId,
  onSelectItem,
  onUpdateItem,
  onDeleteItem,
  onDuplicateItem,
  onLayerShift,
  interactive = true,
  svgRef,
  exportSafe = false,
}) => {
  const internalSvgRef = useRef<SVGSVGElement | null>(null);
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const assignSvgRef = useCallback(
    (node: SVGSVGElement | null) => {
      internalSvgRef.current = node;
      if (svgRef) {
        svgRef.current = node;
      }
    },
    [svgRef]
  );

  const toSvgCoords = useCallback((clientX: number, clientY: number) => {
    const svg = internalSvgRef.current;
    if (!svg) return null;
    const ctm = svg.getScreenCTM();
    if (!ctm) return null;
    const pt = new DOMPoint(clientX, clientY).matrixTransform(ctm.inverse());
    return { x: pt.x, y: pt.y };
  }, []);

  const flowers = useMemo(
    () =>
      items
        .filter((item) => item.kind === 'flower')
        .slice()
        .sort((a, b) => a.zIndex - b.zIndex),
    [items]
  );

  const accents = useMemo(
    () =>
      items
        .filter((item) => item.kind !== 'flower')
        .slice()
        .sort((a, b) => a.zIndex - b.zIndex),
    [items]
  );

  const selectedItem = useMemo(
    () => (interactive && selectedId ? items.find((i) => i.id === selectedId) ?? null : null),
    [interactive, items, selectedId]
  );

  const handleBackgroundPointerDown = useCallback(
    (e: React.PointerEvent<SVGRectElement>) => {
      if (!interactive) return;
      if (e.target === e.currentTarget) {
        onSelectItem(null);
      }
    },
    [interactive, onSelectItem]
  );

  const handleItemPointerDown = useCallback(
    (item: BouquetItem, e: React.PointerEvent<SVGGElement>) => {
      if (!interactive) return;
      e.stopPropagation();
      onSelectItem(item.id);

      const pt = toSvgCoords(e.clientX, e.clientY);
      if (!pt) return;

      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unsupported in synthetic events
      }

      setDragState({
        mode: 'move',
        id: item.id,
        pointerId: e.pointerId,
        startSvgX: pt.x,
        startSvgY: pt.y,
        itemStartX: item.x,
        itemStartY: item.y,
      });
    },
    [interactive, onSelectItem, toSvgCoords]
  );

  const handleRotateKnobPointerDown = useCallback(
    (item: BouquetItem, e: React.PointerEvent<SVGGElement>) => {
      if (!interactive) return;
      e.stopPropagation();

      const pt = toSvgCoords(e.clientX, e.clientY);
      if (!pt) return;

      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unsupported
      }

      const startPointerAngle =
        Math.atan2(pt.x - item.x, item.y - pt.y) * (180 / Math.PI);

      setDragState({
        mode: 'rotate',
        id: item.id,
        pointerId: e.pointerId,
        centerX: item.x,
        centerY: item.y,
        startPointerAngle,
        itemStartAngle: item.angle,
      });
    },
    [interactive, toSvgCoords]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<SVGElement>) => {
      if (!interactive || !dragState || dragState.pointerId !== e.pointerId) return;

      const pt = toSvgCoords(e.clientX, e.clientY);
      if (!pt) return;

      if (dragState.mode === 'move') {
        const dx = pt.x - dragState.startSvgX;
        const dy = pt.y - dragState.startSvgY;
        const nextX = clamp(Math.round(dragState.itemStartX + dx), 44, STAGE_WIDTH - 44);
        const nextY = clamp(Math.round(dragState.itemStartY + dy), 48, STAGE_HEIGHT - 54);
        onUpdateItem(dragState.id, {
          x: nextX,
          y: nextY,
          isManual: true,
        });
      } else {
        const currentPointerAngle =
          Math.atan2(pt.x - dragState.centerX, dragState.centerY - pt.y) * (180 / Math.PI);
        const delta = normalizeAngle(currentPointerAngle - dragState.startPointerAngle);
        const nextAngle = Math.round(normalizeAngle(dragState.itemStartAngle + delta));
        onUpdateItem(dragState.id, {
          angle: nextAngle,
          isManual: true,
        });
      }
    },
    [dragState, interactive, onUpdateItem, toSvgCoords]
  );

  const handlePointerUpOrCancel = useCallback(
    (e: React.PointerEvent<SVGElement>) => {
      if (!dragState || dragState.pointerId !== e.pointerId) return;
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore release errors
      }
      setDragState(null);
    },
    [dragState]
  );

  const handleStageKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (!interactive || !selectedItem) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        onSelectItem(null);
        return;
      }

      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        onDeleteItem(selectedItem.id);
        return;
      }

      const step = e.shiftKey ? 12 : 4;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onUpdateItem(selectedItem.id, {
          x: clamp(selectedItem.x - step, 44, STAGE_WIDTH - 44),
          isManual: true,
        });
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        onUpdateItem(selectedItem.id, {
          x: clamp(selectedItem.x + step, 44, STAGE_WIDTH - 44),
          isManual: true,
        });
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        onUpdateItem(selectedItem.id, {
          y: clamp(selectedItem.y - step, 48, STAGE_HEIGHT - 54),
          isManual: true,
        });
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        onUpdateItem(selectedItem.id, {
          y: clamp(selectedItem.y + step, 48, STAGE_HEIGHT - 54),
          isManual: true,
        });
      }
    },
    [interactive, onDeleteItem, onSelectItem, onUpdateItem, selectedItem]
  );

  const toolbarPosition = useMemo(() => {
    if (!selectedItem) return null;
    const placeBelow = selectedItem.y < 165;
    const leftPct = clamp((selectedItem.x / STAGE_WIDTH) * 100, 22, 78);
    const rawTop = placeBelow ? selectedItem.y + 88 : selectedItem.y - 98;
    const topPct = clamp((rawTop / STAGE_HEIGHT) * 100, 4, 88);
    return { leftPct, topPct };
  }, [selectedItem]);

  const gizmoBox = selectedItem ? getGizmoBox(selectedItem) : null;

  return (
    <div
      className="relative w-full max-w-[540px] aspect-[4/5] mx-auto select-none outline-none"
      tabIndex={interactive ? 0 : undefined}
      onKeyDown={handleStageKeyDown}
      aria-label="พื้นที่จัดช่อดอกไม้กระดาษ"
    >
      <svg
        ref={assignSvgRef}
        viewBox={`0 0 ${STAGE_WIDTH} ${STAGE_HEIGHT}`}
        width={STAGE_WIDTH}
        height={STAGE_HEIGHT}
        xmlns="http://www.w3.org/2000/svg"
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUpOrCancel}
        onPointerCancel={handlePointerUpOrCancel}
        className="w-full h-full block touch-none overflow-visible"
      >
        <PaperDefs exportSafe={exportSafe} />

        {/* Transparent hit target to deselect when clicking empty paper */}
        <rect
          x={0}
          y={0}
          width={STAGE_WIDTH}
          height={STAGE_HEIGHT}
          fill="transparent"
          onPointerDown={handleBackgroundPointerDown}
        />

        {/* Layer 1: Back paper wrap & inner liner */}
        <g pointerEvents="none">
          <WrapBackSvg wrapStyle={wrapStyle} exportSafe={exportSafe} />
        </g>

        {/* Empty-bouquet helper prompt (excluded from exported postcard) */}
        {interactive && items.length === 0 && (
          <g data-export-exclude="true" pointerEvents="none">
            <ellipse
              cx={300}
              cy={315}
              rx={130}
              ry={92}
              fill="rgba(255, 253, 249, 0.55)"
              stroke="#C9BFA9"
              strokeWidth={2}
              strokeDasharray="7 6"
            />
            <text
              x={300}
              y={308}
              textAnchor="middle"
              fill="#84796E"
              fontSize={16}
              fontFamily="Kanit, sans-serif"
              fontWeight={500}
            >
              ยังไม่มีดอกไม้ในช่อ
            </text>
            <text
              x={300}
              y={334}
              textAnchor="middle"
              fill="#9E9285"
              fontSize={13}
              fontFamily="Kanit, sans-serif"
            >
              เลือกดอกไม้หรือแบบช่อตัวอย่างได้เลย
            </text>
          </g>
        )}

        {/* Layer 2: Flowers & foliage sorted back-to-front */}
        <g>
          {flowers.map((item) => {
            const isSelected = interactive && selectedId === item.id;
            const isHovered = interactive && hoveredId === item.id && !isSelected;
            return (
              <g
                key={item.id}
                transform={`translate(${item.x}, ${item.y}) rotate(${item.angle}) scale(${item.scale})`}
                onPointerDown={(e) => handleItemPointerDown(item, e)}
                onPointerEnter={() => interactive && setHoveredId(item.id)}
                onPointerLeave={() => interactive && setHoveredId((prev) => (prev === item.id ? null : prev))}
                style={{
                  cursor: interactive
                    ? dragState?.id === item.id
                      ? 'grabbing'
                      : 'grab'
                    : 'default',
                  touchAction: 'none',
                }}
              >
                {isHovered && (
                  <circle
                    data-export-exclude="true"
                    cx={0}
                    cy={0}
                    r={44}
                    fill="none"
                    stroke="#C5A987"
                    strokeWidth={1.6}
                    strokeDasharray="4 4"
                    pointerEvents="none"
                  />
                )}
                <BotanicalSvg
                  species={item.assetId as FlowerSpeciesId}
                  colorVariant={item.colorVariant}
                  stemBend={item.stemBend ?? 0}
                  showStem
                  exportSafe={exportSafe}
                />
              </g>
            );
          })}
        </g>

        {/* Layer 3: Front collar wrap & bow/twine */}
        <g pointerEvents="none">
          <WrapFrontSvg wrapStyle={wrapStyle} exportSafe={exportSafe} />
          <TieBowSvg tie={wrapStyle.tie} />
        </g>

        {/* Layer 4: Stickers & Washi tapes above wrap */}
        <g>
          {accents.map((item) => {
            const isSelected = interactive && selectedId === item.id;
            const isHovered = interactive && hoveredId === item.id && !isSelected;
            return (
              <g
                key={item.id}
                transform={`translate(${item.x}, ${item.y}) rotate(${item.angle}) scale(${item.scale})`}
                onPointerDown={(e) => handleItemPointerDown(item, e)}
                onPointerEnter={() => interactive && setHoveredId(item.id)}
                onPointerLeave={() => interactive && setHoveredId((prev) => (prev === item.id ? null : prev))}
                style={{
                  cursor: interactive
                    ? dragState?.id === item.id
                      ? 'grabbing'
                      : 'grab'
                    : 'default',
                  touchAction: 'none',
                }}
              >
                {isHovered && (
                  <rect
                    data-export-exclude="true"
                    x={item.kind === 'washi' ? -62 : -40}
                    y={item.kind === 'washi' ? -20 : -40}
                    width={item.kind === 'washi' ? 124 : 80}
                    height={item.kind === 'washi' ? 40 : 80}
                    rx={8}
                    fill="none"
                    stroke="#C5A987"
                    strokeWidth={1.6}
                    strokeDasharray="4 4"
                    pointerEvents="none"
                  />
                )}
                {item.kind === 'washi' ? (
                  <WashiTapeSvg patternId={item.assetId as WashiPatternId} />
                ) : (
                  <StickerSvg stickerId={item.assetId as StickerId} />
                )}
              </g>
            );
          })}
        </g>

        {/* Layer 5: Selection gizmo overlay (always stripped on PNG export) */}
        {interactive && selectedItem && gizmoBox && (
          <g
            data-export-exclude="true"
            transform={`translate(${selectedItem.x}, ${selectedItem.y}) rotate(${selectedItem.angle})`}
          >
            <rect
              x={-gizmoBox.width / 2}
              y={-gizmoBox.height / 2}
              width={gizmoBox.width}
              height={gizmoBox.height}
              rx={12}
              fill="rgba(255, 253, 249, 0.1)"
              stroke="#8C6239"
              strokeWidth={1.75}
              strokeDasharray="6 4"
              pointerEvents="none"
            />
            {/* Corner craft dots */}
            {[
              [-gizmoBox.width / 2, -gizmoBox.height / 2],
              [gizmoBox.width / 2, -gizmoBox.height / 2],
              [-gizmoBox.width / 2, gizmoBox.height / 2],
              [gizmoBox.width / 2, gizmoBox.height / 2],
            ].map(([cx, cy], idx) => (
              <circle
                key={idx}
                cx={cx}
                cy={cy}
                r={3.5}
                fill="#FFFDF9"
                stroke="#8C6239"
                strokeWidth={1.5}
                pointerEvents="none"
              />
            ))}

            {/* Stem & drag-rotate knob */}
            <line
              x1={0}
              y1={-gizmoBox.height / 2}
              x2={0}
              y2={-gizmoBox.height / 2 - 26}
              stroke="#8C6239"
              strokeWidth={1.75}
              pointerEvents="none"
            />
            <g
              transform={`translate(0, ${-gizmoBox.height / 2 - 32})`}
              onPointerDown={(e) => handleRotateKnobPointerDown(selectedItem, e)}
              style={{ cursor: 'grab', touchAction: 'none' }}
            >
              <circle r={15} fill="transparent" />
              <circle
                r={10.5}
                fill="#FFFDF9"
                stroke="#8C6239"
                strokeWidth={1.8}
              />
              <path
                d="M -4 -1.5 A 4.3 4.3 0 1 1 3.2 2.8"
                fill="none"
                stroke="#8C6239"
                strokeWidth={1.6}
                strokeLinecap="round"
              />
              <path
                d="M 1.2 3.2 L 3.8 3.1 L 3.4 0.5"
                fill="none"
                stroke="#8C6239"
                strokeWidth={1.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          </g>
        )}
      </svg>

      {/* Floating paper manipulation toolbar */}
      {interactive && selectedItem && toolbarPosition && (
        <div
          style={{
            left: `${toolbarPosition.leftPct}%`,
            top: `${toolbarPosition.topPct}%`,
            transform: 'translate(-50%, -50%)',
          }}
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute z-20 flex flex-nowrap items-center gap-0.5 rounded-full border border-[#DDD4C6] bg-[#FFFDF9]/95 px-2 py-1 shadow-[0_3px_0_rgba(58,51,44,0.08),0_8px_18px_rgba(58,51,44,0.12)] backdrop-blur-xs"
        >
          <button
            type="button"
            title="หมุนซ้าย 15°"
            aria-label="หมุนซ้าย 15 องศา"
            onClick={() =>
              onUpdateItem(selectedItem.id, {
                angle: Math.round(normalizeAngle(selectedItem.angle - 15)),
                isManual: true,
              })
            }
            className="rounded-full p-1.5 text-[#3A332C] hover:bg-[#EFEBE1] active:scale-95 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            title="หมุนขวา 15°"
            aria-label="หมุนขวา 15 องศา"
            onClick={() =>
              onUpdateItem(selectedItem.id, {
                angle: Math.round(normalizeAngle(selectedItem.angle + 15)),
                isManual: true,
              })
            }
            className="rounded-full p-1.5 text-[#3A332C] hover:bg-[#EFEBE1] active:scale-95 transition"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>

          <span className="mx-0.5 h-4 w-px bg-[#DDD4C6]" aria-hidden="true" />

          <button
            type="button"
            title="ย่อขนาด"
            aria-label="ย่อขนาด"
            onClick={() =>
              onUpdateItem(selectedItem.id, {
                scale: Number(clamp(selectedItem.scale - 0.1, 0.55, 1.65).toFixed(2)),
                isManual: true,
              })
            }
            className="rounded-full p-1.5 text-[#3A332C] hover:bg-[#EFEBE1] active:scale-95 transition"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            title="ขยายขนาด"
            aria-label="ขยายขนาด"
            onClick={() =>
              onUpdateItem(selectedItem.id, {
                scale: Number(clamp(selectedItem.scale + 0.1, 0.55, 1.65).toFixed(2)),
                isManual: true,
              })
            }
            className="rounded-full p-1.5 text-[#3A332C] hover:bg-[#EFEBE1] active:scale-95 transition"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>

          <span className="mx-0.5 h-4 w-px bg-[#DDD4C6]" aria-hidden="true" />

          <button
            type="button"
            title="ขึ้นหน้า"
            onClick={() => onLayerShift(selectedItem.id, 'up')}
            className="flex items-center gap-0.5 rounded-full px-1.5 py-1 text-[11px] font-medium text-[#3A332C] hover:bg-[#EFEBE1] active:scale-95 transition whitespace-nowrap"
          >
            <ArrowUp className="w-3 h-3" />
            <span className="hidden sm:inline">ขึ้นหน้า</span>
          </button>
          <button
            type="button"
            title="ไปหลัง"
            onClick={() => onLayerShift(selectedItem.id, 'down')}
            className="flex items-center gap-0.5 rounded-full px-1.5 py-1 text-[11px] font-medium text-[#3A332C] hover:bg-[#EFEBE1] active:scale-95 transition whitespace-nowrap"
          >
            <ArrowDown className="w-3 h-3" />
            <span className="hidden sm:inline">ไปหลัง</span>
          </button>

          <span className="mx-0.5 h-4 w-px bg-[#DDD4C6]" aria-hidden="true" />

          <button
            type="button"
            title="ทำซ้ำ"
            onClick={() => onDuplicateItem(selectedItem.id)}
            className="flex items-center gap-0.5 rounded-full px-1.5 py-1 text-[11px] font-medium text-[#3A332C] hover:bg-[#EFEBE1] active:scale-95 transition whitespace-nowrap"
          >
            <Copy className="w-3 h-3" />
            <span className="hidden sm:inline">ทำซ้ำ</span>
          </button>
          <button
            type="button"
            title="ลบ"
            onClick={() => onDeleteItem(selectedItem.id)}
            className="flex items-center gap-0.5 rounded-full px-1.5 py-1 text-[11px] font-medium text-[#B84A39] hover:bg-[#FDF0ED] active:scale-95 transition whitespace-nowrap"
          >
            <Trash2 className="w-3 h-3" />
            <span className="hidden sm:inline">ลบ</span>
          </button>
        </div>
      )}
    </div>
  );
};
