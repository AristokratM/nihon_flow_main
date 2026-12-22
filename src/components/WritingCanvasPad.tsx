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

    drawCenteredReferenceGlyph(ctx, character, PAD_SIZE, 'rgba(92, 107, 99, 0.24)');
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
        ? 'rgba(66, 168, 110, 0.34)'
        : evaluation.tier === 'good'
          ? 'rgba(45, 138, 120, 0.34)'
          : 'rgba(217, 75, 61, 0.34)';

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
    ctx.strokeStyle = '#1F2924';
    ctx.fillStyle = '#1F2924';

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
        box: 'bg-[#EDF8F1] border-[#BFE5CE] text-[#236E44]',
        value: 'text-[#2D7A4E]',
      };
    }
    if (tier === 'good') {
      return {
        box: 'bg-[#EDF7F5] border-[#BEE2DA] text-[#1F695B]',
        value: 'text-[#2D8A78]',
      };
    }
    return {
      box: 'bg-[#FDF2F0] border-[#F2C9C4] text-[#B5372B]',
      value: 'text-[#D94B3D]',
    };
  };

  const suggestedMastery: MasteryLevel | null = evaluation ? evaluation.mastery : null;

  return (
    <div className="flex flex-col items-center w-full">
      {/* Compact Writing Header */}
      <div className="w-full flex items-center justify-between text-xs text-[#5C6B63] mb-2">
        <span className="font-semibold text-[#1F2924] flex items-center gap-1.5">
          <PenTool className="w-3.5 h-3.5 text-[#2D7A4E]" />
          <span>{t('kanjiDrawPad')}</span>
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowGuideChar((prev) => !prev)}
            className={`text-[11px] px-2.5 min-h-[36px] sm:min-h-0 sm:py-0.5 rounded-lg transition-colors cursor-pointer ${
              showGuideChar
                ? 'bg-[#E8F3EC] text-[#2D7A4E] font-medium'
                : 'text-[#5C6B63] hover:text-[#1F2924]'
            }`}
          >
            {showGuideChar ? t('kanjiGuideOn') : t('kanjiGuideOff')}
          </button>
          <button
            type="button"
            onClick={clearCanvas}
            className="text-[11px] px-2 min-h-[36px] sm:min-h-0 text-[#5C6B63] hover:text-[#D94B3D] flex items-center gap-1 transition-colors cursor-pointer"
          >
            <Eraser className="w-3 h-3" />
            <span>{t('kanjiClear')}</span>
          </button>
        </div>
      </div>

      {/* Layered Canvas Box: Crosshair Grid -> Faint Guide -> Pure User Ink -> Check Overlay */}
      <div className="relative w-[240px] h-[240px] rounded-2xl border border-[#E2E8E4] bg-white overflow-hidden shadow-inner touch-none overscroll-contain select-none flex items-center justify-center">
        {/* Background Crosshair Guide Grid */}
        <svg
          aria-hidden="true"
          viewBox="0 0 240 240"
          className="absolute inset-0 w-full h-full pointer-events-none text-[#DCE5DF]"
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
          onTouchCancel={stopDrawing}
          className="relative z-10 cursor-crosshair touch-none select-none"
        />

        {/* Post-Check Semi-Transparent Reference Overlay */}
        <canvas
          ref={overlayCanvasRef}
          aria-hidden="true"
          className="absolute inset-0 z-20 pointer-events-none"
        />
      </div>

      {/* Stroke Counter & Current Writing Progress */}
      <div className="w-[240px] flex items-center justify-between text-[11px] text-[#5C6B63] mt-2.5">
        <span className="tabular-nums">
          {expectedStrokes
            ? `${isUk ? 'Рисок' : 'Strokes'}: ${drawnStrokes} / ${expectedStrokes}`
            : `${isUk ? 'Рисок' : 'Strokes'}: ${drawnStrokes}`}
        </span>
        <span className="tabular-nums font-medium text-[#1F2924]">
          {isUk ? 'Написання' : 'Writing'}: {writingPercent}%
          {writingReviewsCount > 0 ? ` (${writingReviewsCount})` : ''}
        </span>
      </div>

      {/* Thin Writing Mastery Bar */}
      <div className="w-[240px] h-1.5 bg-[#E2E8E4] rounded-full overflow-hidden mt-1.5">
        <div
          className="h-full rounded-full bg-[#2D7A4E] transition-all duration-200"
          style={{ width: `${writingPercent}%` }}
        />
      </div>

      {/* Check Button OR Similarity Score Bar (never saves on its own) */}
      {hasDrawn && !justSaved && (
        <div className="w-[240px] mt-3">
          {evaluation ? (
            (() => {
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
            })()
          ) : (
            <button
              type="button"
              onClick={handleCheckDrawing}
              className="w-full min-h-[44px] sm:min-h-0 py-2.5 sm:py-1.5 px-3 rounded-xl text-xs font-semibold border border-[#E2E8E4] bg-white hover:bg-[#F4F7F5] text-[#1F2924] inline-flex items-center justify-center gap-1.5 transition-all duration-200 cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-[#2D7A4E]" />
              <span>{isUk ? 'Перевірити' : 'Check'}</span>
            </button>
          )}
        </div>
      )}

      {/* Self-Assessment Buttons (Final decision always belongs to the user; ONLY these save progress) */}
      <div className="w-[240px] mt-2.5">
        {justSaved ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#EDF8F1] border border-[#BFE5CE] text-xs text-[#236E44]">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Check className="w-3.5 h-3.5 shrink-0" />
                <span>{isUk ? 'Спробу збережено' : 'Attempt saved'}</span>
              </span>
              <button
                type="button"
                onClick={clearCanvas}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2D7A4E] hover:underline cursor-pointer shrink-0"
              >
                <RotateCcw className="w-3 h-3" />
                <span>{isUk ? 'Ще раз' : 'Again'}</span>
              </button>
            </div>
            {onNextCharacter && (
              <button
                type="button"
                onClick={onNextCharacter}
                className="w-full min-h-[44px] sm:min-h-0 py-2.5 sm:py-2 px-3 rounded-xl text-xs font-semibold bg-[#2D7A4E] hover:bg-[#23613D] text-white inline-flex items-center justify-center gap-1.5 transition-all duration-200 cursor-pointer"
              >
                <span>{isUk ? 'Наступний знак' : 'Next character'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        ) : hasDrawn ? (
          <div className="space-y-1.5">
            <p className="text-[11px] text-center text-[#5C6B63]">
              {isUk ? 'Оцініть себе, щоб зберегти:' : 'Rate your attempt to save:'}
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {/* Button 1: Hard (suggested for 0–49%) */}
              <button
                type="button"
                onClick={() => handleRateAttempt(1)}
                className={`min-h-[44px] sm:min-h-0 py-2.5 sm:py-1.5 px-2 rounded-xl text-[11px] font-semibold transition-all duration-200 cursor-pointer border ${
                  suggestedMastery === 1
                    ? 'bg-[#FDF2F0] text-[#B5372B] border-[#D94B3D] ring-2 ring-[#D94B3D]/20'
                    : 'bg-[#FDF2F0]/60 hover:bg-[#FDF2F0] text-[#B5372B] border-[#F2C9C4]'
                }`}
              >
                {isUk ? 'Складно' : 'Hard'}
              </button>

              {/* Button 2: Good (suggested for 50–74%) */}
              <button
                type="button"
                onClick={() => handleRateAttempt(2)}
                className={`min-h-[44px] sm:min-h-0 py-2.5 sm:py-1.5 px-2 rounded-xl text-[11px] font-semibold transition-all duration-200 cursor-pointer border ${
                  suggestedMastery === 2
                    ? 'bg-[#EDF7F5] text-[#1F695B] border-[#2D8A78] ring-2 ring-[#2D8A78]/20'
                    : 'bg-[#EDF7F5]/60 hover:bg-[#EDF7F5] text-[#1F695B] border-[#BEE2DA]'
                }`}
              >
                {isUk ? 'Добре' : 'Good'}
              </button>

              {/* Button 3: Easy / Confident (suggested for 75%+) */}
              <button
                type="button"
                onClick={() => handleRateAttempt(3)}
                className={`min-h-[44px] sm:min-h-0 py-2.5 sm:py-1.5 px-2 rounded-xl text-[11px] font-semibold transition-all duration-200 cursor-pointer border ${
                  suggestedMastery === 3
                    ? 'bg-[#EDF8F1] text-[#236E44] border-[#42A86E] ring-2 ring-[#42A86E]/20'
                    : 'bg-[#EDF8F1]/60 hover:bg-[#EDF8F1] text-[#236E44] border-[#BFE5CE]'
                }`}
              >
                {isUk ? 'Впевнено' : 'Easy'}
              </button>
            </div>
          </div>
        ) : (
          <p className="text-[11px] text-[#5C6B63] text-center py-1">
            {isUk
              ? 'Намалюйте знак на полотні, щоб перевірити й оцінити'
              : 'Draw the character above to check and rate'}
          </p>
        )}
      </div>
    </div>
  );
};
