import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Check, CheckCircle2, Clock, Flame, Pencil, PenTool, Play, Plus, RotateCw, X } from 'lucide-react';
import {
  AppLanguage,
  Deck,
  Flashcard,
  UserStats,
  WritingProgressEntry,
  WritingProgressMap,
} from '../types';
import { useTranslation } from '../utils/i18n';
import { getEffectiveUserStats } from '../utils/storage';
import { formatUkCardsCount, getDifficultCardIds, getDueCards } from '../utils/srs';
import { HIRAGANA_DATA, KATAKANA_DATA } from '../data/kanaData';

const TOTAL_KANA_COUNT = HIRAGANA_DATA.length + KATAKANA_DATA.length;

const DAILY_GOAL_PRESETS = [10, 20, 30, 50];

function formatUkSignsUnit(count: number): string {
  const mod100 = count % 100;
  const mod10 = count % 10;
  if (mod100 >= 11 && mod100 <= 14) return 'знаків';
  if (mod10 === 1) return 'знак';
  if (mod10 >= 2 && mod10 <= 4) return 'знаки';
  return 'знаків';
}

function formatUkWeakCaption(count: number): string {
  const mod100 = count % 100;
  const mod10 = count % 10;
  if (mod100 >= 11 && mod100 <= 14) return `${count} слабких`;
  if (mod10 === 1) return `${count} слабкий`;
  return `${count} слабких`;
}

interface DashboardProps {
  decks: Deck[];
  cards: Flashcard[];
  kanjiCount: number;
  manualReadCount: number;
  manualTotalCount: number;
  userStats: UserStats;
  writingProgress: WritingProgressMap;
  userName?: string | null;
  onStartStudy: (deck: Deck) => void;
  onStartSrsReview: () => void;
  onStartDifficultStudy: () => void;
  onPracticeWeakWriting: (weakEntries: WritingProgressEntry[]) => void;
  onOpenCardCreator: () => void;
  onGoToDecks: () => void;
  onGoToKana: () => void;
  onGoToManual: () => void;
  onGoToKanji: () => void;
  onBrowseDeckCards: (deckId: string) => void;
  onBrowseAllCards: () => void;
  onUpdateDailyGoal: (newGoal: number) => void;
  lang: AppLanguage;
}

