import React from 'react';
import { Lock, Play } from 'lucide-react';
import { AppLanguage, Deck, Flashcard } from '../types';
import { useTranslation } from '../utils/i18n';
import { STANDARD_DECK_IDS } from '../utils/cloudProgress';
import { getDeckDifficulty } from '../utils/difficulty';
import { DifficultyBadge } from './DifficultyFilterBar';

interface DeckCardProps {
  deck: Deck;
  deckCards: Flashcard[];
  isPro: boolean;
  onOpenPricing: () => void;
  onStartStudy: (deck: Deck) => void;
  onBrowseDeckCards: (deckId: string) => void;
  lang: AppLanguage;
}

export const DeckCard: React.FC<DeckCardProps> = ({
  deck,
  deckCards,
  isPro,
  onOpenPricing,
  onStartStudy,
  onBrowseDeckCards,
  lang,
}) => {
  const { t } = useTranslation(lang);
  const masteredCount = deckCards.filter((c) => c.mastery === 3).length;
  const masteredRate =
    deckCards.length > 0 ? Math.round((masteredCount / deckCards.length) * 100) : 0;
  const displayTitle = lang === 'uk' && deck.titleUk ? deck.titleUk : deck.title;
  const isCustomLocked = !isPro && !STANDARD_DECK_IDS.has(deck.id);
  const difficulty = getDeckDifficulty(deck);

  return (
    <div
      className={`bg-white border rounded-2xl p-6 shadow-sm hover:shadow-md hover:-translate-y-0.5 flex flex-col justify-between gap-6 transition-all duration-300 ease-out min-w-0 ${
        isCustomLocked
          ? 'border-[#E8D4A4]/80 hover:border-[#92620A]/45'
          : 'border-[#E2E8E4] hover:border-[#2D7A4E]/45'
      }`}
    >
      <div className="space-y-2 min-w-0">
        <div className="text-xs text-[#5C6B63] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <DifficultyBadge difficulty={difficulty} lang={lang} />
            <span className="tabular-nums truncate">
              {deckCards.length} {t('statCards')}
            </span>
          </div>
          {isCustomLocked && (
            <button
              type="button"
              onClick={onOpenPricing}
              title={lang === 'uk' ? 'Власні колоди доступні в Pro' : 'Custom decks require Pro'}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#F5E6C4]/80 text-[#92620A] text-[11px] font-medium cursor-pointer shrink-0"
            >
              <Lock className="w-3 h-3" />
              <span>Pro</span>
            </button>
          )}
        </div>

        <h3 className="text-base font-semibold text-[#1F2924] leading-snug">
          {displayTitle}
        </h3>

        <p className="text-xs text-[#5C6B63] font-jp truncate">
          {deck.titleJp}
        </p>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <div className="w-full h-1.5 bg-[#E2E8E4] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#2D7A4E] rounded-full transition-all duration-700 ease-out"
              style={{ width: `${masteredRate}%` }}
            />
          </div>
          <div className="text-xs text-[#5C6B63] tabular-nums">
            {masteredRate}% {t('mastered')}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={() => (isCustomLocked ? onOpenPricing() : onStartStudy(deck))}
            disabled={!isCustomLocked && deckCards.length === 0}
            className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-0 px-4 py-2.5 sm:py-2 rounded-xl disabled:opacity-40 text-xs font-medium transition-all duration-200 active:scale-[0.98] shadow-2xs cursor-pointer shrink-0 ${
              isCustomLocked
                ? 'bg-[#F5E6C4]/80 hover:bg-[#F5E6C4] text-[#92620A] border border-[#E8D4A4]'
                : 'bg-[#2D7A4E] hover:bg-[#23613D] text-white'
            }`}
          >
            {isCustomLocked ? (
              <Lock className="w-3 h-3" />
            ) : (
              <Play className="w-3 h-3 fill-current" />
            )}
            <span>{t('btnStudyDeck')}</span>
          </button>
          <button
            type="button"
            onClick={() => (isCustomLocked ? onOpenPricing() : onBrowseDeckCards(deck.id))}
            className="min-h-[44px] sm:min-h-0 px-2 inline-flex items-center text-xs font-medium text-[#5C6B63] hover:text-[#2D7A4E] transition-colors duration-200 cursor-pointer text-right"
          >
            {t('deckBrowseCards')}
          </button>
        </div>
      </div>
    </div>
  );
};
