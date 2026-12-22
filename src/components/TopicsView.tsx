import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Layers, Lock, Play } from 'lucide-react';
import { AppLanguage, Deck, Flashcard, Topic } from '../types';
import { TOPICS, getDecksForTopic } from '../data/topics';
import { useTranslation } from '../utils/i18n';
import { STANDARD_DECK_IDS } from '../utils/cloudProgress';
import { getDeckDifficulty } from '../utils/difficulty';
import { formatUkCardsCount } from '../utils/srs';
import { DifficultyBadge } from './DifficultyFilterBar';

interface TopicsViewProps {
  decks: Deck[];
  cards: Flashcard[];
  isPro: boolean;
  onOpenPricing: () => void;
  onStartStudy: (deck: Deck) => void;
  onBrowseDeckCards: (deckId: string) => void;
  onGoToDecks: () => void;
  lang: AppLanguage;
}

function formatUkDecksCount(count: number): string {
  const mod100 = count % 100;
  const mod10 = count % 10;
  if (mod100 >= 11 && mod100 <= 14) return `${count} колод`;
  if (mod10 === 1) return `${count} колода`;
  if (mod10 >= 2 && mod10 <= 4) return `${count} колоди`;
  return `${count} колод`;
}

export const TopicsView: React.FC<TopicsViewProps> = ({
  decks,
  cards,
  isPro,
  onOpenPricing,
  onStartStudy,
  onBrowseDeckCards,
  onGoToDecks,
  lang,
}) => {
  const { t } = useTranslation(lang);
  const isUk = lang === 'uk';
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);

  const enrichedTopics = useMemo(() => {
    return TOPICS.map((topic) => {
      const topicDecks = getDecksForTopic(topic, decks);
      const deckIdSet = new Set(topicDecks.map((d) => d.id));
      const topicCards = cards.filter((c) => deckIdSet.has(c.deckId));
      const masteredCount = topicCards.filter((c) => c.mastery === 3).length;
      const progressPercent =
        topicCards.length > 0
          ? Math.round((masteredCount / topicCards.length) * 100)
          : 0;

      return {
        topic,
        decks: topicDecks,
        totalCards: topicCards.length,
        masteredCount,
        progressPercent,
      };
    });
  }, [decks, cards]);

  const activeTopicEntry = useMemo(
    () => enrichedTopics.find((entry) => entry.topic.id === selectedTopicId) ?? null,
    [enrichedTopics, selectedTopicId]
  );

  // Detail View for a Selected Topic
  if (activeTopicEntry) {
    const { topic, decks: topicDecks, totalCards, masteredCount, progressPercent } =
      activeTopicEntry;
    const topicTitle = isUk ? topic.titleUk : topic.titleEn;
    const topicDesc = isUk ? topic.descriptionUk : topic.descriptionEn;
    const diffRange = isUk ? topic.difficultyRangeUk : topic.difficultyRangeEn;

    return (
      <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8 animate-fade-up">
        {/* Back Button */}
        <div>
          <button
            type="button"
            onClick={() => setSelectedTopicId(null)}
            className="inline-flex items-center gap-1.5 min-h-[40px] sm:min-h-0 text-xs font-medium text-[#5C6B63] hover:text-[#1F2924] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{isUk ? 'Назад до тем' : 'Back to topics'}</span>
          </button>
        </div>

        {/* Topic Summary Header Card */}
        <div className="bg-white border border-[#E2E8E4] rounded-2xl p-5 sm:p-7 shadow-sm space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-2 min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#5C6B63]">
                <DifficultyBadge
                  difficulty={topic.primaryDifficulty}
                  lang={lang}
                  labelOverride={diffRange}
                />
                <span className="text-[#C8D4CD]" aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {isUk
                    ? formatUkDecksCount(topicDecks.length)
                    : `${topicDecks.length} ${topicDecks.length === 1 ? 'deck' : 'decks'}`}
                </span>
                <span className="text-[#C8D4CD]" aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {isUk
                    ? formatUkCardsCount(totalCards)
                    : `${totalCards} ${totalCards === 1 ? 'card' : 'cards'}`}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#1F2924]">
                {topicTitle}
              </h1>
              <p className="text-sm text-[#5C6B63] max-w-2xl leading-relaxed">
                {topicDesc}
              </p>
            </div>

            {progressPercent === 100 && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8F3EC] text-[#2D7A4E] border border-[#C5DFD0] text-xs font-semibold shrink-0 self-start">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{isUk ? 'Тему завершено' : 'Topic completed'}</span>
              </span>
            )}
          </div>

          {/* Combined Progress Bar */}
          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between text-xs text-[#5C6B63]">
              <span>{isUk ? 'Загальний прогрес теми' : 'Combined topic progress'}</span>
              <span className="font-semibold text-[#1F2924] tabular-nums">
                {progressPercent}% ({masteredCount} / {totalCards})
              </span>
            </div>
            <div className="w-full h-2 bg-[#E2E8E4] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#2D7A4E] rounded-full transition-all duration-700 ease-out"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Ordered Decks in Recommended Study Order */}
        <div className="space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-[#1F2924]">
              {isUk ? 'Рекомендований порядок колод' : 'Recommended study order'}
            </h2>
            <span className="text-xs text-[#5C6B63] tabular-nums">
              {isUk
                ? formatUkDecksCount(topicDecks.length)
                : `${topicDecks.length} ${topicDecks.length === 1 ? 'deck' : 'decks'}`}
            </span>
          </div>

          <div className="space-y-3.5">
            {topicDecks.map((deck, index) => {
              const deckCards = cards.filter((c) => c.deckId === deck.id);
              const deckMastered = deckCards.filter((c) => c.mastery === 3).length;
              const deckPercent =
                deckCards.length > 0
                  ? Math.round((deckMastered / deckCards.length) * 100)
                  : 0;
              const isDone = deckCards.length > 0 && deckPercent === 100;
              const displayTitle = isUk && deck.titleUk ? deck.titleUk : deck.title;
              const displayDesc =
                isUk && deck.descriptionUk ? deck.descriptionUk : deck.description;
              const isCustomLocked = !isPro && !STANDARD_DECK_IDS.has(deck.id);
              const difficulty = getDeckDifficulty(deck);

              return (
                <div
                  key={deck.id}
                  className={`bg-white border rounded-2xl p-4 sm:p-6 shadow-sm transition-all duration-200 flex flex-col md:flex-row md:items-center justify-between gap-5 ${
                    isCustomLocked
                      ? 'border-[#E8D4A4]/80 hover:border-[#92620A]/45'
                      : isDone
                        ? 'border-[#C5DFD0] bg-[#FAFDFB]'
                        : 'border-[#E2E8E4] hover:border-[#2D7A4E]/45 hover:shadow-md'
                  }`}
                >
                  <div className="flex items-start gap-3.5 sm:gap-4 min-w-0 flex-1">
                    {/* Recommended Order Step Badge */}
                    <div
                      className={`w-8 h-8 rounded-full border flex items-center justify-center text-xs font-mono font-semibold shrink-0 mt-0.5 ${
                        isDone
                          ? 'bg-[#2D7A4E] text-white border-[#2D7A4E]'
                          : 'bg-[#F4F7F5] text-[#5C6B63] border-[#E2E8E4]'
                      }`}
                    >
                      {isDone ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : (
                        String(index + 1).padStart(2, '0')
                      )}
                    </div>

                    <div className="space-y-1.5 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#5C6B63]">
                        <DifficultyBadge difficulty={difficulty} lang={lang} />
                        <span className="tabular-nums">
                          {deckCards.length} {t('statCards')}
                        </span>
                        {isCustomLocked && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F5E6C4]/80 text-[#92620A] border border-[#E8D4A4] text-[10px] font-semibold">
                            <Lock className="w-3 h-3" />
                            <span>Pro</span>
                          </span>
                        )}
                      </div>

                      <h3 className="text-base font-semibold text-[#1F2924] leading-snug">
                        {displayTitle}
                      </h3>
                      <p className="text-xs text-[#5C6B63] font-jp truncate">
                        {deck.titleJp}
                      </p>
                      <p className="text-xs text-[#5C6B63] leading-relaxed line-clamp-2">
                        {displayDesc}
                      </p>

                      {/* Deck Individual Progress */}
                      <div className="pt-1.5 max-w-sm space-y-1">
                        <div className="w-full h-1.5 bg-[#E2E8E4] rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#2D7A4E] rounded-full transition-all duration-700 ease-out"
                            style={{ width: `${deckPercent}%` }}
                          />
                        </div>
                        <div className="text-[11px] text-[#5C6B63] tabular-nums">
                          {deckPercent}% {t('mastered')}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Deck Action Buttons */}
                  <div className="flex items-center gap-3 md:flex-col md:items-end shrink-0 pt-1 md:pt-0">
                    <button
                      type="button"
                      onClick={() => (isCustomLocked ? onOpenPricing() : onStartStudy(deck))}
                      disabled={!isCustomLocked && deckCards.length === 0}
                      className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-0 px-4 py-2.5 sm:py-2 rounded-xl disabled:opacity-40 text-xs font-medium transition-all duration-200 active:scale-[0.98] shadow-2xs cursor-pointer flex-1 md:flex-none ${
                        isCustomLocked
                          ? 'bg-[#F5E6C4]/80 hover:bg-[#F5E6C4] text-[#92620A] border border-[#E8D4A4]'
                          : 'bg-[#2D7A4E] hover:bg-[#23613D] text-white'
                      }`}
                    >
                      {isCustomLocked ? (
                        <Lock className="w-3.5 h-3.5" />
                      ) : (
                        <Play className="w-3.5 h-3.5 fill-current" />
                      )}
                      <span>{t('btnStudyDeck')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        isCustomLocked ? onOpenPricing() : onBrowseDeckCards(deck.id)
                      }
                      className="min-h-[44px] sm:min-h-0 px-2 inline-flex items-center text-xs font-medium text-[#5C6B63] hover:text-[#2D7A4E] transition-colors cursor-pointer"
                    >
                      {t('deckBrowseCards')}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // Topics Overview Grid
  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E2E8E4]">
        <div className="space-y-1.5 min-w-0">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#1F2924]">
            {t('topicsTitle')}
          </h1>
          <p className="text-sm text-[#5C6B63] max-w-2xl leading-relaxed">
            {t('topicsDesc')}
          </p>
        </div>

        <button
          type="button"
          onClick={onGoToDecks}
          className="min-h-[44px] sm:min-h-0 px-4 py-2 rounded-xl border border-[#E2E8E4] bg-white hover:border-[#2D7A4E]/50 text-xs font-medium text-[#1F2924] hover:text-[#2D7A4E] inline-flex items-center justify-center gap-1.5 transition-all duration-200 active:scale-[0.98] shadow-2xs shrink-0 self-start sm:self-auto cursor-pointer"
        >
          <Layers className="w-3.5 h-3.5 text-[#2D7A4E]" />
          <span>{t('topicsViewAllDecks')}</span>
        </button>
      </div>

      {/* Cohesive Topic Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {enrichedTopics.map(({ topic, decks: topicDecks, totalCards, progressPercent }) => {
          const title = isUk ? topic.titleUk : topic.titleEn;
          const desc = isUk ? topic.descriptionUk : topic.descriptionEn;
          const diffRange = isUk ? topic.difficultyRangeUk : topic.difficultyRangeEn;
          const isCompleted = totalCards > 0 && progressPercent === 100;

          return (
            <button
              key={topic.id}
              type="button"
              onClick={() => setSelectedTopicId(topic.id)}
              className={`group text-left bg-white border rounded-2xl p-5 sm:p-6 shadow-sm hover:shadow-md hover:-translate-y-0.5 active:scale-[0.99] transition-all duration-200 flex flex-col justify-between gap-5 cursor-pointer w-full min-w-0 ${
                isCompleted
                  ? 'border-[#C5DFD0] bg-[#FAFDFB]'
                  : 'border-[#E2E8E4] hover:border-[#2D7A4E]/45'
              }`}
            >
              <div className="space-y-2.5 min-w-0 w-full">
                {/* Top Meta: Difficulty Range Badge + Deck Count */}
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2 text-xs text-[#5C6B63]">
                    <DifficultyBadge
                      difficulty={topic.primaryDifficulty}
                      lang={lang}
                      labelOverride={diffRange}
                    />
                    <span className="tabular-nums">
                      {isUk
                        ? formatUkDecksCount(topicDecks.length)
                        : `${topicDecks.length} ${topicDecks.length === 1 ? 'deck' : 'decks'}`}
                    </span>
                    <span className="text-[#C8D4CD]" aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {totalCards} {t('statCards')}
                    </span>
                  </div>

                  {isCompleted && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2D7A4E]">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>100%</span>
                    </span>
                  )}
                </div>

                {/* Title & Short 1-Line Description */}
                <h2 className="text-lg font-semibold text-[#1F2924] group-hover:text-[#2D7A4E] transition-colors leading-snug">
                  {title}
                </h2>
                <p className="text-xs sm:text-sm text-[#5C6B63] leading-relaxed line-clamp-2 sm:line-clamp-1">
                  {desc}
                </p>
              </div>

              {/* Combined Progress Bar & CTA */}
              <div className="space-y-2.5 w-full">
                <div className="w-full h-1.5 bg-[#E2E8E4] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#2D7A4E] rounded-full transition-all duration-700 ease-out"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>

                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-[#5C6B63] tabular-nums">
                    {progressPercent}% {t('mastered')}
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium text-[#2D7A4E] group-hover:text-[#23613D] transition-colors">
                    <span>{isUk ? 'Відкрити тему' : 'Open topic'}</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
