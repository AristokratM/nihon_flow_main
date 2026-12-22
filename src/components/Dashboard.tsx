import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Flame,
  Lock,
  Pencil,
  Play,
  Plus,
  RotateCw,
  X,
} from 'lucide-react';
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
import { STANDARD_DECK_IDS } from '../utils/cloudProgress';
import { getDeckDifficulty, getDifficultyLabel } from '../utils/difficulty';
import { HIRAGANA_DATA, KATAKANA_DATA } from '../data/kanaData';
import {
  BambooCornerSilhouette,
  BambooSprigIcon,
  CalligraphyBrushIcon,
  DailyGoalRing,
  SumiEBambooBackdrop,
  SumiEBambooLeftAccent,
} from './BotanicalIcons';
import { LandingInteractivePreview } from './LandingInteractivePreview';
import {
  DifficultyBadge,
  DifficultyEmptyState,
  DifficultyFilterBar,
  type DifficultyFilterValue,
} from './DifficultyFilterBar';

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
  onGoToTopics?: () => void;
  onGoToKana: () => void;
  onGoToManual: () => void;
  onGoToKanji: () => void;
  onBrowseDeckCards: (deckId: string) => void;
  onBrowseAllCards: () => void;
  onUpdateDailyGoal: (newGoal: number) => void;
  isPro: boolean;
  isSignedIn: boolean;
  authLoading: boolean;
  onSignInWithGoogle: () => void;
  onOpenPricing: () => void;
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
  onGoToTopics,
  onGoToKana,
  onGoToManual,
  onGoToKanji,
  onBrowseDeckCards,
  onBrowseAllCards,
  onUpdateDailyGoal,
  isPro,
  isSignedIn,
  authLoading,
  onSignInWithGoogle,
  onOpenPricing,
  lang,
}) => {
  const { t } = useTranslation(lang);
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyFilterValue>('all');
  const [isEditingGoal, setIsEditingGoal] = useState(false);
  const [goalDraft, setGoalDraft] = useState(String(userStats.dailyGoal));
  const goalPopoverRef = useRef<HTMLDivElement>(null);

  const filteredDashboardDecks = useMemo(() => {
    if (selectedDifficulty === 'all') return decks;
    return decks.filter((deck) => getDeckDifficulty(deck) === selectedDifficulty);
  }, [decks, selectedDifficulty]);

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

  const activeDeck = React.useMemo(() => {
    const eligibleDecks = decks.filter((deck) => {
      if (!isPro && !STANDARD_DECK_IDS.has(deck.id)) return false;
      return cards.some((c) => c.deckId === deck.id);
    });

    if (eligibleDecks.length === 0) {
      return decks[0] || null;
    }

    // 1. Deck with the most due SRS review cards today
    if (dueCards.length > 0) {
      const dueCountByDeck = new Map<string, number>();
      for (const card of dueCards) {
        dueCountByDeck.set(card.deckId, (dueCountByDeck.get(card.deckId) ?? 0) + 1);
      }

      let bestDueDeck: Deck | null = null;
      let maxDueCount = 0;
      for (const deck of eligibleDecks) {
        const count = dueCountByDeck.get(deck.id) ?? 0;
        if (count > maxDueCount) {
          maxDueCount = count;
          bestDueDeck = deck;
        }
      }

      if (bestDueDeck && maxDueCount > 0) {
        return bestDueDeck;
      }
    }

    // Precompute per-deck mastery stats in list/roadmap order
    const deckStats = eligibleDecks.map((deck) => {
      const deckCards = cards.filter((c) => c.deckId === deck.id);
      const masteredCount = deckCards.filter((c) => c.mastery === 3).length;
      const masteredPercent =
        deckCards.length > 0 ? Math.round((masteredCount / deckCards.length) * 100) : 0;
      const hasStartedDeck = deckCards.some((c) => c.reviewsCount > 0 || c.mastery > 0);
      return { deck, masteredPercent, hasStartedDeck };
    });

    // 2a. First deck in list order that is in progress (mastered > 0% and < 100%)
    const inProgressByMastery = deckStats.find(
      (item) => item.masteredPercent > 0 && item.masteredPercent < 100
    );
    if (inProgressByMastery) {
      return inProgressByMastery.deck;
    }

    // 2b. First deck in list order that has started reviews/learning but is < 100% mastered
    const inProgressByReviews = deckStats.find(
      (item) => item.hasStartedDeck && item.masteredPercent < 100
    );
    if (inProgressByReviews) {
      return inProgressByReviews.deck;
    }

    // 2c. First 0% (not 100% mastered) deck in list order
    const firstUnmastered = deckStats.find((item) => item.masteredPercent < 100);
    if (firstUnmastered) {
      return firstUnmastered.deck;
    }

    // Fallback when every deck is 100% mastered
    return eligibleDecks[0];
  }, [cards, decks, dueCards, isPro]);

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

  const formatDeckDifficulty = (deck: Deck) =>
    getDifficultyLabel(getDeckDifficulty(deck), lang);

  const roadmapSteps = [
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
      cta: lang === 'uk' ? 'До абетки' : 'Kana',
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
      cta: lang === 'uk' ? 'Вчити' : 'Study',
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
          ? 'Читати'
          : 'Read',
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
      cta: lang === 'uk' ? 'До кандзі' : 'Kanji',
      onClick: onGoToKanji,
    },
  ];

  return (
    <div className="relative overflow-x-clip">
      {/* Artistic Japanese sumi-e bamboo backdrop — upper-right & right margin */}
      <div
        aria-hidden="true"
        className="hidden md:block absolute top-0 right-0 w-[420px] lg:w-[520px] xl:w-[580px] pointer-events-none select-none z-0 opacity-[0.14] lg:opacity-[0.16]"
      >
        <SumiEBambooBackdrop className="w-full h-auto" />
      </div>

      {/* Delicate balancing sumi-e bamboo sprout in open left margin on wide screens */}
      <div
        aria-hidden="true"
        className="hidden xl:block absolute top-[340px] left-0 w-[240px] 2xl:w-[290px] pointer-events-none select-none z-0 opacity-[0.12]"
      >
        <SumiEBambooLeftAccent className="w-full h-auto" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-12">
      {/* Top Hero: Open Calm Greeting + Primary CTA on Left, Open Live Metrics on Right */}
      <section className="relative z-20 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
        {/* Left: Primary Focus */}
        <div className="lg:col-span-6 space-y-5 animate-fade-up">
          <div className="space-y-2.5">
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#1F2924] leading-tight text-balance">
              {headline}
            </h1>
            <p className="text-base text-[#5C6B63] leading-relaxed max-w-lg">
              {subtitle}
            </p>
          </div>

          {/* Quiet SRS Due-Today Status */}
          <div className="inline-flex items-center gap-2 text-xs text-[#5C6B63]">
            <Clock
              className={`w-3.5 h-3.5 shrink-0 ${
                dueCount > 0 ? 'text-[#92620A]' : 'text-[#2D7A4E]'
              }`}
            />
            {dueCount > 0 ? (
              <span className="tabular-nums">
                {lang === 'uk' ? 'Сьогодні до повторення: ' : 'Due for review today: '}
                <strong className="font-semibold text-[#1F2924]">
                  {lang === 'uk'
                    ? formatUkCardsCount(dueCount)
                    : `${dueCount} ${dueCount === 1 ? 'card' : 'cards'}`}
                </strong>
              </span>
            ) : (
              <span className="font-medium text-[#2D7A4E]">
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
                  className="group inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-3 rounded-2xl bg-[#2D7A4E] hover:bg-[#23613D] text-white text-sm font-medium whitespace-nowrap transition-all duration-200 active:scale-[0.98] shadow-sm hover:shadow cursor-pointer"
                >
                  <span>{hasStarted ? t('btnContinueLearning') : t('btnStartLearning')}</span>
                  <ArrowRight className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
                </button>

                {dueCount > 0 && (
                  <button
                    type="button"
                    onClick={onStartSrsReview}
                    className="group inline-flex items-center justify-center gap-2 min-h-[46px] px-4 py-3 rounded-2xl border border-[#E2E8E4] bg-white hover:border-[#2D7A4E] text-[#1F2924] hover:text-[#2D7A4E] text-sm font-medium whitespace-nowrap transition-all duration-200 active:scale-[0.98] shadow-xs hover:shadow-sm cursor-pointer"
                  >
                    <RotateCw className="w-4 h-4 text-[#2D7A4E] shrink-0 transition-transform duration-300 group-hover:rotate-45" />
                    <span>{lang === 'uk' ? 'Повторити на сьогодні' : 'Review due today'}</span>
                  </button>
                )}
              </div>

              <p className="text-xs text-[#5C6B63]">
                <span>{formatDeckDifficulty(activeDeck)}</span>
                <span className="mx-2 text-[#C8D4CD]" aria-hidden="true">·</span>
                <span className="text-[#1F2924] font-medium">{activeDeckTitle}</span>
                <span className="mx-2 text-[#C8D4CD]" aria-hidden="true">·</span>
                <span className="tabular-nums">{activeDeckCardCount} {t('statCards')}</span>
              </p>
            </div>
          )}
        </div>

        {/* Right: Clean Open Live Metrics (Daily Goal, Streak, Writing) */}
        <div className="relative z-20 lg:col-span-6 grid grid-cols-2 sm:grid-cols-3 items-start gap-5 sm:gap-6 pt-6 lg:pt-0 border-t lg:border-t-0 lg:border-l border-[#E2E8E4] lg:pl-7 animate-fade-up anim-delay-75">
          {/* Daily Goal */}
          <div className="relative space-y-2.5" ref={goalPopoverRef}>
            <div className="flex items-center justify-between gap-1.5 min-h-[18px]">
              <span className="text-xs font-medium text-[#5C6B63] whitespace-nowrap">
                {t('statDailyGoal')}
              </span>
              <button
                type="button"
                onClick={() => {
                  setGoalDraft(String(effectiveStats.dailyGoal));
                  setIsEditingGoal((prev) => !prev);
                }}
                className="inline-flex items-center gap-1 text-[11px] text-[#5C6B63] hover:text-[#2D7A4E] active:scale-[0.98] whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer"
                aria-label={t('btnEditGoal')}
              >
                <Pencil className="w-3 h-3 shrink-0" />
                <span>{t('btnEditGoal')}</span>
              </button>
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl sm:text-4xl font-semibold text-[#1F2924] tabular-nums tracking-tight">
                  {effectiveStats.cardsStudiedToday}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setGoalDraft(String(effectiveStats.dailyGoal));
                    setIsEditingGoal(true);
                  }}
                  className="text-sm text-[#5C6B63] hover:text-[#2D7A4E] tabular-nums transition-colors duration-200 cursor-pointer"
                  title={t('btnEditGoal')}
                >
                  / {effectiveStats.dailyGoal}
                </button>
              </div>
              <DailyGoalRing percent={dailyGoalProgress} size={38} strokeWidth={3} />
            </div>

            <p className="text-xs text-[#5C6B63] whitespace-nowrap">
              {dailyGoalProgress >= 100
                ? lang === 'uk'
                  ? 'Ціль досягнуто'
                  : 'Goal reached'
                : lang === 'uk'
                  ? 'Сьогодні карток'
                  : 'Cards today'}
            </p>

            {isEditingGoal && (
              <div className="absolute left-0 top-full mt-3 z-50 w-60 p-4 rounded-2xl bg-white border border-[#E2E8E4] shadow-lg space-y-3 animate-fade-up-fast">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#1F2924]">
                    {t('dailyGoalPrompt')}
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsEditingGoal(false)}
                    className="p-0.5 text-[#5C6B63] hover:text-[#1F2924] active:scale-[0.98] transition-all cursor-pointer"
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
                        className={`py-1.5 rounded-lg text-xs font-medium tabular-nums active:scale-[0.98] transition-all duration-200 cursor-pointer ${
                          isSelected
                            ? 'bg-[#2D7A4E] text-white'
                            : 'bg-[#F4F7F5] text-[#1F2924] hover:bg-[#E8F3EC] hover:text-[#2D7A4E]'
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
                    className="w-full px-3 py-1.5 text-sm tabular-nums rounded-lg bg-[#F4F7F5] border border-[#E2E8E4] text-[#1F2924] focus:outline-none focus:border-[#2D7A4E]"
                    autoFocus
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center px-3 py-1.5 rounded-lg bg-[#2D7A4E] hover:bg-[#23613D] active:scale-[0.98] text-white text-xs font-medium transition-all duration-200 shrink-0 cursor-pointer"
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
            <span className="text-xs font-medium text-[#5C6B63] whitespace-nowrap flex items-center gap-1.5 min-h-[18px]">
              <BambooSprigIcon className="w-3.5 h-3.5 shrink-0" />
              <span>{t('statStreak')}</span>
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl sm:text-4xl font-semibold text-[#1F2924] tabular-nums tracking-tight">
                {effectiveStats.streakDays}
              </span>
              <span className="text-sm text-[#5C6B63]">
                {lang === 'uk' ? 'днів' : 'days'}
              </span>
            </div>
            <p className="text-xs text-[#92620A] font-medium whitespace-nowrap">
              {effectiveStats.cardsStudiedToday > 0
                ? lang === 'uk'
                  ? 'Активні сьогодні'
                  : 'Active today'
                : lang === 'uk'
                  ? 'Сьогодні без сесій'
                  : 'Not active today'}
            </p>
          </div>

          {/* Writing Practice (Прописи) */}
          <div className="col-span-2 sm:col-span-1 space-y-2.5">
            <span className="text-xs font-medium text-[#5C6B63] whitespace-nowrap flex items-center gap-1.5 min-h-[18px]">
              <CalligraphyBrushIcon className="w-3.5 h-3.5 shrink-0" />
              <span>{lang === 'uk' ? 'Прописи' : 'Writing'}</span>
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl sm:text-4xl font-semibold text-[#1F2924] tabular-nums tracking-tight">
                {practicedWritingCount}
              </span>
              <span className="text-sm text-[#5C6B63]">
                {lang === 'uk'
                  ? formatUkSignsUnit(practicedWritingCount)
                  : practicedWritingCount === 1
                    ? 'char'
                    : 'chars'}
              </span>
            </div>
            <div className="space-y-1">
              <p
                className={`text-xs font-medium whitespace-nowrap ${
                  weakWritingCount > 0 ? 'text-[#92620A]' : 'text-[#2D7A4E]'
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
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#2D7A4E] hover:text-[#23613D] active:scale-[0.98] transition-all duration-200 cursor-pointer"
                >
                  <CalligraphyBrushIcon className="w-3.5 h-3.5 shrink-0" />
                  <span>{lang === 'uk' ? 'Тренувати слабкі' : 'Practice weak'}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Interactive No-Login Preview Card for first-time visitors */}
      {!isSignedIn && (
        <LandingInteractivePreview
          lang={lang}
          onSignInWithGoogle={onSignInWithGoogle}
          authLoading={authLoading}
        />
      )}

      {/* Interactive Learning Roadmap: Unified White Container with Connected 4-Step Row */}
      <section className="relative z-10 overflow-hidden bg-white border border-[#E2E8E4] rounded-2xl shadow-sm p-6 sm:p-7 space-y-6 animate-fade-up anim-delay-150">
        {/* Whisper-quiet decorative bamboo leaf silhouette in top-right corner */}
        <BambooCornerSilhouette className="pointer-events-none select-none absolute -top-2 -right-2 w-28 h-24 opacity-[0.12]" />

        <div className="relative flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-semibold text-[#1F2924]">
            {lang === 'uk' ? 'Ваш маршрут вивчення японської' : 'Your Japanese learning roadmap'}
          </h2>
          <span className="text-xs text-[#5C6B63]">
            {lang === 'uk' ? '4 кроки · відкривайте в будь-якому порядку' : '4 steps · open in any order'}
          </span>
        </div>

        <div className="relative">
          {/* Desktop thin horizontal connecting track behind step nodes */}
          <div
            aria-hidden="true"
            className="hidden lg:block absolute top-[29px] left-[12.5%] right-[12.5%] h-px bg-[#E2E8E4] pointer-events-none"
          />

          <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {roadmapSteps.map((item) => {
              const isRecommended = !item.isCompleted && recommendedRoadmapStep === item.step;
              const isInProgress = !item.isCompleted && !isRecommended && item.progressPercent > 0;

              return (
                <button
                  key={item.step}
                  type="button"
                  onClick={item.onClick}
                  className={`group text-left rounded-2xl p-4 sm:p-5 border transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98] flex flex-col justify-between gap-4 cursor-pointer ${
                    item.isCompleted
                      ? 'bg-[#F0F7F2]/70 border-[#C5DFD0] hover:border-[#2D7A4E]/60'
                      : isRecommended
                        ? 'bg-[#FFFDF7] border-[#E8D4A4] hover:border-[#C9A654] shadow-xs'
                        : 'bg-[#F8FAF9] border-[#E2E8E4] hover:bg-white hover:border-[#2D7A4E]/45'
                  }`}
                >
                  <div className="space-y-3">
                    {/* Top Row: Step Node + Status Badge */}
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-mono font-semibold border transition-colors duration-200 ${
                          item.isCompleted
                            ? 'bg-[#2D7A4E] text-white border-[#2D7A4E]'
                            : isRecommended
                              ? 'bg-[#F5E6C4] text-[#92620A] border-[#E5CF9E]'
                              : 'bg-white text-[#5C6B63] border-[#E2E8E4] group-hover:border-[#2D7A4E] group-hover:text-[#2D7A4E]'
                        }`}
                      >
                        {item.isCompleted ? <Check className="w-3.5 h-3.5" /> : item.number}
                      </span>

                      {item.isCompleted ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#E8F3EC] text-[#2D7A4E] text-[11px] font-medium whitespace-nowrap">
                          {lang === 'uk' ? 'Завершено' : 'Completed'}
                        </span>
                      ) : isRecommended ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-lg bg-[#F5E6C4] text-[#92620A] text-[11px] font-medium whitespace-nowrap">
                          {lang === 'uk' ? 'Рекомендовано' : 'Recommended'}
                        </span>
                      ) : isInProgress ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-lg bg-[#EDF7F5] text-[#2D8A78] text-[11px] font-medium whitespace-nowrap">
                          {lang === 'uk' ? 'В процесі' : 'In progress'}
                        </span>
                      ) : null}
                    </div>

                    <div className="space-y-1.5">
                      <h3 className="text-sm font-semibold text-[#1F2924] group-hover:text-[#2D7A4E] transition-colors duration-200 leading-snug">
                        {item.title}
                      </h3>

                      <p className="text-xs text-[#5C6B63] leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2.5 pt-1">
                    <div className="w-full h-1.5 bg-[#E2E8E4] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#2D7A4E] rounded-full transition-all duration-700 ease-out"
                        style={{ width: `${item.progressPercent}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="text-[#5C6B63] tabular-nums whitespace-nowrap">
                        {item.progressText}
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium text-[#2D7A4E] group-hover:text-[#23613D] transition-colors duration-200 whitespace-nowrap shrink-0">
                        <span>{item.cta}</span>
                        <ArrowRight className="w-3 h-3 transition-transform duration-200 group-hover:translate-x-1 shrink-0" />
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom Section: Quick Mistake Review + Balanced 3-Column Decks Grid */}
      <section className="space-y-6 animate-fade-up anim-delay-225">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <div className="flex items-baseline gap-2.5">
            <h2 className="text-lg font-semibold text-[#1F2924]">
              {t('navDecks')}
            </h2>
            <span className="text-xs text-[#5C6B63] tabular-nums">
              {decks.length}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4 sm:gap-5 text-xs sm:text-sm">
            {onGoToTopics && (
              <button
                type="button"
                onClick={onGoToTopics}
                className="text-[#5C6B63] hover:text-[#2D7A4E] active:scale-[0.98] transition-all duration-200 cursor-pointer"
              >
                {t('navTopics')}
              </button>
            )}
            <button
              type="button"
              onClick={onBrowseAllCards}
              className="text-[#5C6B63] hover:text-[#1F2924] active:scale-[0.98] transition-all duration-200 cursor-pointer"
            >
              {t('btnAllCards')} ({cards.length})
            </button>
            <button
              type="button"
              onClick={onGoToDecks}
              className="text-[#5C6B63] hover:text-[#1F2924] active:scale-[0.98] transition-all duration-200 cursor-pointer"
            >
              {t('secViewAll')}
            </button>
            <button
              type="button"
              onClick={onOpenCardCreator}
              className="inline-flex items-center gap-1 font-medium text-[#2D7A4E] hover:text-[#23613D] active:scale-[0.98] transition-all duration-200 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t('btnAddCard')}</span>
            </button>
          </div>
        </div>

        {/* Dynamic Virtual Deck: Difficult Words (Складні слова) */}
        <div
          className={`rounded-2xl p-5 border shadow-sm transition-all duration-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
            difficultCount > 0
              ? 'bg-[#FDF2F0]/80 border-[#F2C9C4] hover:shadow-md'
              : 'bg-white border-[#E2E8E4]'
          }`}
        >
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2 text-xs">
              {difficultCount > 0 ? (
                <Flame className="w-3.5 h-3.5 text-[#D94B3D] shrink-0" />
              ) : (
                <CheckCircle2 className="w-3.5 h-3.5 text-[#2D7A4E] shrink-0" />
              )}
              <span
                className={`font-medium ${
                  difficultCount > 0 ? 'text-[#B5372B]' : 'text-[#2D7A4E]'
                }`}
              >
                {lang === 'uk' ? 'Робота над помилками · SRS' : 'Mistake review · SRS'}
              </span>
              <span className="text-[#C8D4CD]" aria-hidden="true">·</span>
              <span className="tabular-nums text-[#5C6B63]">
                {lang === 'uk'
                  ? formatUkCardsCount(difficultCount)
                  : `${difficultCount} ${difficultCount === 1 ? 'card' : 'cards'}`}
              </span>
            </div>

            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
              <h3 className="text-base font-semibold text-[#1F2924]">
                {lang === 'uk' ? 'Складні слова' : 'Difficult Words'}
              </h3>
              <span className="text-xs font-jp text-[#5C6B63]">
                苦手な単語
              </span>
            </div>

            <p className="text-xs text-[#5C6B63]">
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
            className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-xl text-xs font-medium transition-all duration-200 shrink-0 ${
              difficultCount > 0
                ? 'bg-[#D94B3D] hover:bg-[#BE3D30] active:scale-[0.98] text-white shadow-xs cursor-pointer'
                : 'bg-[#F4F7F5] text-[#8A9991] border border-[#E2E8E4] cursor-not-allowed'
            }`}
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>{lang === 'uk' ? 'Тренувати складні' : 'Practice difficult'}</span>
          </button>
        </div>

        {/* JLPT Difficulty Filter Chips */}
        <DifficultyFilterBar
          decks={decks}
          selected={selectedDifficulty}
          onSelect={setSelectedDifficulty}
          lang={lang}
        />

        {/* Clean 3-Column Decks Grid or Calm Coming-Soon Empty State */}
        {filteredDashboardDecks.length === 0 && selectedDifficulty !== 'all' ? (
          <DifficultyEmptyState
            difficulty={selectedDifficulty}
            onReset={() => setSelectedDifficulty('all')}
            lang={lang}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredDashboardDecks.map((deck) => {
              const deckCards = cards.filter((c) => c.deckId === deck.id);
              const deckMastered = deckCards.filter((c) => c.mastery === 3).length;
              const deckPercent =
                deckCards.length > 0 ? Math.round((deckMastered / deckCards.length) * 100) : 0;
              const displayTitle = lang === 'uk' && deck.titleUk ? deck.titleUk : deck.title;
              const isCustomLocked = !isPro && !STANDARD_DECK_IDS.has(deck.id);
              const difficulty = getDeckDifficulty(deck);

              return (
                <div
                  key={deck.id}
                  onClick={() => {
                    if (isCustomLocked) {
                      onOpenPricing();
                      return;
                    }
                    if (deckCards.length > 0) onStartStudy(deck);
                  }}
                  className={`group bg-white border rounded-2xl p-6 shadow-sm hover:shadow-md hover:-translate-y-0.5 active:scale-[0.99] transition-all duration-200 flex flex-col justify-between gap-6 cursor-pointer ${
                    isCustomLocked
                      ? 'border-[#E8D4A4]/80 hover:border-[#92620A]/45'
                      : 'border-[#E2E8E4] hover:border-[#2D7A4E]/45'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="text-xs text-[#5C6B63] flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <DifficultyBadge difficulty={difficulty} lang={lang} />
                        <span className="tabular-nums truncate">
                          {deckCards.length} {t('statCards')}
                        </span>
                      </div>
                      {isCustomLocked && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-[#F5E6C4]/80 text-[#92620A] text-[10px] font-semibold shrink-0">
                          <Lock className="w-3 h-3" />
                          <span>Pro</span>
                        </span>
                      )}
                    </div>

                    <h3 className="text-base font-semibold text-[#1F2924] group-hover:text-[#2D7A4E] transition-colors duration-200 leading-snug">
                      {displayTitle}
                    </h3>

                    <p className="text-xs text-[#5C6B63] font-jp truncate">
                      {deck.titleJp}
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    <div className="w-full h-1.5 bg-[#E2E8E4] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#2D7A4E] rounded-full transition-all duration-700 ease-out"
                        style={{ width: `${deckPercent}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#5C6B63] tabular-nums">
                        {deckPercent}% {t('mastered')}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (isCustomLocked) {
                            onOpenPricing();
                            return;
                          }
                          onBrowseDeckCards(deck.id);
                        }}
                        className="inline-flex items-center gap-1 text-[#5C6B63] hover:text-[#2D7A4E] active:scale-[0.98] font-medium transition-all duration-200 cursor-pointer"
                      >
                        {isCustomLocked && <Lock className="w-3 h-3 text-[#92620A]" />}
                        <span>{lang === 'uk' ? 'Картки' : 'Cards'}</span>
                        <ArrowRight className="w-3 h-3 transition-transform duration-200 group-hover:translate-x-1" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
      </div>
    </div>
  );
};
