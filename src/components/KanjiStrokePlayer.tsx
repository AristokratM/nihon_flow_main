import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Gauge,
  CheckCircle2,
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
      <div className="relative w-[240px] h-[240px] rounded-2xl border border-[#E2E8E4] bg-white overflow-hidden shadow-inner select-none">
        {/* Japanese Calligraphy Square Quadrant Grid */}
        <svg
          viewBox="0 0 100 100"
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          {/* Outer Border */}
          <rect
            x="0.5"
            y="0.5"
            width="99"
            height="99"
            fill="none"
            stroke="currentColor"
            className="text-[#E2E8E4]"
            strokeWidth="1"
          />

          {/* Center Quadrant Crosshairs (Dashed lines) */}
          <line
            x1="50"
            y1="0"
            x2="50"
            y2="100"
            stroke="currentColor"
            className="text-[#DCE5DF]"
            strokeWidth="0.8"
            strokeDasharray="3 3"
          />
          <line
            x1="0"
            y1="50"
            x2="100"
            y2="50"
            stroke="currentColor"
            className="text-[#DCE5DF]"
            strokeWidth="0.8"
            strokeDasharray="3 3"
          />

          {/* Diagonal guides (very faint) */}
          <line
            x1="0"
            y1="0"
            x2="100"
            y2="100"
            stroke="currentColor"
            className="text-[#EEF2EF]"
            strokeWidth="0.5"
            strokeDasharray="2 4"
          />
          <line
            x1="100"
            y1="0"
            x2="0"
            y2="100"
            stroke="currentColor"
            className="text-[#EEF2EF]"
            strokeWidth="0.5"
            strokeDasharray="2 4"
          />
        </svg>

        {/* Faint Complete Character Ghost in Background if enabled */}
        {showGhostOutline && (
          <div
            className="absolute inset-0 flex items-center justify-center font-jp text-[140px] font-bold text-[#DDE5E0] pointer-events-none select-none transition-opacity"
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
                  stroke="#1F2924"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="transition-colors"
                />
              );
            })}

            {/* Currently Active Stroke (Highlighted in Matcha Green with pulse) */}
            {activeStepData && (
              <g key={`active-${activeStepData.step}`}>
                {/* Glow underlay */}
                <path
                  d={activeStepData.path}
                  fill="none"
                  stroke="#42A86E"
                  strokeWidth="11"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0.3"
                />
                {/* Active stroke */}
                <path
                  d={activeStepData.path}
                  fill="none"
                  stroke="#2D7A4E"
                  strokeWidth="7.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="animate-pulse"
                />
              </g>
            )}

            {/* Step origin numbered badges */}
            {showNumbers &&
              steps.map((st) => {
                const isPassed = st.step <= currentStep;
                const isCurrent = st.step === currentStep;
                if (st.step > currentStep && !showGhostOutline) return null;

                const [cx, cy] = st.startPoint;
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
                      fill={isCurrent ? '#2D7A4E' : isPassed ? '#1F2924' : '#9AA8A0'}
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
          <div className="absolute inset-0 flex items-center justify-center font-jp text-[140px] font-bold text-[#1F2924]">
            {character}
          </div>
        )}

        {/* Step Counter Tag in top-left corner */}
        <div className="absolute top-2.5 left-2.5 z-20 px-2.5 py-0.5 rounded-full bg-[#1F2924]/85 text-white text-[10px] font-mono font-bold shadow-xs">
          {lang === 'uk'
            ? `Риска ${currentStep}/${totalSteps}`
            : `Stroke ${currentStep}/${totalSteps}`}
        </div>
      </div>

      {/* Stroke Step Instruction Box */}
      <div className="w-full mt-3 p-2.5 rounded-xl bg-[#F4F7F5] border border-[#E2E8E4] text-center min-h-[52px] flex items-center justify-center">
        {activeStepData ? (
          <p className="text-xs font-medium text-[#1F2924] leading-tight">
            <span className="font-bold text-[#2D7A4E] mr-1.5 font-mono">
              #{activeStepData.step}
            </span>
            {lang === 'uk' ? activeStepData.directionUk : activeStepData.directionEn}
          </p>
        ) : (
          <p className="text-xs text-[#5C6B63]">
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
              title={
                lang === 'uk' ? `Перейти до риски ${stepNum}` : `Go to stroke ${stepNum}`
              }
              className={`h-1.5 rounded-full transition-all duration-200 cursor-pointer ${
                isCurrent
                  ? 'w-6 bg-[#2D7A4E] shadow-xs'
                  : isDone
                    ? 'w-2 bg-[#1F2924]'
                    : 'w-2 bg-[#D7E0DA]'
              }`}
            />
          );
        })}
      </div>

      {/* Main Playback Controls Bar */}
      <div className="flex items-center justify-between w-full mt-3 pt-2.5 border-t border-[#EFF3F0]">
        {/* Reset / Step Back */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleReset}
            title={lang === 'uk' ? 'З початку (Риска 1)' : 'Reset to stroke 1'}
            className="p-1.5 rounded-lg text-[#5C6B63] hover:text-[#1F2924] hover:bg-[#F4F7F5] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handlePrev}
            disabled={currentStep <= 1}
            title={lang === 'uk' ? 'Попередня риска' : 'Previous stroke'}
            className="p-1.5 rounded-lg text-[#5C6B63] hover:text-[#1F2924] hover:bg-[#F4F7F5] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>

        {/* Center: Play / Pause */}
        <button
          type="button"
          onClick={() => setIsPlaying(!isPlaying)}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-semibold text-xs shadow-xs transition-all duration-200 cursor-pointer ${
            isPlaying
              ? 'bg-[#F5E6C4] hover:bg-[#EFE0B5] text-[#92620A] border border-[#E8D4A4]'
              : 'bg-[#2D7A4E] hover:bg-[#23613D] text-white'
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
            className="p-1.5 rounded-lg text-[#5C6B63] hover:text-[#1F2924] hover:bg-[#F4F7F5] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleShowAll}
            title={lang === 'uk' ? 'Показати всі риски одразу' : 'Show all strokes'}
            className="p-1.5 rounded-lg text-[#5C6B63] hover:text-[#2D7A4E] hover:bg-[#F4F7F5] transition-colors cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Auxiliary Settings: Speed & Visibility Toggles */}
      <div className="flex items-center justify-between w-full mt-2.5 text-[11px] text-[#5C6B63]">
        {/* Speed Selector */}
        <div className="flex items-center gap-1">
          <Gauge className="w-3 h-3 text-[#8C9B93]" />
          <span className="text-[10px] uppercase font-semibold text-[#5C6B63]">
            {lang === 'uk' ? 'Темп:' : 'Speed:'}
          </span>
          {[0.6, 1, 1.5].map((spd) => (
            <button
              key={spd}
              type="button"
              onClick={() => setPlaybackSpeed(spd)}
              className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-medium transition-colors cursor-pointer ${
                playbackSpeed === spd
                  ? 'bg-[#E8F3EC] text-[#2D7A4E] font-bold'
                  : 'hover:text-[#1F2924]'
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
            className={`px-1.5 py-0.5 rounded text-[10px] transition-colors cursor-pointer ${
              showNumbers
                ? 'bg-[#F4F7F5] border border-[#E2E8E4] text-[#1F2924] font-medium'
                : 'text-[#8C9B93] hover:text-[#5C6B63]'
            }`}
            title={lang === 'uk' ? 'Номери точок старту' : 'Toggle stroke start badges'}
          >
            {lang === 'uk'
              ? showNumbers
                ? 'Номери: Увімк'
                : 'Номери: Вимк'
              : showNumbers
                ? 'Nums On'
                : 'Nums Off'}
          </button>

          <button
            type="button"
            onClick={() => setShowGhostOutline(!showGhostOutline)}
            className={`px-1.5 py-0.5 rounded text-[10px] transition-colors cursor-pointer ${
              showGhostOutline
                ? 'bg-[#F4F7F5] border border-[#E2E8E4] text-[#1F2924] font-medium'
                : 'text-[#8C9B93] hover:text-[#5C6B63]'
            }`}
            title={lang === 'uk' ? 'Контур кандзі на тлі' : 'Toggle ghost guide in background'}
          >
            {lang === 'uk'
              ? showGhostOutline
                ? 'Фон: Увімк'
                : 'Фон: Вимк'
              : showGhostOutline
                ? 'Guide On'
                : 'Guide Off'}
          </button>
        </div>
      </div>
    </div>
  );
};
