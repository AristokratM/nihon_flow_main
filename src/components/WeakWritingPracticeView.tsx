import React, { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, RotateCw, Volume2 } from 'lucide-react';
import {
  AppLanguage,
  KanjiItem,
  MasteryLevel,
  WritingCharType,
  WritingProgressEntry,
  WritingProgressMap,
} from '../types';
import { HIRAGANA_DATA, KATAKANA_DATA } from '../data/kanaData';
import { playJapaneseSpeech } from '../utils/audio';
import { getWritingProgressKey } from '../utils/cloudProgress';
import { WritingCanvasPad } from './WritingCanvasPad';

interface WeakWritingPracticeViewProps {
  initialQueue: WritingProgressEntry[];
  writingProgress: WritingProgressMap;
  kanjiList: KanjiItem[];
  onRecordWritingPractice: (
    character: string,
    charType: WritingCharType,
    mastery: MasteryLevel
  ) => void;
  onExit: () => void;
  lang: AppLanguage;
}

export const WeakWritingPracticeView: React.FC<WeakWritingPracticeViewProps> = ({
  initialQueue,
  writingProgress,
  kanjiList,
  onRecordWritingPractice,
  onExit,
  lang,
}) => {
  const isUk = lang === 'uk';
  const [queue, setQueue] = useState<WritingProgressEntry[]>(() => [...initialQueue]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  const currentItem = queue[currentIndex];

  const charDetails = useMemo(() => {
    if (!currentItem) return null;

    if (currentItem.charType === 'kanji') {
      const found = kanjiList.find((k) => k.character === currentItem.character);
      return {
        typeLabel: isUk ? 'Кандзі' : 'Kanji',
        reading: found
          ? [...found.kunyomi.slice(0, 2), ...found.onyomi.slice(0, 2)].join(' · ')
          : '',
        meaning: found ? (isUk && found.meaningUk ? found.meaningUk : found.meaning) : '',
        expectedStrokes: found?.strokes,
        audioText: found?.kunyomi[0] || currentItem.character,
      };
    }

    const dataset = currentItem.charType === 'hiragana' ? HIRAGANA_DATA : KATAKANA_DATA;
    const found = dataset.find((k) => k.kana === currentItem.character);
    return {
      typeLabel:
        currentItem.charType === 'hiragana'
          ? isUk
            ? 'Хіраґана'
            : 'Hiragana'
          : isUk
            ? 'Катакана'
            : 'Katakana',
      reading: found ? found.romaji : '',
      meaning: found
        ? isUk && found.soundExampleUk
          ? found.soundExampleUk
          : found.soundExample
        : '',
      expectedStrokes: undefined,
      audioText: currentItem.character,
    };
  }, [currentItem, kanjiList, isUk]);

  const remainingWeakAfterSession = useMemo(
    () =>
      Object.values(writingProgress)
        .filter((entry) => entry.reviewsCount > 0 && entry.mastery <= 1)
        .sort((a, b) => a.mastery - b.mastery || a.reviewsCount - b.reviewsCount),
    [writingProgress]
  );

  const handleNextCharacter = () => {
    if (currentIndex + 1 < queue.length) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setIsCompleted(true);
    }
  };

  const handleRestartWeak = () => {
    if (remainingWeakAfterSession.length === 0) {
      onExit();
      return;
    }
    setQueue([...remainingWeakAfterSession]);
    setCurrentIndex(0);
    setIsCompleted(false);
  };

  if (!currentItem && !isCompleted) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <p className="text-sm text-[#5C6B63]">
          {isUk ? 'Усі прописи в нормі — слабких знаків немає.' : 'All writing characters look good!'}
        </p>
        <button
          type="button"
          onClick={onExit}
          className="px-5 py-2.5 rounded-xl bg-[#2D7A4E] hover:bg-[#23613D] text-white text-sm font-semibold transition-all duration-200 cursor-pointer"
        >
          {isUk ? 'На головну' : 'Back to Dashboard'}
        </button>
      </div>
    );
  }

  if (isCompleted) {
    return (
      <div className="max-w-lg mx-auto px-4 py-14 animate-in fade-in duration-200">
        <div className="bg-white border border-[#E2E8E4] rounded-2xl p-8 text-center space-y-6 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-[#E8F3EC] text-[#2D7A4E] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>

          <div className="space-y-1.5">
            <h2 className="text-xl font-bold text-[#1F2924]">
              {isUk ? 'Тренування завершено' : 'Practice complete'}
            </h2>
            <p className="text-sm text-[#5C6B63]">
              {remainingWeakAfterSession.length === 0
                ? isUk
                  ? 'Чудова робота! Усі слабкі прописи підтягнуто.'
                  : 'Great work! All weak characters are now caught up.'
                : isUk
                  ? `Залишилося слабких знаків: ${remainingWeakAfterSession.length}`
                  : `Weak characters remaining: ${remainingWeakAfterSession.length}`}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            {remainingWeakAfterSession.length > 0 && (
              <button
                type="button"
                onClick={handleRestartWeak}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2D7A4E] hover:bg-[#23613D] text-white text-sm font-semibold transition-all duration-200 shadow-sm cursor-pointer"
              >
                <RotateCw className="w-4 h-4" />
                <span>{isUk ? 'Повторити ще раз' : 'Practice again'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onExit}
              className="px-5 py-2.5 rounded-xl border border-[#E2E8E4] bg-white hover:bg-[#F4F7F5] text-[#1F2924] text-sm font-medium transition-all duration-200 cursor-pointer"
            >
              {isUk ? 'На головну' : 'Back to Dashboard'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const liveEntry =
    writingProgress[getWritingProgressKey(currentItem.charType, currentItem.character)];
  const liveMastery: MasteryLevel = liveEntry?.mastery ?? currentItem.mastery;
  const liveReviewsCount = liveEntry?.reviewsCount ?? currentItem.reviewsCount;
  const progressPercent = Math.round(((currentIndex + 1) / queue.length) * 100);

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 animate-in fade-in duration-200">
      {/* Top Session Bar */}
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#E2E8E4]">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#5C6B63] hover:text-[#1F2924] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{isUk ? 'Назад' : 'Back'}</span>
        </button>

        <div className="flex items-center gap-2 text-xs sm:text-sm text-[#5C6B63]">
          <span className="font-semibold text-[#1F2924]">
            {isUk ? 'Слабкі прописи' : 'Weak Writing'}
          </span>
          <span className="text-[#C8D4CC]">·</span>
          <span className="tabular-nums font-mono font-semibold text-[#2D7A4E]">
            {currentIndex + 1} / {queue.length}
          </span>
        </div>

        <div className="w-14" aria-hidden="true" />
      </div>

      {/* Thin Progress Bar */}
      <div className="w-full h-1.5 bg-[#E2E8E4] rounded-full overflow-hidden mb-8">
        <div
          className="h-full bg-[#2D7A4E] rounded-full transition-all duration-200"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Focused Practice Card */}
      <div className="bg-white border border-[#E2E8E4] rounded-2xl p-6 sm:p-8 flex flex-col items-center gap-6 shadow-sm">
        {/* Character Context Header */}
        <div className="w-full flex items-center justify-between gap-4 pb-5 border-b border-[#EFF3F0]">
          <div className="flex items-center gap-4 min-w-0">
            <div className="text-5xl font-bold font-jp text-[#1F2924] leading-none shrink-0">
              {currentItem.character}
            </div>
            <div className="min-w-0 space-y-0.5">
              <span className="text-[11px] font-semibold text-[#2D7A4E] block">
                {charDetails?.typeLabel}
              </span>
              {charDetails?.meaning && (
                <div className="text-sm sm:text-base font-semibold text-[#1F2924] truncate">
                  {charDetails.meaning}
                </div>
              )}
              {charDetails?.reading && (
                <div className="text-xs text-[#5C6B63] font-mono truncate">
                  {charDetails.reading}
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => playJapaneseSpeech(charDetails?.audioText || currentItem.character)}
            className="p-2.5 rounded-xl border border-[#C5DFD0] bg-[#E8F3EC] hover:bg-[#DCF0E3] text-[#2D7A4E] transition-colors cursor-pointer shrink-0"
            title={isUk ? 'Прослухати вимову' : 'Listen pronunciation'}
          >
            <Volume2 className="w-4 h-4" />
          </button>
        </div>

        {/* Interactive Drawing Canvas Pad */}
        <WritingCanvasPad
          character={currentItem.character}
          expectedStrokes={charDetails?.expectedStrokes}
          writingMastery={liveMastery}
          writingReviewsCount={liveReviewsCount}
          onCompleteWriting={(ratedMastery) =>
            onRecordWritingPractice(currentItem.character, currentItem.charType, ratedMastery)
          }
          onNextCharacter={handleNextCharacter}
          lang={lang}
        />
      </div>
    </div>
  );
};
