import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Eraser,
  Eye,
  EyeOff,
  PenTool,
  RotateCcw,
} from 'lucide-react';
import { AppLanguage, MasteryLevel } from '../types';
import { masteryToPercent } from '../utils/cloudProgress';
import { useTranslation } from '../utils/i18n';
import {
  drawCenteredReferenceGlyph,
  evaluateUserDrawing,
  WritingEvaluationResult,
} from '../utils/writingEvaluator';

const PAD_SIZE = 240;
const DPR_SCALE = 2;

interface WritingCanvasPadProps {
  character: string;
  expectedStrokes?: number;
  writingMastery: MasteryLevel;
  writingReviewsCount: number;
  onCompleteWriting: (ratedMastery: MasteryLevel) => void;
  onNextCharacter?: () => void;
  lang: AppLanguage;
}

export const WritingCanvasPad: React.FC<WritingCanvasPadProps> = ({
  character,
  expectedStrokes,
  writingMastery,
  writingReviewsCount,
  onCompleteWriting,
  onNextCharacter,
  lang,
}) => {
  const { t } = useTranslation(lang);
  const isUk = lang === 'uk';

  const drawCanvasRef = useRef<HTMLCanvasElement>(null);
  const guideCanvasRef = useRef<HTMLCanvasElement>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement>(null);

  const [isDrawing, setIsDrawing] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);
  const [drawnStrokes, setDrawnStrokes] = useState(0);
  const [showGuideChar, setShowGuideChar] = useState(true);
  const [evaluation, setEvaluation] = useState<WritingEvaluationResult | null>(null);
  const [showCheckOverlay, setShowCheckOverlay] = useState(true);
  const [justSaved, setJustSaved] = useState(false);

  const writingPercent = masteryToPercent(writingMastery);

  // Initialize and reset the drawing canvas whenever character changes
  useEffect(() => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = PAD_SIZE * DPR_SCALE;
    canvas.height = PAD_SIZE * DPR_SCALE;
    canvas.style.width = `${PAD_SIZE}px`;
    canvas.style.height = `${PAD_SIZE}px`;
    ctx.setTransform(DPR_SCALE, 0, 0, DPR_SCALE, 0, 0);
    ctx.clearRect(0, 0, PAD_SIZE, PAD_SIZE);

    setIsDrawing(false);
    setHasDrawn(false);
    setDrawnStrokes(0);
    setEvaluation(null);
    setJustSaved(false);
    setShowCheckOverlay(true);
  }, [character]);

  // Render faint tracing guide using the exact same centered glyph math as evaluation
  useEffect(() => {
    const canvas = guideCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = PAD_SIZE * DPR_SCALE;
    canvas.height = PAD_SIZE * DPR_SCALE;
    canvas.style.width = `${PAD_SIZE}px`;
    canvas.style.height = `${PAD_SIZE}px`;
    ctx.setTransform(DPR_SCALE, 0, 0, DPR_SCALE, 0, 0);
    ctx.clearRect(0, 0, PAD_SIZE, PAD_SIZE);

    if (!showGuideChar) return;

    const isDark =
      typeof document !== 'undefined' && document.documentElement.classList.contains('dark');
    const guideColor = isDark ? 'rgba(168, 162, 158, 0.22)' : 'rgba(120, 113, 108, 0.22)';
    drawCenteredReferenceGlyph(ctx, character, PAD_SIZE, guideColor);
  }, [character, showGuideChar]);

  // Render semi-transparent reference overlay over user's drawing for self-check
  useEffect(() => {
    const canvas = overlayCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = PAD_SIZE * DPR_SCALE;
    canvas.height = PAD_SIZE * DPR_SCALE;
    canvas.style.width = `${PAD_SIZE}px`;
    canvas.style.height = `${PAD_SIZE}px`;
    ctx.setTransform(DPR_SCALE, 0, 0, DPR_SCALE, 0, 0);
    ctx.clearRect(0, 0, PAD_SIZE, PAD_SIZE);

    if (!evaluation || !showCheckOverlay) return;

    const overlayColor =
      evaluation.tier === 'great'
        ? 'rgba(16, 185, 129, 0.34)'
        : evaluation.tier === 'good'
          ? 'rgba(245, 158, 11, 0.34)'
          : 'rgba(14, 165, 233, 0.36)';

    drawCenteredReferenceGlyph(ctx, character, PAD_SIZE, overlayColor);
  }, [character, evaluation, showCheckOverlay]);

  const clearCanvas = () => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, PAD_SIZE, PAD_SIZE);

    setIsDrawing(false);
    setHasDrawn(false);
    setDrawnStrokes(0);
    setEvaluation(null);
    setJustSaved(false);
  };

  const getPoint = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>,
    canvas: HTMLCanvasElement
  ) => {
    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  };

  const startDrawing = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    setIsDrawing(true);
    setHasDrawn(true);
    setEvaluation(null);
    setJustSaved(false);
    setDrawnStrokes((prev) => prev + 1);

    const { x, y } = getPoint(e, canvas);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#e11d48';
    ctx.fillStyle = '#e11d48';

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 0.01, y + 0.01);
    ctx.stroke();
  };

  const draw = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    if (!isDrawing) return;
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { x, y } = getPoint(e, canvas);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  // Evaluates similarity against the invisible reference mask ONLY — does NOT save progress
  const handleCheckDrawing = () => {
    const canvas = drawCanvasRef.current;
    if (!canvas || !hasDrawn) return;

    const result = evaluateUserDrawing(canvas, character);
    setEvaluation(result);
    setShowCheckOverlay(true);
  };

  // Progress is persisted ONLY when the user explicitly clicks one of the 3 rating buttons
  const handleRateAttempt = (rating: MasteryLevel) => {
    if (!hasDrawn) return;
    onCompleteWriting(rating);
    setJustSaved(true);
  };

  const getScoreTone = (tier: WritingEvaluationResult['tier']) => {
    if (tier === 'great') {
      return {
        box: 'bg-emerald-50/80 dark:bg-emerald-950/40 border-emerald-200/80 dark:border-emerald-900/70 text-emerald-800 dark:text-emerald-200',
        value: 'text-emerald-600 dark:text-emerald-400',
      };
    }
    if (tier === 'good') {
      return {
        box: 'bg-amber-50/80 dark:bg-amber-950/35 border-amber-200/80 dark:border-amber-900/70 text-amber-800 dark:text-amber-200',
        value: 'text-amber-600 dark:text-amber-400',
      };
    }
    return {
      box: 'bg-rose-50/80 dark:bg-rose-950/35 border-rose-200/80 dark:border-rose-900/70 text-rose-800 dark:text-rose-200',
      value: 'text-rose-600 dark:text-rose-400',
    };
  };

  const suggestedMastery: MasteryLevel | null = evaluation ? evaluation.mastery : null;

  return (
    <div className="flex flex-col items-center w-full">
      {/* Compact Writing Header */}
      <div className="w-full flex items-center justify-between text-xs text-stone-500 dark:text-stone-400 mb-2">
        <span className="font-semibold text-stone-700 dark:text-stone-300 flex items-center gap-1.5">
          <PenTool className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
          <span>{t('kanjiDrawPad')}</span>
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowGuideChar((prev) => !prev)}
            className={`text-[11px] px-2 py-0.5 rounded transition-colors cursor-pointer ${
              showGuideChar
                ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300 font-medium'
                : 'text-stone-500 hover:text-stone-700 dark:hover:text-stone-300'
            }`}
          >
            {showGuideChar ? t('kanjiGuideOn') : t('kanjiGuideOff')}
          </button>
          <button
            type="button"
            onClick={clearCanvas}
            className="text-[11px] text-stone-500 hover:text-rose-600 dark:hover:text-rose-400 flex items-center gap-1 cursor-pointer"
          >
            <Eraser className="w-3 h-3" />
            <span>{t('kanjiClear')}</span>
          </button>
        </div>
      </div>

      {/* Layered Canvas Box: Crosshair Grid -> Faint Guide -> Pure User Ink -> Check Overlay */}
      <div className="relative w-[240px] h-[240px] rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-950 overflow-hidden shadow-inner touch-none flex items-center justify-center">
        {/* Background Crosshair Guide Grid */}
        <svg
          aria-hidden="true"
          viewBox="0 0 240 240"
          className="absolute inset-0 w-full h-full pointer-events-none text-stone-200 dark:text-stone-800"
        >
          <line
            x1="120"
            y1="0"
            x2="120"
            y2="240"
            stroke="currentColor"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
          <line
            x1="0"
            y1="120"
            x2="240"
            y2="120"
            stroke="currentColor"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
        </svg>

        {/* Faint Tracing Guide Canvas (1:1 aligned with evaluation mask) */}
        <canvas
          ref={guideCanvasRef}
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
        />

        {/* Pure User Drawing Canvas (no grid noise) */}
        <canvas
          ref={drawCanvasRef}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          className="relative z-10 cursor-crosshair"
        />

        {/* Post-Check Semi-Transparent Reference Overlay */}
        <canvas
          ref={overlayCanvasRef}
          aria-hidden="true"
          className="absolute inset-0 z-20 pointer-events-none"
        />
      </div>

      {/* Stroke Counter & Current Writing Progress */}
      <div className="w-[240px] flex items-center justify-between text-[11px] text-stone-500 dark:text-stone-400 mt-2.5">
        <span className="tabular-nums">
          {expectedStrokes
            ? `${isUk ? 'Рисок' : 'Strokes'}: ${drawnStrokes} / ${expectedStrokes}`
            : `${isUk ? 'Рисок' : 'Strokes'}: ${drawnStrokes}`}
        </span>
        <span className="tabular-nums font-medium text-stone-700 dark:text-stone-300">
          {isUk ? 'Написання' : 'Writing'}: {writingPercent}%
          {writingReviewsCount > 0 ? ` (${writingReviewsCount})` : ''}
        </span>
      </div>

      {/* Thin Writing Mastery Bar */}
      <div className="w-[240px] h-1 bg-stone-200/80 dark:bg-stone-800 rounded-full overflow-hidden mt-1.5">
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            writingPercent === 100
              ? 'bg-emerald-500'
              : 'bg-rose-600 dark:bg-rose-500'
          }`}
          style={{ width: `${writingPercent}%` }}
        />
      </div>

      {/* Check Button OR Similarity Score Bar (never saves on its own) */}
      {hasDrawn && !justSaved && (
        <div className="w-[240px] mt-3">
          {evaluation ? (() => {
            const tone = getScoreTone(evaluation.tier);
            return (
              <div
                className={`px-3 py-1.5 rounded-xl border flex items-center justify-between gap-2 text-xs ${tone.box}`}
              >
                <span className="font-medium tabular-nums">
                  {isUk ? 'Схожість' : 'Similarity'}:{' '}
                  <strong className={`font-bold ${tone.value}`}>
                    {evaluation.score}%
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={() => setShowCheckOverlay((prev) => !prev)}
                  className="inline-flex items-center gap-1 text-[11px] font-medium opacity-80 hover:opacity-100 cursor-pointer shrink-0"
                  title={
                    isUk
                      ? 'Показати або сховати еталон поверх малюнка'
                      : 'Toggle reference overlay'
                  }
                >
                  {showCheckOverlay ? (
                    <Eye className="w-3.5 h-3.5" />
                  ) : (
                    <EyeOff className="w-3.5 h-3.5" />
                  )}
                  <span>{isUk ? 'Еталон' : 'Ref'}</span>
                </button>
              </div>
            );
          })() : (
            <button
              type="button"
              onClick={handleCheckDrawing}
              className="w-full py-1.5 px-3 rounded-xl text-xs font-medium border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 hover:bg-stone-50 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-200 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
              <span>{isUk ? 'Перевірити' : 'Check'}</span>
            </button>
          )}
        </div>
      )}

      {/* Self-Assessment Buttons (Final decision always belongs to the user; ONLY these save progress) */}
      <div className="w-[240px] mt-2.5">
        {justSaved ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/80 dark:border-emerald-900/60 text-xs text-emerald-700 dark:text-emerald-300">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Check className="w-3.5 h-3.5 shrink-0" />
                <span>{isUk ? 'Спробу збережено' : 'Attempt saved'}</span>
              </span>
              <button
                type="button"
                onClick={clearCanvas}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-800 dark:text-emerald-200 hover:underline cursor-pointer shrink-0"
              >
                <RotateCcw className="w-3 h-3" />
                <span>{isUk ? 'Ще раз' : 'Again'}</span>
              </button>
            </div>
            {onNextCharacter && (
              <button
                type="button"
                onClick={onNextCharacter}
                className="w-full py-1.5 px-3 rounded-xl text-xs font-semibold border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 hover:bg-stone-50 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-200 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>{isUk ? 'Наступний знак' : 'Next character'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        ) : hasDrawn ? (
          <div className="space-y-1.5">
            <p className="text-[11px] text-center text-stone-500 dark:text-stone-400">
              {isUk ? 'Оцініть себе, щоб зберегти:' : 'Rate your attempt to save:'}
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {/* Button 1: Hard (suggested for 0–49%) */}
              <button
                type="button"
                onClick={() => handleRateAttempt(1)}
                className={`py-1.5 px-2 rounded-lg text-[11px] font-medium transition-all cursor-pointer border ${
                  suggestedMastery === 1
                    ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-200 border-rose-400 dark:border-rose-500 ring-2 ring-rose-500/25 font-semibold'
                    : 'bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-200 border-transparent'
                }`}
              >
                {isUk ? 'Складно' : 'Hard'}
              </button>

              {/* Button 2: Good (suggested for 50–74%) */}
              <button
                type="button"
                onClick={() => handleRateAttempt(2)}
                className={`py-1.5 px-2 rounded-lg text-[11px] font-medium transition-all cursor-pointer border ${
                  suggestedMastery === 2
                    ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200 border-amber-400 dark:border-amber-500 ring-2 ring-amber-500/25 font-semibold'
                    : 'bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-200 border-transparent'
                }`}
              >
                {isUk ? 'Добре' : 'Good'}
              </button>

              {/* Button 3: Easy / Confident (suggested for 75%+) */}
              <button
                type="button"
                onClick={() => handleRateAttempt(3)}
                className={`py-1.5 px-2 rounded-lg text-[11px] font-medium transition-all cursor-pointer border ${
                  suggestedMastery === 3
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 border-emerald-500 dark:border-emerald-400 ring-2 ring-emerald-500/25 font-semibold'
                    : 'bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-200 border-transparent'
                }`}
              >
                {isUk ? 'Впевнено' : 'Easy'}
              </button>
            </div>
          </div>
        ) : (
          <p className="text-[11px] text-stone-400 dark:text-stone-500 text-center py-1">
            {isUk ? 'Намалюйте знак на полотні, щоб перевірити й оцінити' : 'Draw the character above to check and rate'}
          </p>
        )}
      </div>
    </div>
  );
};
