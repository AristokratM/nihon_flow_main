import React, { useEffect, useRef, useState } from 'react';
import { Check, Eraser, PenTool, RotateCcw } from 'lucide-react';
import { AppLanguage, MasteryLevel } from '../types';
import { masteryToPercent } from '../utils/cloudProgress';
import { useTranslation } from '../utils/i18n';

interface WritingCanvasPadProps {
  character: string;
  expectedStrokes?: number;
  writingMastery: MasteryLevel;
  writingReviewsCount: number;
  onCompleteWriting: (ratedMastery: MasteryLevel) => void;
  lang: AppLanguage;
}

export const WritingCanvasPad: React.FC<WritingCanvasPadProps> = ({
  character,
  expectedStrokes,
  writingMastery,
  writingReviewsCount,
  onCompleteWriting,
  lang,
}) => {
  const { t } = useTranslation(lang);
  const isUk = lang === 'uk';
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);
  const [drawnStrokes, setDrawnStrokes] = useState(0);
  const [showGuideChar, setShowGuideChar] = useState(true);
  const [justSaved, setJustSaved] = useState(false);

  const writingPercent = masteryToPercent(writingMastery);

  const drawGrid = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    ctx.clearRect(0, 0, width, height);

    const isDark =
      typeof document !== 'undefined' && document.documentElement.classList.contains('dark');
    ctx.strokeStyle = isDark ? '#292524' : '#e7e5e4';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);

    ctx.beginPath();
    ctx.moveTo(width / 2, 0);
    ctx.lineTo(width / 2, height);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, height / 2);
    ctx.lineTo(width, height / 2);
    ctx.stroke();

    ctx.setLineDash([]);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = 240;
    canvas.width = size * 2;
    canvas.height = size * 2;
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;
    ctx.setTransform(2, 0, 0, 2, 0, 0);

    drawGrid(ctx, size, size);
    setHasDrawn(false);
    setDrawnStrokes(0);
    setJustSaved(false);
  }, [character]);

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawGrid(ctx, 240, 240);
    setHasDrawn(false);
    setDrawnStrokes(0);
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
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    setIsDrawing(true);
    setHasDrawn(true);
    setJustSaved(false);
    setDrawnStrokes((prev) => prev + 1);

    const { x, y } = getPoint(e, canvas);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#e11d48';
  };

  const draw = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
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

  const handleRateAttempt = (rating: MasteryLevel) => {
    if (!hasDrawn) return;
    onCompleteWriting(rating);
    setJustSaved(true);
  };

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

      {/* Canvas Box with Faint Guide Character */}
      <div className="relative w-[240px] h-[240px] rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-950 overflow-hidden shadow-inner touch-none flex items-center justify-center">
        {showGuideChar && (
          <div
            className="absolute inset-0 flex items-center justify-center font-jp text-[140px] text-stone-200 dark:text-stone-800 pointer-events-none select-none font-bold"
            style={{ opacity: 0.6 }}
          >
            {character}
          </div>
        )}
        <canvas
          ref={canvasRef}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          className="relative z-10 cursor-crosshair"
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

      {/* Explicit Completion & Rating Action (only triggers save on click, never on canvas stroke) */}
      <div className="w-[240px] mt-3">
        {justSaved ? (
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
        ) : hasDrawn ? (
          <div className="space-y-1.5">
            <p className="text-[11px] text-center text-stone-500 dark:text-stone-400">
              {isUk ? 'Оцініть спробу, щоб зберегти прогрес:' : 'Rate your attempt to save progress:'}
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => handleRateAttempt(1)}
                className="py-1.5 px-2 rounded-lg text-[11px] font-medium bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-200 transition-colors cursor-pointer"
              >
                {isUk ? 'Складно' : 'Hard'}
              </button>
              <button
                type="button"
                onClick={() => handleRateAttempt(2)}
                className="py-1.5 px-2 rounded-lg text-[11px] font-medium bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/60 dark:hover:bg-rose-950 text-rose-700 dark:text-rose-300 border border-rose-200/80 dark:border-rose-900/60 transition-colors cursor-pointer"
              >
                {isUk ? 'Добре' : 'Good'}
              </button>
              <button
                type="button"
                onClick={() => handleRateAttempt(3)}
                className="py-1.5 px-2 rounded-lg text-[11px] font-medium bg-emerald-600 hover:bg-emerald-700 text-white transition-colors cursor-pointer"
              >
                {isUk ? 'Впевнено' : 'Easy'}
              </button>
            </div>
          </div>
        ) : (
          <p className="text-[11px] text-stone-400 dark:text-stone-500 text-center py-1">
            {isUk ? 'Намалюйте знак на полотні, щоб оцінити' : 'Draw the character above to rate'}
          </p>
        )}
      </div>
    </div>
  );
};
