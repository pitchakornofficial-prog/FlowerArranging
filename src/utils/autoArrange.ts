import { nanoid } from 'nanoid';
import { FLOWER_MAP } from '../art/catalog';
import {
  STAGE_WIDTH,
  TIE_ANCHOR_X,
  TIE_ANCHOR_Y,
  type BotanicalRole,
  type BouquetItem,
  type FlowerSpeciesId,
} from '../types/bouquet';

interface RoleBand {
  rMin: number;
  rMax: number;
  angleLimit: number;
  rank: number;
}

const ROLE_BANDS: Record<BotanicalRole, RoleBand> = {
  foliage: { rMin: 245, rMax: 295, angleLimit: 38, rank: 0 },
  secondary: { rMin: 195, rMax: 250, angleLimit: 32, rank: 1 },
  focal: { rMin: 140, rMax: 215, angleLimit: 26, rank: 2 },
};

export interface AutoSlotResult {
  x: number;
  y: number;
  angle: number;
  stemBend: number;
  zIndex: number;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function getFlowerRole(item: BouquetItem): BotanicalRole {
  const spec = FLOWER_MAP[item.assetId as FlowerSpeciesId];
  return spec ? spec.role : 'secondary';
}

function getPolarAngleDeg(x: number, y: number): number {
  const dx = x - TIE_ANCHOR_X;
  const dy = Math.max(20, TIE_ANCHOR_Y - y);
  return (Math.atan2(dx, dy) * 180) / Math.PI;
}

function seededUnit(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function polarToCartesian(thetaDeg: number, radius: number): { x: number; y: number } {
  const rad = degToRad(thetaDeg);
  const rawX = TIE_ANCHOR_X + radius * Math.sin(rad);
  const rawY = TIE_ANCHOR_Y - radius * Math.cos(rad);
  return {
    x: Math.round(clamp(rawX, 68, STAGE_WIDTH - 68)),
    y: Math.round(clamp(rawY, 76, 422)),
  };
}

function pickBestRadius(
  thetaDeg: number,
  band: RoleBand,
  existingFlowers: BouquetItem[],
  preferredRatio = 0.52
): number {
  const rad = degToRad(thetaDeg);
  // Keep blossoms above the front collar lip (y <= 422)
  const collarSafeMinR = Math.ceil((TIE_ANCHOR_Y - 422) / Math.max(0.65, Math.cos(rad)));
  const effMin = Math.min(band.rMax, Math.max(band.rMin, collarSafeMinR));
  const effMax = band.rMax;

  const candidates = [0, 0.25, 0.5, 0.75, 1].map(
    (t) => effMin + (effMax - effMin) * t
  );
  const preferredR = effMin + (effMax - effMin) * clamp(preferredRatio, 0, 1);

  let bestR = preferredR;
  let bestScore = -Infinity;

  for (const r of candidates) {
    const pos = polarToCartesian(thetaDeg, r);
    let minDist = Infinity;
    for (const f of existingFlowers) {
      const dist = Math.hypot(pos.x - f.x, pos.y - f.y);
      if (dist < minDist) {
        minDist = dist;
      }
    }
    const distanceReward = existingFlowers.length === 0 ? 100 : Math.min(minDist, 95);
    const domeAffinity = 12 - Math.abs(r - preferredR) * 0.12;
    const score = distanceReward + domeAffinity;
    if (score > bestScore) {
      bestScore = score;
      bestR = r;
    }
  }

  return bestR;
}

export function computeAutoSlot(
  existingItems: BouquetItem[],
  role: BotanicalRole,
  indexOffset = 0
): AutoSlotResult {
  const band = ROLE_BANDS[role];
  const existingFlowers = existingItems.filter((item) => item.kind === 'flower');
  const sameRoleFlowers = existingFlowers.filter((item) => getFlowerRole(item) === role);

  const referenceFlowers =
    sameRoleFlowers.length >= 2 ? sameRoleFlowers : existingFlowers;

  let chosenTheta = 0;

  if (referenceFlowers.length === 0) {
    if (role === 'foliage') {
      chosenTheta = indexOffset % 2 === 0 ? -24 : 24;
    } else if (role === 'secondary') {
      const offsets = [0, -18, 18, -28, 28];
      chosenTheta = offsets[Math.abs(indexOffset) % offsets.length];
    } else {
      const offsets = [0, -12, 12, -22, 22];
      chosenTheta = offsets[Math.abs(indexOffset) % offsets.length];
    }
  } else {
    const occupiedAngles = referenceFlowers
      .map((f) => clamp(getPolarAngleDeg(f.x, f.y), -band.angleLimit, band.angleLimit))
      .sort((a, b) => a - b);

    const guardPad = role === 'foliage' ? 10 : 8;
    const boundaries = [-band.angleLimit - guardPad, ...occupiedAngles, band.angleLimit + guardPad];

    let bestMid = 0;
    let bestScore = -Infinity;

    for (let i = 0; i < boundaries.length - 1; i += 1) {
      const left = boundaries[i];
      const right = boundaries[i + 1];
      const width = right - left;
      const mid = clamp((left + right) / 2, -band.angleLimit, band.angleLimit);

      // Prefer wide unoccupied angular gaps; gently balance center vs outer by role
      const roleShapeBias =
        role === 'foliage'
          ? Math.abs(mid) * 0.14
          : role === 'focal'
            ? -Math.abs(mid) * 0.14
            : -Math.abs(mid) * 0.04;

      // Extra tiny tie-breaker from indexOffset so repeated additions alternate cleanly
      const parityBias =
        ((indexOffset % 2 === 0 && mid >= 0) || (indexOffset % 2 !== 0 && mid <= 0))
          ? 0.25
          : 0;

      // Also check clearance against ALL flowers near this angle
      let nearestOtherAngle = 45;
      for (const f of existingFlowers) {
        const diff = Math.abs(getPolarAngleDeg(f.x, f.y) - mid);
        if (diff < nearestOtherAngle) nearestOtherAngle = diff;
      }

      const score = width + roleShapeBias + parityBias + nearestOtherAngle * 0.15;
      if (score > bestScore) {
        bestScore = score;
        bestMid = mid;
      }
    }

    chosenTheta = bestMid;
  }

  // Natural dome profile: center slightly higher on secondary/foliage, rich front depth on focal
  const angleRatio = Math.abs(chosenTheta) / band.angleLimit;
  const preferredRatio =
    role === 'focal'
      ? 0.56 - angleRatio * 0.22
      : role === 'secondary'
        ? 0.65 - angleRatio * 0.28
        : 0.72 - angleRatio * 0.34;

  const chosenRadius = pickBestRadius(chosenTheta, band, existingFlowers, preferredRatio);
  const { x, y } = polarToCartesian(chosenTheta, chosenRadius);

  const angle = Math.round(clamp(chosenTheta * 0.78, -36, 36));
  const stemBend = Math.round(clamp(-chosenTheta * 0.34, -20, 20));
  const zIndex = Math.max(
    1,
    10 + band.rank * 25 + Math.round((y / 450) * 20)
  );

  return { x, y, angle, stemBend, zIndex };
}

function assignBackToFrontZIndex(flowers: BouquetItem[]): BouquetItem[] {
  const ordered = flowers
    .slice()
    .sort((a, b) => {
      const rankDiff = ROLE_BANDS[getFlowerRole(a)].rank - ROLE_BANDS[getFlowerRole(b)].rank;
      if (rankDiff !== 0) return rankDiff;
      return a.y - b.y;
    });

  const zMap = new Map<string, number>();
  ordered.forEach((item, idx) => {
    zMap.set(item.id, 10 + idx * 2);
  });

  return flowers.map((item) => ({
    ...item,
    zIndex: zMap.get(item.id) ?? item.zIndex,
  }));
}

export function autoArrangeItems(
  items: BouquetItem[],
  seed = 1,
  forceAll = false
): BouquetItem[] {
  const flowers = items.filter((item) => item.kind === 'flower');
  const accents = items.filter((item) => item.kind !== 'flower');

  if (flowers.length === 0) {
    return accents.map((item, idx) => ({
      ...item,
      zIndex: Math.max(100, item.zIndex || 100 + idx),
    }));
  }

  let arrangedFlowers: BouquetItem[];

  if (!forceAll) {
    const manualFlowers = flowers.filter((item) => item.isManual);
    const autoFlowers = flowers.filter((item) => !item.isManual);

    const roleOrder: BotanicalRole[] = ['foliage', 'secondary', 'focal'];
    const sortedAuto = autoFlowers.slice().sort((a, b) => {
      const rankDiff = ROLE_BANDS[getFlowerRole(a)].rank - ROLE_BANDS[getFlowerRole(b)].rank;
      if (rankDiff !== 0) return rankDiff;
      return a.id.localeCompare(b.id);
    });

    const placed: BouquetItem[] = [...manualFlowers];
    const arrangedAuto: BouquetItem[] = [];

    sortedAuto.forEach((item, idx) => {
      const role = getFlowerRole(item);
      const slot = computeAutoSlot(placed, role, idx + seed);
      const jitterDeg = (seededUnit(seed * 31 + idx * 17) - 0.5) * 4;
      const updated: BouquetItem = {
        ...item,
        x: slot.x,
        y: slot.y,
        angle: Math.round(clamp(slot.angle + jitterDeg, -38, 38)),
        stemBend: slot.stemBend,
        zIndex: slot.zIndex,
        isManual: false,
      };
      placed.push(updated);
      arrangedAuto.push(updated);
    });

    // Harmonize zIndex back-to-front across auto-arranged flowers while preserving manual ones
    const allSorted = assignBackToFrontZIndex([...manualFlowers, ...arrangedAuto]);
    const manualIds = new Set(manualFlowers.map((m) => m.id));
    arrangedFlowers = allSorted.map((f) => {
      if (manualIds.has(f.id)) {
        const orig = manualFlowers.find((m) => m.id === f.id);
        return orig ?? f;
      }
      return f;
    });

    // Ensure role order array isn't unused
    void roleOrder;
  } else {
    const roles: BotanicalRole[] = ['foliage', 'secondary', 'focal'];
    const grouped: Record<BotanicalRole, BouquetItem[]> = {
      foliage: [],
      secondary: [],
      focal: [],
    };

    for (const flower of flowers) {
      grouped[getFlowerRole(flower)].push({ ...flower, isManual: false });
    }

    const laidOut: BouquetItem[] = [];

    for (const role of roles) {
      const group = grouped[role];
      const count = group.length;
      if (count === 0) continue;

      const band = ROLE_BANDS[role];
      // Deterministic slight shuffle order based on seed so repeated clicks re-harmonize naturally
      const orderedGroup = group
        .slice()
        .sort((a, b) => {
          const ka = seededUnit(seed * 19 + a.id.charCodeAt(0) + a.assetId.length);
          const kb = seededUnit(seed * 19 + b.id.charCodeAt(0) + b.assetId.length);
          return seed === 1 ? a.id.localeCompare(b.id) : ka - kb;
        });

      const span =
        count === 1
          ? 0
          : Math.min(
              band.angleLimit,
              role === 'foliage'
                ? 16 + count * 6.5
                : role === 'secondary'
                  ? 13 + count * 5.2
                  : 10 + count * 5.0
            );

      orderedGroup.forEach((item, idx) => {
        const baseTheta =
          count === 1
            ? (seededUnit(seed * 7 + band.rank) - 0.5) * 10
            : -span + (2 * span * idx) / (count - 1);
        const thetaJitter = (seededUnit(seed * 41 + idx * 13 + band.rank * 7) - 0.5) * 5.5;
        const theta = clamp(baseTheta + thetaJitter, -band.angleLimit, band.angleLimit);

        // Dome profile + alternating depth step so blossoms never collide horizontally
        const domeCurve = Math.cos(degToRad(theta * 1.4));
        const depthStep = count > 2 ? (idx % 2 === 0 ? 0.14 : -0.14) : 0;
        const seedStep = (seededUnit(seed * 53 + idx * 11 + band.rank * 3) - 0.5) * 0.14;
        const preferredRatio = clamp(0.44 + domeCurve * 0.28 + depthStep + seedStep, 0.08, 0.94);

        const radius = pickBestRadius(theta, band, laidOut, preferredRatio);
        const { x, y } = polarToCartesian(theta, radius);

        const angleJitter = (seededUnit(seed * 67 + idx * 23) - 0.5) * 6;
        const angle = Math.round(clamp(theta * 0.78 + angleJitter, -38, 38));
        const stemBend = Math.round(clamp(-theta * 0.34, -20, 20));

        laidOut.push({
          ...item,
          x,
          y,
          angle,
          stemBend,
          isManual: false,
        });
      });
    }

    arrangedFlowers = assignBackToFrontZIndex(laidOut);
  }

  // Keep stickers & washi tapes preserved cleanly above the wrap front
  const preservedAccents = accents
    .slice()
    .sort((a, b) => a.zIndex - b.zIndex)
    .map((item, idx) => ({
      ...item,
      zIndex: Math.max(100 + idx, item.zIndex),
    }));

  return [...arrangedFlowers, ...preservedAccents];
}

export function createFlowerItem(
  species: FlowerSpeciesId,
  colorVariant: string,
  existingItems: BouquetItem[]
): BouquetItem {
  const spec = FLOWER_MAP[species];
  const role: BotanicalRole = spec ? spec.role : 'secondary';
  const defaultVariant = spec?.variants[0]?.id ?? 'default';
  const resolvedVariant =
    spec?.variants.some((v) => v.id === colorVariant) ? colorVariant : defaultVariant;

  const flowerCount = existingItems.filter((item) => item.kind === 'flower').length;
  const slot = computeAutoSlot(existingItems, role, flowerCount);

  return {
    id: `item-${nanoid(8)}`,
    kind: 'flower',
    assetId: species,
    colorVariant: resolvedVariant,
    x: slot.x,
    y: slot.y,
    scale: spec?.defaultScale ?? 1,
    angle: slot.angle,
    zIndex: slot.zIndex,
    stemBend: slot.stemBend,
    isManual: false,
  };
}

export function createAccentItem(
  kind: 'sticker' | 'washi',
  assetId: string,
  existingItems: BouquetItem[]
): BouquetItem {
  const accents = existingItems.filter((item) => item.kind !== 'flower');
  const idx = accents.length;
  const maxAccentZ = accents.reduce((max, item) => Math.max(max, item.zIndex), 99);

  if (kind === 'washi') {
    const offsets = [
      { x: 300, y: 505, angle: -8 },
      { x: 256, y: 472, angle: -18 },
      { x: 344, y: 474, angle: 16 },
      { x: 338, y: 616, angle: -24 },
    ];
    const spot = offsets[idx % offsets.length];
    return {
      id: `item-${nanoid(8)}`,
      kind: 'washi',
      assetId,
      colorVariant: 'default',
      x: spot.x,
      y: spot.y,
      scale: 0.9,
      angle: spot.angle,
      zIndex: maxAccentZ + 1,
      isManual: true,
    };
  }

  const stickerOffsets = [
    { x: 248, y: 520, angle: -10 },
    { x: 352, y: 518, angle: 11 },
    { x: 300, y: 472, angle: 4 },
    { x: 235, y: 458, angle: -14 },
    { x: 365, y: 460, angle: 14 },
  ];
  const spot = stickerOffsets[idx % stickerOffsets.length];
  return {
    id: `item-${nanoid(8)}`,
    kind: 'sticker',
    assetId,
    colorVariant: 'default',
    x: spot.x,
    y: spot.y,
    scale: 0.92,
    angle: spot.angle,
    zIndex: maxAccentZ + 1,
    isManual: true,
  };
}
