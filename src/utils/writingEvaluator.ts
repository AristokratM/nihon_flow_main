import { MasteryLevel } from '../types';

export interface WritingEvaluationResult {
  score: number; // 0..100
  coveragePercent: number; // 0..100
  outsidePenaltyPercent: number; // 0..100
  tier: 'retry' | 'good' | 'great';
  mastery: MasteryLevel;
}

const EVAL_SIZE = 120;
const GLYPH_FONT_SCALE = 0.66; // ~158px on a 240px canvas — large, clear reference glyph

function getJapaneseFontFamily(): string {
  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    const probe = document.createElement('span');
    probe.className = 'font-jp';
    probe.style.position = 'absolute';
    probe.style.visibility = 'hidden';
    document.body.appendChild(probe);
    const computed = window.getComputedStyle(probe).fontFamily;
    document.body.removeChild(probe);
    if (computed) return computed;
  }
  return '"Noto Sans JP", "Hiragino Sans", "Yu Gothic", sans-serif';
}

/**
 * Renders a Japanese reference character centered optically inside a square canvas context.
 * Shared by the guide layer, post-check overlay, and invisible evaluation mask so alignment is 1:1.
 */
export function drawCenteredReferenceGlyph(
  ctx: CanvasRenderingContext2D,
  character: string,
  size: number,
  fillStyle: string
): void {
  const fontSize = Math.round(size * GLYPH_FONT_SCALE);
  const fontFamily = getJapaneseFontFamily();

  ctx.save();
  ctx.font = `700 ${fontSize}px ${fontFamily}`;
  ctx.fillStyle = fillStyle;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const metrics = ctx.measureText(character);
  let x = size / 2;
  let y = size / 2;

  if (
    typeof metrics.actualBoundingBoxAscent === 'number' &&
    typeof metrics.actualBoundingBoxDescent === 'number' &&
    metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent > 0
  ) {
    y = size / 2 + (metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2;
  }

  if (
    typeof metrics.actualBoundingBoxLeft === 'number' &&
    typeof metrics.actualBoundingBoxRight === 'number' &&
    metrics.actualBoundingBoxLeft + metrics.actualBoundingBoxRight > 0
  ) {
    x = size / 2 + (metrics.actualBoundingBoxLeft - metrics.actualBoundingBoxRight) / 2;
  }

  ctx.fillText(character, x, y);
  ctx.restore();
}

/**
 * Fast binary morphological dilation with a circular structuring element.
 */
function dilateMask(mask: Uint8Array, size: number, radius: number): Uint8Array {
  const out = new Uint8Array(size * size);
  const offsets: Array<[number, number]> = [];
  const r2 = radius * radius;

  for (let dy = -radius; dy <= radius; dy++) {
    for (let dx = -radius; dx <= radius; dx++) {
      if (dx * dx + dy * dy <= r2) {
        offsets.push([dx, dy]);
      }
    }
  }

  for (let y = 0; y < size; y++) {
    const rowOffset = y * size;
    for (let x = 0; x < size; x++) {
      if (!mask[rowOffset + x]) continue;
      for (let i = 0; i < offsets.length; i++) {
        const nx = x + offsets[i][0];
        const ny = y + offsets[i][1];
        if (nx >= 0 && nx < size && ny >= 0 && ny < size) {
          out[ny * size + nx] = 1;
        }
      }
    }
  }

  return out;
}

/**
 * Evaluates a user's drawn canvas against an invisible reference mask of `character`.
 * Computes contour coverage (recall), alignment precision, and a penalty for strokes
 * drawn far outside the reference glyph.
 */
export function evaluateUserDrawing(
  userCanvas: HTMLCanvasElement,
  character: string
): WritingEvaluationResult {
  const refCanvas = document.createElement('canvas');
  refCanvas.width = EVAL_SIZE;
  refCanvas.height = EVAL_SIZE;
  const refCtx = refCanvas.getContext('2d', { willReadFrequently: true });

  const sampleCanvas = document.createElement('canvas');
  sampleCanvas.width = EVAL_SIZE;
  sampleCanvas.height = EVAL_SIZE;
  const sampleCtx = sampleCanvas.getContext('2d', { willReadFrequently: true });

  if (!refCtx || !sampleCtx) {
    return {
      score: 0,
      coveragePercent: 0,
      outsidePenaltyPercent: 0,
      tier: 'retry',
      mastery: 1,
    };
  }

  // 1. Render invisible reference mask
  drawCenteredReferenceGlyph(refCtx, character, EVAL_SIZE, '#000000');

  // 2. Downsample user's drawing canvas to match evaluation grid
  sampleCtx.drawImage(userCanvas, 0, 0, EVAL_SIZE, EVAL_SIZE);

  const refData = refCtx.getImageData(0, 0, EVAL_SIZE, EVAL_SIZE).data;
  const userData = sampleCtx.getImageData(0, 0, EVAL_SIZE, EVAL_SIZE).data;

  const totalPixels = EVAL_SIZE * EVAL_SIZE;
  const refCore = new Uint8Array(totalPixels);
  const userCore = new Uint8Array(totalPixels);

  let refCount = 0;
  let userCount = 0;

  for (let i = 0; i < totalPixels; i++) {
    const alphaIdx = i * 4 + 3;
    if (refData[alphaIdx] >= 36) {
      refCore[i] = 1;
      refCount++;
    }
    if (userData[alphaIdx] >= 28) {
      userCore[i] = 1;
      userCount++;
    }
  }

  if (refCount === 0 || userCount === 0) {
    return {
      score: 0,
      coveragePercent: 0,
      outsidePenaltyPercent: 0,
      tier: 'retry',
      mastery: 1,
    };
  }

  // 3. Build handwriting tolerance corridors (in 120x120 coordinates; 1px = 2px on 240x240 pad)
  const userDilated = dilateMask(userCore, EVAL_SIZE, 3); // 6px tolerance for covering reference
  const refNear = dilateMask(refCore, EVAL_SIZE, 4); // 8px corridor for in-bounds user ink
  const refFar = dilateMask(refCore, EVAL_SIZE, 7); // 14px outer boundary; beyond this is strongly outside

  let coveredRef = 0;
  let userInsideNear = 0;
  let userFarOutside = 0;

  for (let i = 0; i < totalPixels; i++) {
    if (refCore[i] && userDilated[i]) {
      coveredRef++;
    }
    if (userCore[i]) {
      if (refNear[i]) {
        userInsideNear++;
      }
      if (!refFar[i]) {
        userFarOutside++;
      }
    }
  }

  const coverage = coveredRef / refCount;
  const precision = userInsideNear / userCount;
  const farOutsideRatio = userFarOutside / userCount;

  // F-beta score slightly favoring full contour coverage (beta = 1.35)
  const betaSq = 1.35 * 1.35;
  const denom = betaSq * precision + coverage;
  const fScore = denom > 0 ? ((1 + betaSq) * precision * coverage) / denom : 0;

  // Penalty for lines strongly outside the reference glyph
  const outsidePenalty = farOutsideRatio * 0.55;

  // Guard against tiny accidental dots
  const minReasonableInk = Math.max(20, refCount * 0.14);
  const inkScale = Math.min(1, userCount / minReasonableInk);

  const combined = Math.max(0, Math.min(1, (fScore - outsidePenalty) * inkScale));
  const score = Math.round(combined * 100);

  let tier: 'retry' | 'good' | 'great';
  let mastery: MasteryLevel;
  if (score >= 75) {
    tier = 'great';
    mastery = 3;
  } else if (score >= 50) {
    tier = 'good';
    mastery = 2;
  } else {
    tier = 'retry';
    mastery = 1;
  }

  return {
    score,
    coveragePercent: Math.round(coverage * 100),
    outsidePenaltyPercent: Math.round(farOutsideRatio * 100),
    tier,
    mastery,
  };
}
