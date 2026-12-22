import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Eraser,
  PenTool,
  RotateCcw,
  RotateCw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { AppLanguage } from '../types';
import { playJapaneseSpeech } from '../utils/audio';
import {
  drawCenteredReferenceGlyph,
  evaluateUserDrawing,
  WritingEvaluationResult,
} from '../utils/writingEvaluator';

interface LandingInteractivePreviewProps {
  lang: AppLanguage;
  onSignInWithGoogle: () => void;
  authLoading?: boolean;
}

interface PreviewCardItem {
  id: string;
  japanese: string;
  reading: string;
  romaji: string;
  meaningUk: string;
  meaningEn: string;
  hintUk: string;
  hintEn: string;
}

const PREVIEW_CARDS: PreviewCardItem[] = [
  {
    id: 'preview-arigatou',
    japanese: 'ありがとう',
    reading: 'ありがとう',
    romaji: 'arigatou',
    meaningUk: 'Дякую',
    meaningEn: 'Thank you',
    hintUk: 'Дружня подяка в щоденному спілкуванні',
    hintEn: 'Friendly everyday expression of gratitude',
  },
  {
    id: 'preview-ohayou',
    japanese: 'おはよう',
    reading: 'おはよう',
    romaji: 'ohayou',
    meaningUk: 'Доброго ранку',
    meaningEn: 'Good morning',
    hintUk: 'Ранкове вітання (ввічливо: おはようございます)',
    hintEn: 'Morning greeting (polite: ohayou gozaimasu)',
  },
  {
    id: 'preview-ki',
    japanese: '木',
    reading: 'き',
    romaji: 'ki',
    meaningUk: 'Дерево',
    meaningEn: 'Tree / Wood',
    hintUk: 'Перший ієрогліф у назві Komorebi (木漏れ日)',
    hintEn: 'The first kanji in Komorebi (木漏れ日)',
  },
];

const TRACE_CHAR = '木';
const TRACE_EXPECTED_STROKES = 4;
const PREVIEW_PAD_SIZE = 188;
const DPR_SCALE = 2;

