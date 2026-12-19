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
        <p className="text-sm text-stone-500 dark:text-stone-400">
          {isUk ? 'Усі прописи в нормі — слабких знаків немає.' : 'All writing characters look good!'}
        </p>
        <button
          type="button"
          onClick={onExit}
          className="px-5 py-2.5 rounded-xl bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 text-sm font-medium cursor-pointer"
        >
          {isUk ? 'На головну' : 'Back to Dashboard'}
        </button>
      </div>
    );
  }

  if (isCompleted) {
    return (
      <div className="max-w-lg mx-auto px-4 py-14 animate-in fade-in duration-200">
        <div className="bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 rounded-2xl p-8 text-center space-y-6">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>

          <div className="space-y-1.5">
            <h2 className="text-xl font-semibold text-stone-900 dark:text-stone-100">
              {isUk ? 'Тренування завершено' : 'Practice complete'}
            </h2>
            <p className="text-sm text-stone-500 dark:text-stone-400">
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
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-medium transition-colors cursor-pointer"
              >
                <RotateCw className="w-4 h-4" />
                <span>{isUk ? 'Повторити ще раз' : 'Practice again'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onExit}
              className="px-5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 hover:bg-stone-50 dark:hover:bg-stone-800 text-stone-800 dark:text-stone-100 text-sm font-medium transition-colors cursor-pointer"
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
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-stone-200/80 dark:border-stone-800">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{isUk ? 'Назад' : 'Back'}</span>
        </button>

        <div className="flex items-center gap-2 text-xs sm:text-sm text-stone-500 dark:text-stone-400">
          <span className="font-semibold text-stone-900 dark:text-stone-100">
            {isUk ? 'Слабкі прописи' : 'Weak Writing'}
          </span>
          <span>·</span>
          <span className="tabular-nums font-mono font-medium text-stone-900 dark:text-stone-100">
            {currentIndex + 1} / {queue.length}
          </span>
        </div>

        <div className="w-14" aria-hidden="true" />
      </div>

      {/* Thin Progress Bar */}
      <div className="w-full h-1 bg-stone-200/80 dark:bg-stone-800 rounded-full overflow-hidden mb-8">
        <div
          className="h-full bg-rose-600 dark:bg-rose-500 transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Focused Practice Card */}
      <div className="bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 rounded-2xl p-6 sm:p-8 flex flex-col items-center gap-6">
        {/* Character Context Header */}
        <div className="w-full flex items-center justify-between gap-4 pb-5 border-b border-stone-100 dark:border-stone-800/80">
          <div className="flex items-center gap-4 min-w-0">
            <div className="text-5xl font-bold font-jp text-stone-900 dark:text-stone-100 leading-none shrink-0">
              {currentItem.character}
            </div>
            <div className="min-w-0 space-y-0.5">
              <span className="text-[11px] font-medium text-rose-600 dark:text-rose-400 block">
                {charDetails?.typeLabel}
              </span>
              {charDetails?.meaning && (
                <div className="text-sm sm:text-base font-semibold text-stone-900 dark:text-stone-100 truncate">
                  {charDetails.meaning}
                </div>
              )}
              {charDetails?.reading && (
                <div className="text-xs text-stone-500 dark:text-stone-400 font-mono truncate">
                  {charDetails.reading}
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => playJapaneseSpeech(charDetails?.audioText || currentItem.character)}
            className="p-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 hover:bg-stone-100 dark:hover:bg-stone-700 text-stone-600 dark:text-stone-300 transition-colors cursor-pointer shrink-0"
            title={isUk ? 'Прослухати вимову' : 'Listen pronunciation'}
          >
            <Volume2 className="w-4 h-4 text-rose-600 dark:text-rose-400" />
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
