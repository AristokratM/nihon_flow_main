import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  ChevronLeft, 
  ChevronRight, 
  Eye, 
  EyeOff, 
  Gauge, 
  CheckCircle2,
  Sparkles
} from 'lucide-react';
import { AppLanguage, StrokeStep } from '../types';

interface KanjiStrokePlayerProps {
  character: string;
  strokesCount: number;
  steps: StrokeStep[];
  lang: AppLanguage;
}

export const KanjiStrokePlayer: React.FC<KanjiStrokePlayerProps> = ({
  character,
  strokesCount,
  steps,
  lang,
}) => {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1); // 0.6x, 1x, 1.5x
  const [showNumbers, setShowNumbers] = useState<boolean>(true);
  const [showGhostOutline, setShowGhostOutline] = useState<boolean>(true);

  const totalSteps = steps.length || strokesCount;
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Auto-play timer
  useEffect(() => {
    if (!isPlaying) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    const intervalTime = Math.round(1100 / playbackSpeed);

    timerRef.current = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev >= totalSteps) {
          // Pause briefly at the end, then loop
          return 1;
        }
        return prev + 1;
      });
    }, intervalTime);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, playbackSpeed, totalSteps]);

  // Reset when kanji character changes
  useEffect(() => {
    setCurrentStep(1);
    setIsPlaying(true);
  }, [character]);

  const handlePrev = () => {
    setIsPlaying(false);
    setCurrentStep((prev) => Math.max(1, prev - 1));
  };

  const handleNext = () => {
    setIsPlaying(false);
    setCurrentStep((prev) => Math.min(totalSteps, prev + 1));
  };

  const handleReset = () => {
    setIsPlaying(false);
    setCurrentStep(1);
  };

  const handleShowAll = () => {
    setIsPlaying(false);
    setCurrentStep(totalSteps);
  };

  const activeStepData = steps.find((s) => s.step === currentStep);

  return (
    <div className="flex flex-col items-center w-full">
      {/* SVG Kanji Canvas Player */}
      <div className="relative w-[240px] h-[240px] rounded-2xl border-2 border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-950 overflow-hidden shadow-inner select-none">
        {/* Japanese Calligraphy Square Quadrant Grid */}
        <svg 
          viewBox="0 0 100 100" 
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          {/* Outer Border */}
          <rect x="0.5" y="0.5" width="99" height="99" fill="none" stroke="currentColor" className="text-stone-200/50 dark:text-stone-800/40" strokeWidth="1" />
          
          {/* Center Quadrant Crosshairs (Dashed lines) */}
          <line x1="50" y1="0" x2="50" y2="100" stroke="currentColor" className="text-stone-200 dark:text-stone-800" strokeWidth="0.8" strokeDasharray="3 3" />
          <line x1="0" y1="50" x2="100" y2="50" stroke="currentColor" className="text-stone-200 dark:text-stone-800" strokeWidth="0.8" strokeDasharray="3 3" />
          
          {/* Diagonal guides (very faint) */}
          <line x1="0" y1="0" x2="100" y2="100" stroke="currentColor" className="text-stone-100 dark:text-stone-900" strokeWidth="0.5" strokeDasharray="2 4" />
          <line x1="100" y1="0" x2="0" y2="100" stroke="currentColor" className="text-stone-100 dark:text-stone-900" strokeWidth="0.5" strokeDasharray="2 4" />
        </svg>

        {/* Faint Complete Character Ghost in Background if enabled */}
        {showGhostOutline && (
          <div 
            className="absolute inset-0 flex items-center justify-center font-jp text-[140px] font-bold text-stone-200/60 dark:text-stone-800/60 pointer-events-none select-none transition-opacity"
            style={{ lineHeight: 1 }}
          >
            {character}
          </div>
        )}

        {/* Dynamic Stroke SVG Layer */}
        {steps.length > 0 ? (
          <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full z-10">
            {/* Draw previous completed strokes */}
            {steps.map((st) => {
              if (st.step >= currentStep) return null;
              return (
                <path
                  key={`prev-${st.step}`}
                  d={st.path}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-stone-900 dark:text-stone-100 transition-colors"
                />
              );
            })}

            {/* Currently Active Stroke (Highlighted in vibrant Rose with drawing pulse) */}
            {activeStepData && (
              <g key={`active-${activeStepData.step}`}>
                {/* Glow underlay */}
                <path
                  d={activeStepData.path}
                  fill="none"
                  stroke="#fb7185"
                  strokeWidth="11"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0.3"
                />
                {/* Active stroke */}
                <path
                  d={activeStepData.path}
                  fill="none"
                  stroke="#e11d48"
                  strokeWidth="7.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="animate-pulse"
                />
              </g>
            )}

            {/* Step origin numbered badges */}
            {showNumbers && steps.map((st) => {
              const isPassed = st.step <= currentStep;
              const isCurrent = st.step === currentStep;
              if (st.step > currentStep && !showGhostOutline) return null;

              const [cx, cy] = st.startPoint;
              // Ensure coordinates don't clip off edges
              const clampedX = Math.max(9, Math.min(91, cx));
              const clampedY = Math.max(9, Math.min(91, cy));

              return (
                <g 
                  key={`num-${st.step}`}
                  className="transition-transform duration-200"
                  style={{
                    transformOrigin: `${clampedX}px ${clampedY}px`,
                    transform: isCurrent ? 'scale(1.2)' : 'scale(1)',
                  }}
                >
                  <circle
                    cx={clampedX}
                    cy={clampedY}
                    r={isCurrent ? 6 : 4.5}
                    fill={isCurrent ? '#e11d48' : isPassed ? '#1c1917' : '#94a3b8'}
                    stroke="#ffffff"
                    strokeWidth="1.2"
                  />
                  <text
                    x={clampedX}
                    y={clampedY + (isCurrent ? 2.2 : 1.8)}
                    textAnchor="middle"
                    fontSize={isCurrent ? '7' : '5.5'}
                    fontWeight="bold"
                    fill="#ffffff"
                    fontFamily="sans-serif"
                    className="select-none pointer-events-none"
                  >
                    {st.step}
                  </text>
                </g>
              );
            })}
          </svg>
        ) : (
          /* Fallback when stroke paths are not yet customized */
          <div className="absolute inset-0 flex items-center justify-center font-jp text-[140px] font-bold text-stone-900 dark:text-stone-100">
            {character}
          </div>
        )}

        {/* Step Counter Tag in top-left corner */}
        <div className="absolute top-2.5 left-2.5 z-20 px-2 py-0.5 rounded-full bg-stone-900/80 dark:bg-stone-100/90 text-white dark:text-stone-900 text-[10px] font-mono font-bold shadow-xs">
          {lang === 'uk' ? `Риска ${currentStep}/${totalSteps}` : `Stroke ${currentStep}/${totalSteps}`}
        </div>
      </div>

      {/* Stroke Step Instruction Box */}
      <div className="w-full mt-3 p-2.5 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200/80 dark:border-stone-800 text-center min-h-[52px] flex items-center justify-center">
        {activeStepData ? (
          <p className="text-xs font-medium text-stone-800 dark:text-stone-200 leading-tight">
            <span className="font-bold text-rose-600 dark:text-rose-400 mr-1.5 font-mono">
              #{activeStepData.step}
            </span>
            {lang === 'uk' ? activeStepData.directionUk : activeStepData.directionEn}
          </p>
        ) : (
          <p className="text-xs text-stone-500">
            {lang === 'uk' ? 'Послідовність написання' : 'Stroke order sequence'}
          </p>
        )}
      </div>

      {/* Progress Bar / Dots */}
      <div className="flex items-center justify-center gap-1.5 w-full mt-2.5 px-2">
        {Array.from({ length: totalSteps }).map((_, idx) => {
          const stepNum = idx + 1;
          const isDone = stepNum <= currentStep;
          const isCurrent = stepNum === currentStep;

          return (
            <button
              key={stepNum}
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setCurrentStep(stepNum);
              }}
              title={lang === 'uk' ? `Перейти до риски ${stepNum}` : `Go to stroke ${stepNum}`}
              className={`h-1.5 rounded-full transition-all duration-200 ${
                isCurrent 
                  ? 'w-6 bg-rose-600 dark:bg-rose-500 shadow-xs' 
                  : isDone 
                  ? 'w-2 bg-stone-800 dark:bg-stone-300' 
                  : 'w-2 bg-stone-200 dark:bg-stone-800'
              }`}
            />
          );
        })}
      </div>

      {/* Main Playback Controls Bar */}
      <div className="flex items-center justify-between w-full mt-3 pt-2.5 border-t border-stone-100 dark:border-stone-800">
        {/* Reset / Step Back */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleReset}
            title={lang === 'uk' ? 'З початку (Риска 1)' : 'Reset to stroke 1'}
            className="p-1.5 rounded-lg text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handlePrev}
            disabled={currentStep <= 1}
            title={lang === 'uk' ? 'Попередня риска' : 'Previous stroke'}
            className="p-1.5 rounded-lg text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 disabled:opacity-30 disabled:pointer-events-none transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>

        {/* Center: Play / Pause */}
        <button
          type="button"
          onClick={() => setIsPlaying(!isPlaying)}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-medium text-xs shadow-xs transition-all ${
            isPlaying
              ? 'bg-amber-500 hover:bg-amber-600 text-white'
              : 'bg-rose-600 hover:bg-rose-700 text-white'
          }`}
        >
          {isPlaying ? (
            <>
              <Pause className="w-3.5 h-3.5 fill-current" />
              <span>{lang === 'uk' ? 'Пауза' : 'Pause'}</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
              <span>{lang === 'uk' ? 'Грати' : 'Play'}</span>
            </>
          )}
        </button>

        {/* Step Forward / Show All */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleNext}
            disabled={currentStep >= totalSteps}
            title={lang === 'uk' ? 'Наступна риска' : 'Next stroke'}
            className="p-1.5 rounded-lg text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 disabled:opacity-30 disabled:pointer-events-none transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleShowAll}
            title={lang === 'uk' ? 'Показати всі риски одразу' : 'Show all strokes'}
            className="p-1.5 rounded-lg text-stone-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
          >
            <CheckCircle2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Auxiliary Settings: Speed & Visibility Toggles */}
      <div className="flex items-center justify-between w-full mt-2.5 text-[11px] text-stone-500 dark:text-stone-400">
        {/* Speed Selector */}
        <div className="flex items-center gap-1">
          <Gauge className="w-3 h-3 text-stone-400" />
          <span className="text-[10px] uppercase font-semibold text-stone-400">
            {lang === 'uk' ? 'Темп:' : 'Speed:'}
          </span>
          {[0.6, 1, 1.5].map((spd) => (
            <button
              key={spd}
              type="button"
              onClick={() => setPlaybackSpeed(spd)}
              className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-medium transition-colors ${
                playbackSpeed === spd
                  ? 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 font-bold'
                  : 'hover:text-stone-800 dark:hover:text-stone-200'
              }`}
            >
              {spd}x
            </button>
          ))}
        </div>

        {/* Number Badges & Ghost Outline Toggles */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowNumbers(!showNumbers)}
            className={`px-1.5 py-0.5 rounded text-[10px] transition-colors ${
              showNumbers 
                ? 'bg-stone-100 dark:bg-stone-800 text-stone-800 dark:text-stone-200 font-medium' 
                : 'text-stone-400 hover:text-stone-600'
            }`}
            title={lang === 'uk' ? 'Номери точок старту' : 'Toggle stroke start badges'}
          >
            {lang === 'uk' ? (showNumbers ? 'Номери: Увімк' : 'Номери: Вимк') : (showNumbers ? 'Nums On' : 'Nums Off')}
          </button>

          <button
            type="button"
            onClick={() => setShowGhostOutline(!showGhostOutline)}
            className={`px-1.5 py-0.5 rounded text-[10px] transition-colors ${
              showGhostOutline 
                ? 'bg-stone-100 dark:bg-stone-800 text-stone-800 dark:text-stone-200 font-medium' 
                : 'text-stone-400 hover:text-stone-600'
            }`}
            title={lang === 'uk' ? 'Контур кандзі на тлі' : 'Toggle ghost guide in background'}
          >
            {lang === 'uk' ? (showGhostOutline ? 'Фон: Увімк' : 'Фон: Вимк') : (showGhostOutline ? 'Guide On' : 'Guide Off')}
          </button>
        </div>
      </div>
    </div>
  );
};