export const Dashboard: React.FC<DashboardProps> = ({
  decks,
  cards,
  kanjiCount,
  manualReadCount,
  manualTotalCount,
  userStats,
  writingProgress,
  userName,
  onStartStudy,
  onStartSrsReview,
  onStartDifficultStudy,
  onPracticeWeakWriting,
  onOpenCardCreator,
  onGoToDecks,
  onGoToKana,
  onGoToManual,
  onGoToKanji,
  onBrowseDeckCards,
  onBrowseAllCards,
  onUpdateDailyGoal,
  lang,
}) => {
  const { t } = useTranslation(lang);
  const [isEditingGoal, setIsEditingGoal] = useState(false);
  const [goalDraft, setGoalDraft] = useState(String(userStats.dailyGoal));
  const goalPopoverRef = useRef<HTMLDivElement>(null);

  const effectiveStats = getEffectiveUserStats(userStats);

  useEffect(() => {
    setGoalDraft(String(effectiveStats.dailyGoal));
  }, [effectiveStats.dailyGoal]);

  useEffect(() => {
    if (!isEditingGoal) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (goalPopoverRef.current && !goalPopoverRef.current.contains(event.target as Node)) {
        setIsEditingGoal(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsEditingGoal(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isEditingGoal]);

  const handleSaveGoal = (value?: number) => {
    const parsed = value !== undefined ? value : parseInt(goalDraft, 10);
    if (!Number.isNaN(parsed) && parsed >= 1) {
      const clamped = Math.max(1, Math.min(200, Math.round(parsed)));
      onUpdateDailyGoal(clamped);
      setGoalDraft(String(clamped));
    } else {
      setGoalDraft(String(effectiveStats.dailyGoal));
    }
    setIsEditingGoal(false);
  };

  const dailyGoalProgress =
    effectiveStats.dailyGoal > 0
      ? Math.min(100, Math.round((effectiveStats.cardsStudiedToday / effectiveStats.dailyGoal) * 100))
      : 0;

  const cardsLearned = cards.filter((c) => c.mastery > 0).length;
  const hasStarted = userStats.totalReviews > 0 || cardsLearned > 0;
  const dueCards = useMemo(() => getDueCards(cards), [cards]);
  const dueCount = dueCards.length;
  const difficultCount = useMemo(() => getDifficultCardIds(cards).length, [cards]);

  const {
    practicedWritingCount,
    weakWritingEntries,
    kanaPracticedCount,
    kanjiPracticedCount,
  } = useMemo(() => {
    const practiced = Object.values(writingProgress).filter((entry) => entry.reviewsCount > 0);
    const weak = practiced
      .filter((entry) => entry.mastery <= 1)
      .sort((a, b) => a.mastery - b.mastery || a.reviewsCount - b.reviewsCount);

    let kanaCount = 0;
    let kanjiPracticed = 0;
    for (const entry of practiced) {
      if (entry.charType === 'hiragana' || entry.charType === 'katakana') {
        kanaCount++;
      } else if (entry.charType === 'kanji') {
        kanjiPracticed++;
      }
    }

    return {
      practicedWritingCount: practiced.length,
      weakWritingEntries: weak,
      kanaPracticedCount: kanaCount,
      kanjiPracticedCount: kanjiPracticed,
    };
  }, [writingProgress]);
  const weakWritingCount = weakWritingEntries.length;

  const reviewedCardsCount = useMemo(
    () => cards.filter((c) => c.reviewsCount > 0).length,
    [cards]
  );

  const isManualCompleted = manualTotalCount > 0 && manualReadCount >= manualTotalCount;
  const manualProgressPercent =
    manualTotalCount > 0
      ? Math.min(100, Math.round((manualReadCount / manualTotalCount) * 100))
      : 0;

  const recommendedRoadmapStep: 1 | 2 | 3 | 4 = useMemo(() => {
    if (kanaPracticedCount < 10) return 1;
    if (reviewedCardsCount < 10) return 2;
    if (!isManualCompleted && kanjiPracticedCount === 0) return 3;
    return 4;
  }, [kanaPracticedCount, reviewedCardsCount, isManualCompleted, kanjiPracticedCount]);

  const levelZeroDeck = useMemo(
    () =>
      decks.find((d) => d.id === 'deck-zero-survival') ||
      decks.find((d) => d.level === 'Zero') ||
      decks[0] ||
      null,
    [decks]
  );

  // Pick the most relevant deck for the single primary CTA:
  // If user already reviewed cards, resume the deck of the most recently reviewed card; otherwise start with the recommended beginner deck.
  const activeDeck = React.useMemo(() => {
    const reviewed = cards
      .filter((c) => c.lastReviewed)
      .sort((a, b) => (b.lastReviewed || '').localeCompare(a.lastReviewed || ''));

    if (reviewed.length > 0) {
      const lastDeck = decks.find((d) => d.id === reviewed[0].deckId);
      if (lastDeck) return lastDeck;
    }

    return (
      decks.find((d) => d.id === 'deck-zero-survival') ||
      decks.find((d) => d.isBeginnerRecommended) ||
      decks[0] ||
      null
    );
  }, [cards, decks]);

  const activeDeckTitle = activeDeck
    ? lang === 'uk' && activeDeck.titleUk
      ? activeDeck.titleUk
      : activeDeck.title
    : '';
  const activeDeckCardCount = activeDeck
    ? cards.filter((c) => c.deckId === activeDeck.id).length
    : 0;

  const firstName = userName ? userName.split(' ')[0] : null;
  const headline = hasStarted
    ? firstName
      ? `${t('greetingReturning')}, ${firstName}`
      : t('greetingReturning')
    : firstName
      ? `${lang === 'uk' ? 'Привіт' : 'Hello'}, ${firstName}`
      : t('greetingNew');

  const subtitle = hasStarted ? t('greetingSubReturning') : t('greetingSubNew');

  const formatLevel = (level: Deck['level']) => {
    if (level === 'Zero') return lang === 'uk' ? 'Рівень 0' : 'Level 0';
    return level;
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-16 animate-in fade-in duration-200">
      {/* Focal Hero: Compact Greeting + Single Primary CTA + Minimal Stats */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-10 items-end">
        {/* Left: Primary Focus */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-3">
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-stone-900 dark:text-stone-100 leading-tight text-balance">
              {headline}
            </h1>
            <p className="text-base text-stone-500 dark:text-stone-400 leading-relaxed max-w-lg">
              {subtitle}
            </p>
          </div>

          {/* Compact SRS Due-Today Status */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-stone-100/90 dark:bg-stone-900/80 border border-stone-200/70 dark:border-stone-800 text-xs text-stone-600 dark:text-stone-300">
            <Clock className={`w-3.5 h-3.5 shrink-0 ${dueCount > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'}`} />
            {dueCount > 0 ? (
              <span className="tabular-nums">
                {lang === 'uk' ? 'Сьогодні до повторення: ' : 'Due for review today: '}
                <strong className="font-semibold text-stone-900 dark:text-stone-100">
                  {lang === 'uk'
                    ? formatUkCardsCount(dueCount)
                    : `${dueCount} ${dueCount === 1 ? 'card' : 'cards'}`}
                </strong>
              </span>
            ) : (
              <span className="font-medium text-emerald-700 dark:text-emerald-300">
                {lang === 'uk' ? 'Усе повторено на сьогодні' : 'All caught up for today'}
              </span>
            )}
          </div>

          {activeDeck && (
            <div className="space-y-3 pt-1">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onStartStudy(activeDeck)}
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm sm:text-base font-medium transition-all active:scale-[0.99] shadow-xs cursor-pointer"
                >
                  <span>{hasStarted ? t('btnContinueLearning') : t('btnStartLearning')}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                {dueCount > 0 && (
                  <button
                    type="button"
                    onClick={onStartSrsReview}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 hover:border-rose-300 dark:hover:border-rose-800 text-stone-800 dark:text-stone-100 hover:text-rose-600 dark:hover:text-rose-400 text-sm sm:text-base font-medium transition-all active:scale-[0.99] cursor-pointer"
                  >
                    <RotateCw className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                    <span>{lang === 'uk' ? 'Повторити на сьогодні' : 'Review due today'}</span>
                  </button>
                )}
              </div>

              <p className="text-xs text-stone-500 dark:text-stone-400">
                <span>{formatLevel(activeDeck.level)}</span>
                <span className="mx-2 text-stone-300 dark:text-stone-700" aria-hidden="true">·</span>
                <span className="text-stone-700 dark:text-stone-300 font-medium">{activeDeckTitle}</span>
                <span className="mx-2 text-stone-300 dark:text-stone-700" aria-hidden="true">·</span>
                <span className="tabular-nums">{activeDeckCardCount} {t('statCards')}</span>
              </p>
            </div>
          )}
        </div>

        {/* Right: Minimal Stats (Daily Goal, Streak & Writing) */}
        <div className="lg:col-span-6 grid grid-cols-2 sm:grid-cols-3 gap-6 sm:gap-7 pt-6 lg:pt-0 border-t lg:border-t-0 lg:border-l border-stone-200/80 dark:border-stone-800/80 lg:pl-8">
          {/* Daily Goal */}
          <div className="relative space-y-2.5" ref={goalPopoverRef}>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-stone-500 dark:text-stone-400">
                {t('statDailyGoal')}
              </span>
              <button
                type="button"
                onClick={() => {
                  setGoalDraft(String(effectiveStats.dailyGoal));
                  setIsEditingGoal((prev) => !prev);
                }}
                className="inline-flex items-center gap-1 text-[11px] text-stone-400 hover:text-stone-800 dark:hover:text-stone-200 transition-colors cursor-pointer"
                aria-label={t('btnEditGoal')}
              >
                <Pencil className="w-3 h-3" />
                <span>{t('btnEditGoal')}</span>
              </button>
            </div>

            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl sm:text-4xl font-semibold text-stone-900 dark:text-stone-100 tabular-nums tracking-tight">
                {effectiveStats.cardsStudiedToday}
              </span>
              <button
                type="button"
                onClick={() => {
                  setGoalDraft(String(effectiveStats.dailyGoal));
                  setIsEditingGoal(true);
                }}
                className="text-sm text-stone-400 dark:text-stone-500 hover:text-rose-600 dark:hover:text-rose-400 tabular-nums transition-colors cursor-pointer"
                title={t('btnEditGoal')}
              >
                / {effectiveStats.dailyGoal}
              </button>
            </div>

            <div className="w-full h-1 bg-stone-200/80 dark:bg-stone-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-rose-600 dark:bg-rose-500 rounded-full transition-all duration-500"
                style={{ width: `${dailyGoalProgress}%` }}
              />
            </div>

            {isEditingGoal && (
              <div className="absolute left-0 top-full mt-3 z-30 w-60 p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-lg space-y-3 animate-in fade-in duration-150">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-stone-600 dark:text-stone-300">
                    {t('dailyGoalPrompt')}
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsEditingGoal(false)}
                    className="p-0.5 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 transition-colors cursor-pointer"
                    aria-label={t('btnCancel')}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-4 gap-1.5">
                  {DAILY_GOAL_PRESETS.map((preset) => {
                    const isSelected = effectiveStats.dailyGoal === preset;
                    return (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => handleSaveGoal(preset)}
                        className={`py-1.5 rounded-lg text-xs font-medium tabular-nums transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-rose-600 text-white'
                            : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-700'
                        }`}
                      >
                        {preset}
                      </button>
                    );
                  })}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSaveGoal();
                  }}
                  className="flex items-center gap-2"
                >
                  <input
                    type="number"
                    min={1}
                    max={200}
                    value={goalDraft}
                    onChange={(e) => setGoalDraft(e.target.value)}
                    className="w-full px-3 py-1.5 text-sm tabular-nums rounded-lg bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-700 text-stone-900 dark:text-stone-100 focus:outline-none focus:border-rose-500"
                    autoFocus
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center px-3 py-1.5 rounded-lg bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 text-xs font-medium hover:opacity-90 transition-opacity shrink-0 cursor-pointer"
                    aria-label={t('btnSave')}
                  >
                    <Check className="w-4 h-4" />
                  </button>
                </form>
              </div>
            )}
          </div>

          {/* Current Streak */}
          <div className="space-y-2.5">
            <span className="text-xs font-medium text-stone-500 dark:text-stone-400 block">
              {t('statStreak')}
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl sm:text-4xl font-semibold text-stone-900 dark:text-stone-100 tabular-nums tracking-tight">
                {effectiveStats.streakDays}
              </span>
              <span className="text-sm text-stone-400 dark:text-stone-500">
                {lang === 'uk' ? 'днів' : 'days'}
              </span>
            </div>
            <p className="text-xs text-stone-400 dark:text-stone-500 truncate">
              {effectiveStats.cardsStudiedToday > 0
                ? t('statActiveToday')
                : t('statNotActiveToday')}
            </p>
          </div>

          {/* Writing Practice (Прописи) */}
          <div className="col-span-2 sm:col-span-1 space-y-2.5">
            <span className="text-xs font-medium text-stone-500 dark:text-stone-400 block">
              {lang === 'uk' ? 'Прописи' : 'Writing'}
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl sm:text-4xl font-semibold text-stone-900 dark:text-stone-100 tabular-nums tracking-tight">
                {practicedWritingCount}
              </span>
              <span className="text-sm text-stone-400 dark:text-stone-500">
                {lang === 'uk'
                  ? formatUkSignsUnit(practicedWritingCount)
                  : practicedWritingCount === 1
                    ? 'char'
                    : 'chars'}
              </span>
            </div>
            <div className="space-y-1">
              <p
                className={`text-xs truncate ${
                  weakWritingCount > 0
                    ? 'text-amber-600 dark:text-amber-400 font-medium'
                    : 'text-emerald-600 dark:text-emerald-400'
                }`}
              >
                {weakWritingCount > 0
                  ? lang === 'uk'
                    ? formatUkWeakCaption(weakWritingCount)
                    : `${weakWritingCount} weak`
                  : lang === 'uk'
                    ? 'Усі в нормі'
                    : 'All good'}
              </p>
              {weakWritingCount > 0 && (
                <button
                  type="button"
                  onClick={() => onPracticeWeakWriting(weakWritingEntries)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300 transition-colors cursor-pointer"
                >
                  <PenTool className="w-3 h-3 shrink-0" />
                  <span>{lang === 'uk' ? 'Тренувати слабкі' : 'Practice weak'}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Hairline Divider */}
      <div className="border-t border-stone-200/70 dark:border-stone-800/70" />

      {/* Interactive Learning Roadmap (4 open steps, soft highlight on recommended step) */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-semibold text-stone-900 dark:text-stone-100">
            {lang === 'uk' ? 'Ваш маршрут вивчення японської' : 'Your Japanese learning roadmap'}
          </h2>
          <span className="text-xs text-stone-400 dark:text-stone-500">
            {lang === 'uk' ? '4 кроки · відкривайте в будь-якому порядку' : '4 steps · open in any order'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {([
            {
              step: 1 as const,
              number: '01',
              title: lang === 'uk' ? 'Абетка (Хіраґана та Катакана)' : 'Kana (Hiragana & Katakana)',
              description:
                lang === 'uk'
                  ? 'Фундамент читання без ромадзі'
                  : 'Foundation of reading without romaji',
              progressText:
                lang === 'uk'
                  ? `${kanaPracticedCount} / ${TOTAL_KANA_COUNT} знаків`
                  : `${kanaPracticedCount} / ${TOTAL_KANA_COUNT} chars`,
              progressPercent:
                TOTAL_KANA_COUNT > 0
                  ? Math.min(100, Math.round((kanaPracticedCount / TOTAL_KANA_COUNT) * 100))
                  : 0,
              isCompleted: TOTAL_KANA_COUNT > 0 && kanaPracticedCount >= TOTAL_KANA_COUNT,
              cta: lang === 'uk' ? 'До абетки' : 'Open Kana',
              onClick: onGoToKana,
            },
            {
              step: 2 as const,
              number: '02',
              title: lang === 'uk' ? 'Базові фрази та слова' : 'Core Phrases & Words',
              description:
                lang === 'uk'
                  ? 'Перші життєво необхідні слова з SRS-повторенням'
                  : 'Essential first words with SRS review',
              progressText:
                lang === 'uk'
                  ? `${reviewedCardsCount} / ${cards.length} карток`
                  : `${reviewedCardsCount} / ${cards.length} cards`,
              progressPercent:
                cards.length > 0
                  ? Math.min(100, Math.round((reviewedCardsCount / cards.length) * 100))
                  : 0,
              isCompleted: cards.length > 0 && reviewedCardsCount >= cards.length,
              cta: lang === 'uk' ? 'Вчити Рівень 0' : 'Study Level 0',
              onClick: () => (levelZeroDeck ? onStartStudy(levelZeroDeck) : onGoToDecks()),
            },
            {
              step: 3 as const,
              number: '03',
              title: lang === 'uk' ? 'Граматичний скелет' : 'Grammar Skeleton',
              description:
                lang === 'uk'
                  ? 'Порядок слів SOV та базові частки は, を, に, で'
                  : 'SOV word order and core particles は, を, に, で',
              progressText:
                lang === 'uk'
                  ? `${manualReadCount} / ${manualTotalCount} розділів`
                  : `${manualReadCount} / ${manualTotalCount} chapters`,
              progressPercent: manualProgressPercent,
              isCompleted: isManualCompleted,
              cta: isManualCompleted
                ? lang === 'uk'
                  ? 'Повторити'
                  : 'Review'
                : lang === 'uk'
                  ? 'Читати підручник'
                  : 'Open Manual',
              onClick: onGoToManual,
            },
            {
              step: 4 as const,
              number: '04',
              title: lang === 'uk' ? 'Перші Кандзі' : 'First Kanji',
              description:
                lang === 'uk'
                  ? 'Ієрогліфи через слова та тренування пропису'
                  : 'Characters through words and writing practice',
              progressText:
                lang === 'uk'
                  ? `${kanjiPracticedCount} / ${kanjiCount} кандзі`
                  : `${kanjiPracticedCount} / ${kanjiCount} kanji`,
              progressPercent:
                kanjiCount > 0
                  ? Math.min(100, Math.round((kanjiPracticedCount / kanjiCount) * 100))
                  : 0,
              isCompleted: kanjiCount > 0 && kanjiPracticedCount >= kanjiCount,
              cta: lang === 'uk' ? 'До кандзі' : 'Open Kanji',
              onClick: onGoToKanji,
            },
          ]).map((item) => {
            const isRecommended = !item.isCompleted && recommendedRoadmapStep === item.step;
            return (
              <button
                key={item.step}
                type="button"
                onClick={item.onClick}
                className={`group text-left rounded-2xl p-5 border transition-all duration-200 flex flex-col justify-between gap-5 cursor-pointer ${
                  item.isCompleted
                    ? 'bg-emerald-50/35 dark:bg-emerald-950/15 border-emerald-300/70 dark:border-emerald-500/30 hover:border-emerald-400/80 dark:hover:border-emerald-500/50'
                    : isRecommended
                      ? 'bg-rose-50/45 dark:bg-rose-950/20 border-rose-300/80 dark:border-rose-500/40 shadow-2xs'
                      : 'bg-white dark:bg-stone-900/60 border-stone-200/70 dark:border-stone-800/80 hover:border-stone-300 dark:hover:border-stone-700'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span
                      className={`font-mono font-semibold tracking-wider ${
                        item.isCompleted
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : isRecommended
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-stone-400 dark:text-stone-500'
                      }`}
                    >
                      {lang === 'uk' ? `КРОК ${item.number}` : `STEP ${item.number}`}
                    </span>
                    {item.isCompleted ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                        <Check className="w-3 h-3" />
                        <span>{lang === 'uk' ? 'Завершено' : 'Completed'}</span>
                      </span>
                    ) : isRecommended ? (
                      <span className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
                        {lang === 'uk' ? 'Рекомендовано' : 'Recommended'}
                      </span>
                    ) : null}
                  </div>

                  <h3 className="text-sm sm:text-[15px] font-semibold text-stone-900 dark:text-stone-100 group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors leading-snug">
                    {item.title}
                  </h3>

                  <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="space-y-2.5 pt-1">
                  <div className="w-full h-1 bg-stone-200/70 dark:bg-stone-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        item.isCompleted
                          ? 'bg-emerald-500'
                          : 'bg-rose-600/85 dark:bg-rose-500'
                      }`}
                      style={{ width: `${item.progressPercent}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-stone-500 dark:text-stone-400 tabular-nums truncate">
                      {item.progressText}
                    </span>
                    <span className="inline-flex items-center gap-1 font-medium text-stone-700 dark:text-stone-300 group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors shrink-0">
                      <span>{item.cta}</span>
                      <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Hairline Divider */}
      <div className="border-t border-stone-200/70 dark:border-stone-800/70" />

      {/* Clean Decks Section */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <div className="flex items-baseline gap-2.5">
            <h2 className="text-lg font-semibold text-stone-900 dark:text-stone-100">
              {t('navDecks')}
            </h2>
            <span className="text-xs text-stone-400 dark:text-stone-500 tabular-nums">
              {decks.length}
            </span>
          </div>

          <div className="flex items-center gap-5 text-xs sm:text-sm">
            <button
              type="button"
              onClick={onBrowseAllCards}
              className="text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 transition-colors cursor-pointer"
            >
              {t('btnAllCards')} ({cards.length})
            </button>
            <button
              type="button"
              onClick={onGoToDecks}
              className="text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 transition-colors cursor-pointer"
            >
              {t('secViewAll')}
            </button>
            <button
              type="button"
              onClick={onOpenCardCreator}
              className="inline-flex items-center gap-1 font-medium text-rose-600 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t('btnAddCard')}</span>
            </button>
          </div>
        </div>

        {/* Dynamic Virtual Deck: Difficult Words (Складні слова) */}
        <div
          className={`rounded-2xl p-5 border transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
            difficultCount > 0
              ? 'bg-amber-50/40 dark:bg-amber-950/15 border-amber-300/75 dark:border-amber-500/35'
              : 'bg-white dark:bg-stone-900/50 border-stone-200/70 dark:border-stone-800/80'
          }`}
        >
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2 text-xs">
              {difficultCount > 0 ? (
                <Flame className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
              ) : (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              )}
              <span
                className={`font-medium ${
                  difficultCount > 0
                    ? 'text-amber-700 dark:text-amber-400'
                    : 'text-emerald-700 dark:text-emerald-400'
                }`}
              >
                {lang === 'uk' ? 'Робота над помилками · SRS' : 'Mistake review · SRS'}
              </span>
              <span className="text-stone-300 dark:text-stone-700" aria-hidden="true">·</span>
              <span className="tabular-nums text-stone-500 dark:text-stone-400">
                {lang === 'uk'
                  ? formatUkCardsCount(difficultCount)
                  : `${difficultCount} ${difficultCount === 1 ? 'card' : 'cards'}`}
              </span>
            </div>

            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
              <h3 className="text-base font-semibold text-stone-900 dark:text-stone-100">
                {lang === 'uk' ? 'Складні слова' : 'Difficult Words'}
              </h3>
              <span className="text-xs font-jp text-stone-400 dark:text-stone-500">
                苦手な単語
              </span>
            </div>

            <p className="text-xs text-stone-500 dark:text-stone-400">
              {difficultCount > 0
                ? lang === 'uk'
                  ? 'Вивчені картки, у яких ви помилялися або які потребують додаткового закріплення.'
                  : 'Previously studied cards with low ease factor or recent misses for focused review.'
                : lang === 'uk'
                  ? 'Немає складних слів — чудова робота!'
                  : 'No difficult words — great job!'}
            </p>
          </div>

          <button
            type="button"
            onClick={onStartDifficultStudy}
            disabled={difficultCount === 0}
            className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium transition-colors shrink-0 ${
              difficultCount > 0
                ? 'bg-rose-600 hover:bg-rose-700 text-white cursor-pointer'
                : 'bg-stone-100 dark:bg-stone-800/70 text-stone-400 dark:text-stone-500 cursor-not-allowed'
            }`}
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>{lang === 'uk' ? 'Тренувати складні' : 'Practice difficult'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {decks.map((deck) => {
            const deckCards = cards.filter((c) => c.deckId === deck.id);
            const deckMastered = deckCards.filter((c) => c.mastery === 3).length;
            const deckPercent =
              deckCards.length > 0 ? Math.round((deckMastered / deckCards.length) * 100) : 0;
            const displayTitle = lang === 'uk' && deck.titleUk ? deck.titleUk : deck.title;

            return (
              <div
                key={deck.id}
                onClick={() => deckCards.length > 0 && onStartStudy(deck)}
                className="group bg-white dark:bg-stone-900/60 border border-stone-200/70 dark:border-stone-800/80 hover:border-stone-300 dark:hover:border-stone-700 rounded-2xl p-6 transition-all duration-200 flex flex-col justify-between gap-6 cursor-pointer"
              >
                <div className="space-y-2">
                  <div className="text-xs text-stone-400 dark:text-stone-500 flex items-center gap-1.5">
                    <span>{formatLevel(deck.level)}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {deckCards.length} {t('statCards')}
                    </span>
                  </div>

                  <h3 className="text-base font-semibold text-stone-900 dark:text-stone-100 group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors leading-snug">
                    {displayTitle}
                  </h3>

                  <p className="text-xs text-stone-400 dark:text-stone-500 font-jp truncate">
                    {deck.titleJp}
                  </p>
                </div>

                <div className="space-y-2.5">
                  <div className="w-full h-1 bg-stone-100 dark:bg-stone-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-rose-600/80 dark:bg-rose-500 rounded-full transition-all duration-300"
                      style={{ width: `${deckPercent}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-stone-500 dark:text-stone-400 tabular-nums">
                      {deckPercent}% {t('mastered')}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onBrowseDeckCards(deck.id);
                      }}
                      className="text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 transition-colors cursor-pointer"
                    >
                      {lang === 'uk' ? 'Картки' : 'Cards'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