export const LandingInteractivePreview: React.FC<LandingInteractivePreviewProps> = ({
  lang,
  onSignInWithGoogle,
  authLoading = false,
}) => {
  const isUk = lang === 'uk';
  const [mode, setMode] = useState<'flashcards' | 'trace'>('flashcards');

  // Flashcard preview state
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [flippedCardIds, setFlippedCardIds] = useState<string[]>([]);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Kanji tracing preview state
  const drawCanvasRef = useRef<HTMLCanvasElement>(null);
  const guideCanvasRef = useRef<HTMLCanvasElement>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);
  const [drawnStrokes, setDrawnStrokes] = useState(0);
  const [evaluation, setEvaluation] = useState<WritingEvaluationResult | null>(null);

  const [previewCompleted, setPreviewCompleted] = useState(false);

  const currentCard = PREVIEW_CARDS[cardIndex];

  // Initialize tracing canvases when switching to trace mode
  useEffect(() => {
    if (mode !== 'trace') return;

    const initCanvas = (canvas: HTMLCanvasElement | null) => {
      if (!canvas) return null;
      const ctx = canvas.getContext('2d');
      if (!ctx) return null;
      canvas.width = PREVIEW_PAD_SIZE * DPR_SCALE;
      canvas.height = PREVIEW_PAD_SIZE * DPR_SCALE;
      canvas.style.width = `${PREVIEW_PAD_SIZE}px`;
      canvas.style.height = `${PREVIEW_PAD_SIZE}px`;
      ctx.setTransform(DPR_SCALE, 0, 0, DPR_SCALE, 0, 0);
      ctx.clearRect(0, 0, PREVIEW_PAD_SIZE, PREVIEW_PAD_SIZE);
      return ctx;
    };

    initCanvas(drawCanvasRef.current);
    const guideCtx = initCanvas(guideCanvasRef.current);
    initCanvas(overlayCanvasRef.current);

    if (guideCtx) {
      drawCenteredReferenceGlyph(guideCtx, TRACE_CHAR, PREVIEW_PAD_SIZE, 'rgba(92, 107, 99, 0.24)');
    }

    setIsDrawing(false);
    setHasDrawn(false);
    setDrawnStrokes(0);
    setEvaluation(null);
  }, [mode]);

  // Draw feedback reference overlay after stroke validation
  useEffect(() => {
    if (mode !== 'trace') return;
    const canvas = overlayCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, PREVIEW_PAD_SIZE, PREVIEW_PAD_SIZE);
    if (!evaluation) return;

    const overlayColor =
      evaluation.tier === 'great'
        ? 'rgba(66, 168, 110, 0.34)'
        : evaluation.tier === 'good'
          ? 'rgba(45, 138, 120, 0.34)'
          : 'rgba(217, 75, 61, 0.34)';

    drawCenteredReferenceGlyph(ctx, TRACE_CHAR, PREVIEW_PAD_SIZE, overlayColor);
  }, [mode, evaluation]);

  const handleFlipCard = () => {
    setIsFlipped((prev) => {
      const next = !prev;
      if (next) {
        setFlippedCardIds((ids) => {
          const updated = ids.includes(currentCard.id) ? ids : [...ids, currentCard.id];
          if (updated.length >= PREVIEW_CARDS.length) {
            setPreviewCompleted(true);
          }
          return updated;
        });
      }
      return next;
    });
  };

  const handleNextCard = () => {
    setIsFlipped(false);
    if (cardIndex < PREVIEW_CARDS.length - 1) {
      setCardIndex((prev) => prev + 1);
    } else {
      setPreviewCompleted(true);
    }
  };

  const handlePlayAudio = async (e: React.MouseEvent, text: string) => {
    e.stopPropagation();
    setIsSpeaking(true);
    await playJapaneseSpeech(text);
    setIsSpeaking(false);
  };

  const clearTraceCanvas = () => {
    const drawCtx = drawCanvasRef.current?.getContext('2d');
    drawCtx?.clearRect(0, 0, PREVIEW_PAD_SIZE, PREVIEW_PAD_SIZE);
    const overlayCtx = overlayCanvasRef.current?.getContext('2d');
    overlayCtx?.clearRect(0, 0, PREVIEW_PAD_SIZE, PREVIEW_PAD_SIZE);
    setIsDrawing(false);
    setHasDrawn(false);
    setDrawnStrokes(0);
    setEvaluation(null);
  };

  const getCanvasPoint = (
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

    if (evaluation) {
      setEvaluation(null);
    }

    const pt = getCanvasPoint(e, canvas);
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
    ctx.strokeStyle = '#1F2924';
    ctx.lineWidth = 7.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineTo(pt.x + 0.01, pt.y + 0.01);
    ctx.stroke();

    setIsDrawing(true);
    setHasDrawn(true);
  };

  const drawMove = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    if (!isDrawing) return;
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pt = getCanvasPoint(e, canvas);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
  };

  const endDrawing = () => {
    if (!isDrawing) return;
    const ctx = drawCanvasRef.current?.getContext('2d');
    ctx?.closePath();
    setIsDrawing(false);
    setDrawnStrokes((prev) => prev + 1);
  };

  const handleCheckTrace = () => {
    const canvas = drawCanvasRef.current;
    if (!canvas || !hasDrawn) return;
    const result = evaluateUserDrawing(canvas, TRACE_CHAR);
    setEvaluation(result);
    setPreviewCompleted(true);
  };

  return (
    <section
      aria-label={isUk ? 'Інтерактивне превʼю' : 'Interactive preview'}
      className="relative z-10 bg-white border border-[#E2E8E4] rounded-2xl shadow-sm p-5 sm:p-6 space-y-5 animate-fade-up anim-delay-75"
    >
      {/* Top Bar: Calm Header + Mode Switch */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E2E8E4]">
        <div className="space-y-0.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2D7A4E]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isUk ? 'Спробуйте прямо зараз · Без реєстрації' : 'Try it right now · No login required'}</span>
          </div>
          <h2 className="text-base sm:text-lg font-semibold text-[#1F2924]">
            {isUk
              ? 'Відчуйте ритм Komorebi за 30 секунд'
              : 'Experience Komorebi in 30 seconds'}
          </h2>
        </div>

        {/* Mode Switcher: Flashcards vs Trace 木 */}
        <div className="inline-flex items-center p-1 rounded-xl bg-[#F4F7F5] border border-[#E2E8E4] self-start sm:self-auto shrink-0">
          <button
            type="button"
            onClick={() => setMode('flashcards')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 cursor-pointer ${
              mode === 'flashcards'
                ? 'bg-white text-[#2D7A4E] shadow-2xs'
                : 'text-[#5C6B63] hover:text-[#1F2924]'
            }`}
          >
            <RotateCw className="w-3.5 h-3.5" />
            <span>{isUk ? '3 стартові картки' : '3 Starter Cards'}</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('trace')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 cursor-pointer ${
              mode === 'trace'
                ? 'bg-white text-[#2D7A4E] shadow-2xs'
                : 'text-[#5C6B63] hover:text-[#1F2924]'
            }`}
          >
            <PenTool className="w-3.5 h-3.5" />
            <span>{isUk ? 'Пропис «木»' : 'Trace «木»'}</span>
          </button>
        </div>
      </div>

      {/* Mode 1: Interactive 3-Card Starter Flip */}
      {mode === 'flashcards' ? (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
          {/* Interactive Flip Card */}
          <div className="md:col-span-7">
            <div className="perspective-1000 w-full">
              <div
                onClick={handleFlipCard}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.code === 'Space' || e.code === 'Enter') {
                    e.preventDefault();
                    handleFlipCard();
                  }
                }}
                aria-label={isUk ? 'Натисніть, щоб перевернути картку' : 'Click to flip card'}
                className={`relative w-full min-h-[196px] cursor-pointer rounded-2xl border border-[#E2E8E4] transition-transform-600 transform-style-preserve-3d select-none ${
                  isFlipped ? 'rotate-y-180' : ''
                }`}
              >
                {/* Front */}
                <div className="absolute inset-0 backface-hidden rounded-2xl bg-[#F8FAF9] p-5 flex flex-col justify-between">
                  <div className="flex items-center justify-between text-xs text-[#5C6B63]">
                    <span className="tabular-nums font-medium">
                      {cardIndex + 1} / {PREVIEW_CARDS.length}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => void handlePlayAudio(e, currentCard.reading)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                        isSpeaking
                          ? 'bg-[#E8F3EC] border-[#C5DFD0] text-[#2D7A4E]'
                          : 'bg-white border-[#E2E8E4] text-[#5C6B63] hover:text-[#2D7A4E]'
                      }`}
                    >
                      <Volume2 className="w-3.5 h-3.5 text-[#2D7A4E]" />
                      <span>{isUk ? 'Слухати' : 'Listen'}</span>
                    </button>
                  </div>

                  <div className="text-center py-2">
                    <div className="text-4xl sm:text-5xl font-bold font-jp text-[#1F2924] tracking-tight">
                      {currentCard.japanese}
                    </div>
                    <div className="text-xs font-mono text-[#5C6B63] mt-2">
                      {currentCard.romaji}
                    </div>
                  </div>

                  <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-[#2D7A4E]">
                    <RotateCw className="w-3.5 h-3.5" />
                    <span>{isUk ? 'Натисніть, щоб побачити переклад' : 'Click card to reveal meaning'}</span>
                  </div>
                </div>

                {/* Back */}
                <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-2xl bg-white p-5 flex flex-col justify-between border-t-2 border-t-[#2D7A4E]">
                  <div className="flex items-center justify-between text-xs text-[#5C6B63]">
                    <span className="font-jp font-semibold text-[#1F2924]">
                      {currentCard.japanese} · {currentCard.romaji}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => void handlePlayAudio(e, currentCard.reading)}
                      className="p-1 text-[#2D7A4E] hover:bg-[#E8F3EC] rounded-lg transition-colors cursor-pointer"
                      aria-label={isUk ? 'Слухати' : 'Listen'}
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="text-center py-2 space-y-1">
                    <div className="text-2xl sm:text-3xl font-bold text-[#1F2924]">
                      {isUk ? currentCard.meaningUk : currentCard.meaningEn}
                    </div>
                    <p className="text-xs text-[#5C6B63]">
                      {isUk ? currentCard.hintUk : currentCard.hintEn}
                    </p>
                  </div>

                  <div className="flex items-center justify-center text-xs text-[#2D7A4E] font-medium">
                    <Check className="w-3.5 h-3.5 mr-1" />
                    <span>{isUk ? 'Запам’ятали? Переходьте до наступної' : 'Got it? Try the next card'}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Controls & Mini Progress */}
          <div className="md:col-span-5 space-y-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-[#5C6B63]">
                <span>{isUk ? 'Переглянуто карток' : 'Preview cards flipped'}</span>
                <span className="font-semibold text-[#1F2924] tabular-nums">
                  {flippedCardIds.length} / {PREVIEW_CARDS.length}
                </span>
              </div>
              <div className="w-full h-1.5 bg-[#E2E8E4] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#2D7A4E] rounded-full transition-all duration-500 ease-out"
                  style={{ width: `${Math.round((flippedCardIds.length / PREVIEW_CARDS.length) * 100)}%` }}
                />
              </div>
            </div>

            {/* Card selector dots */}
            <div className="flex items-center gap-2">
              {PREVIEW_CARDS.map((item, idx) => {
                const isSelected = idx === cardIndex;
                const isSeen = flippedCardIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setCardIndex(idx);
                      setIsFlipped(false);
                    }}
                    className={`flex-1 py-2 px-2.5 rounded-xl border text-xs font-jp font-medium transition-all duration-150 cursor-pointer flex items-center justify-center gap-1 ${
                      isSelected
                        ? 'bg-[#E8F3EC] border-[#2D7A4E]/50 text-[#2D7A4E]'
                        : isSeen
                          ? 'bg-[#F8FAF9] border-[#C5DFD0] text-[#1F2924]'
                          : 'bg-white border-[#E2E8E4] text-[#5C6B63] hover:border-[#2D7A4E]/40'
                    }`}
                  >
                    <span>{item.japanese}</span>
                    {isSeen && <Check className="w-3 h-3 text-[#2D7A4E] shrink-0" />}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleFlipCard}
                className="flex-1 py-2.5 px-3.5 rounded-xl border border-[#E2E8E4] bg-white hover:border-[#2D7A4E] text-[#1F2924] text-xs font-medium active:scale-[0.98] transition-all cursor-pointer"
              >
                {isFlipped
                  ? isUk
                    ? 'Лицьова сторона'
                    : 'Show front'
                  : isUk
                    ? 'Перевернути'
                    : 'Flip card'}
              </button>
              <button
                type="button"
                onClick={handleNextCard}
                className="flex-1 py-2.5 px-3.5 rounded-xl bg-[#2D7A4E] hover:bg-[#23613D] text-white text-xs font-medium active:scale-[0.98] transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>
                  {cardIndex < PREVIEW_CARDS.length - 1
                    ? isUk
                      ? 'Наступна'
                      : 'Next card'
                    : isUk
                      ? 'Завершити'
                      : 'Finish preview'}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Mode 2: Compact Interactive Kanji Tracing for 木 with real stroke validation */
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
          <div className="md:col-span-5 flex justify-center">
            <div className="relative rounded-2xl border border-[#E2E8E4] bg-[#F8FAF9] overflow-hidden shadow-2xs select-none touch-none">
              {/* Calligraphy Crosshair Grid */}
              <div className="pointer-events-none absolute inset-0">
                <div className="absolute left-1/2 top-0 bottom-0 w-px border-l border-dashed border-[#C8D4CD]" />
                <div className="absolute top-1/2 left-0 right-0 h-px border-t border-dashed border-[#C8D4CD]" />
              </div>

              <canvas
                ref={guideCanvasRef}
                className="pointer-events-none absolute inset-0"
              />
              <canvas
                ref={drawCanvasRef}
                onMouseDown={startDrawing}
                onMouseMove={drawMove}
                onMouseUp={endDrawing}
                onMouseLeave={endDrawing}
                onTouchStart={(e) => {
                  e.preventDefault();
                  startDrawing(e);
                }}
                onTouchMove={(e) => {
                  e.preventDefault();
                  drawMove(e);
                }}
                onTouchEnd={(e) => {
                  e.preventDefault();
                  endDrawing();
                }}
                className="relative z-10 cursor-crosshair block"
              />
              <canvas
                ref={overlayCanvasRef}
                className="pointer-events-none absolute inset-0 z-20"
              />
            </div>
          </div>

          <div className="md:col-span-7 space-y-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold font-jp text-[#1F2924]">木</span>
                <span className="text-xs font-medium px-2 py-0.5 rounded-lg bg-[#E8F3EC] text-[#2D7A4E]">
                  {isUk ? 'Дерево · ki' : 'Tree · ki'}
                </span>
                <span className="text-xs text-[#5C6B63] tabular-nums">
                  {drawnStrokes} / {TRACE_EXPECTED_STROKES} {isUk ? 'рисок' : 'strokes'}
                </span>
              </div>
              <p className="text-xs text-[#5C6B63] leading-relaxed">
                {isUk
                  ? 'Обведіть 4 риски ієрогліфа «木» мишкою або пальцем і натисніть «Перевірити», щоб побачити оцінку пропису.'
                  : 'Trace the 4 strokes of «木» with your mouse or finger, then click Check to run real stroke validation.'}
              </p>
            </div>

            {evaluation && (() => {
              const feedbackLabel =
                evaluation.tier === 'great'
                  ? isUk
                    ? 'Чудовий пропис!'
                    : 'Great stroke balance!'
                  : evaluation.tier === 'good'
                    ? isUk
                      ? 'Добре написано'
                      : 'Good shape'
                    : isUk
                      ? 'Спробуйте ще раз'
                      : 'Almost — try once more';

              const feedbackTip =
                evaluation.tier === 'great'
                  ? isUk
                    ? `Точність контуру ${evaluation.coveragePercent}% — чудовий старт для кандзі.`
                    : `${evaluation.coveragePercent}% contour accuracy — great kanji foundation.`
                  : evaluation.tier === 'good'
                    ? isUk
                      ? `Покриття ${evaluation.coveragePercent}% — орієнтуйтесь на підказку по центру.`
                      : `${evaluation.coveragePercent}% coverage — follow the faint center guide.`
                    : isUk
                      ? 'Проведіть 4 чіткі риски вздовж контуру «木».'
                      : 'Trace all 4 strokes closely along the faint «木» guide.';

              return (
                <div
                  className={`p-3 rounded-xl border text-xs flex items-center justify-between gap-3 animate-fade-up-fast ${
                    evaluation.tier === 'great'
                      ? 'bg-[#EDF8F1] border-[#BFE5CE] text-[#236E44]'
                      : evaluation.tier === 'good'
                        ? 'bg-[#EDF7F5] border-[#BEE2DA] text-[#1F695B]'
                        : 'bg-[#FDF2F0] border-[#F2C9C4] text-[#B5372B]'
                  }`}
                >
                  <div className="space-y-0.5">
                    <div className="font-semibold">
                      {feedbackLabel} · {evaluation.score}%
                    </div>
                    <div className="opacity-90">{feedbackTip}</div>
                  </div>
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                </div>
              );
            })()}

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleCheckTrace}
                disabled={!hasDrawn}
                className="px-4 py-2.5 rounded-xl bg-[#2D7A4E] hover:bg-[#23613D] disabled:opacity-45 text-white text-xs font-medium active:scale-[0.98] transition-all inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{isUk ? 'Перевірити пропис' : 'Check stroke'}</span>
              </button>
              <button
                type="button"
                onClick={clearTraceCanvas}
                className="px-3.5 py-2.5 rounded-xl border border-[#E2E8E4] bg-white hover:bg-[#F4F7F5] text-[#5C6B63] hover:text-[#1F2924] text-xs font-medium active:scale-[0.98] transition-all inline-flex items-center gap-1.5 cursor-pointer"
              >
                {evaluation ? <RotateCcw className="w-3.5 h-3.5" /> : <Eraser className="w-3.5 h-3.5" />}
                <span>{isUk ? 'Очистити' : 'Clear'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Gentle Conversion Prompt after completing preview */}
      {previewCompleted && (
        <div className="pt-4 border-t border-[#E2E8E4] flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#F0F7F2]/80 -mx-5 sm:-mx-6 -mb-5 sm:-mb-6 px-5 sm:px-6 py-4 rounded-b-2xl animate-fade-up-fast">
          <div className="flex items-start sm:items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#2D7A4E] shrink-0 mt-0.5 sm:mt-0" />
            <p className="text-xs sm:text-sm font-medium text-[#1F2924]">
              {isUk
                ? 'Чудовий старт! Увійдіть, щоб зберегти прогрес і відкрити ваш щоденний маршрут.'
                : 'Great start! Sign in to save your progress and unlock your daily roadmap.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onSignInWithGoogle}
            disabled={authLoading}
            className="px-4 py-2 rounded-xl bg-[#2D7A4E] hover:bg-[#23613D] disabled:opacity-50 text-white text-xs font-medium whitespace-nowrap active:scale-[0.98] transition-all shadow-xs cursor-pointer shrink-0"
          >
            {isUk ? 'Увійти через Google' : 'Sign in with Google'}
          </button>
        </div>
      )}
    </section>
  );
};
