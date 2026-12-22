import React from 'react';
import { Clock } from 'lucide-react';
import { AppLanguage, Deck, DeckDifficulty } from '../types';
import {
  DECK_DIFFICULTIES,
  getDeckDifficulty,
  getDifficultyBadgeClasses,
  getDifficultyLabel,
} from '../utils/difficulty';

export type DifficultyFilterValue = 'all' | DeckDifficulty;

interface DifficultyBadgeProps {
  difficulty: DeckDifficulty;
  lang: AppLanguage;
  labelOverride?: string;
}

export const DifficultyBadge: React.FC<DifficultyBadgeProps> = ({
  difficulty,
  lang,
  labelOverride,
}) => {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full border text-[11px] font-semibold whitespace-nowrap shrink-0 ${getDifficultyBadgeClasses(difficulty)}`}
    >
      {labelOverride ?? getDifficultyLabel(difficulty, lang)}
    </span>
  );
};

interface DifficultyFilterBarProps {
  decks: Deck[];
  selected: DifficultyFilterValue;
  onSelect: (value: DifficultyFilterValue) => void;
  lang: AppLanguage;
}

export const DifficultyFilterBar: React.FC<DifficultyFilterBarProps> = ({
  decks,
  selected,
  onSelect,
  lang,
}) => {
  const isUk = lang === 'uk';

  const countByDifficulty = React.useMemo(() => {
    const map = new Map<DeckDifficulty, number>();
    for (const diff of DECK_DIFFICULTIES) {
      map.set(diff, 0);
    }
    for (const deck of decks) {
      const diff = getDeckDifficulty(deck);
      map.set(diff, (map.get(diff) ?? 0) + 1);
    }
    return map;
  }, [decks]);

  return (
    <div
      role="tablist"
      aria-label={isUk ? 'Фільтр за рівнем JLPT' : 'Filter by JLPT level'}
      className="w-full max-w-full overflow-x-auto no-scrollbar pb-1"
    >
      <div className="inline-flex items-center gap-1.5 min-w-max">
        <button
          type="button"
          role="tab"
          aria-selected={selected === 'all'}
          onClick={() => onSelect('all')}
          className={`min-h-[38px] sm:min-h-0 px-3 py-1.5 rounded-full text-xs font-medium border transition-all duration-150 whitespace-nowrap cursor-pointer ${
            selected === 'all'
              ? 'bg-[#2D7A4E] text-white border-[#2D7A4E] shadow-2xs'
              : 'bg-white text-[#5C6B63] border-[#E2E8E4] hover:border-[#2D7A4E]/45 hover:text-[#1F2924]'
          }`}
        >
          {isUk ? 'Усі' : 'All'}{' '}
          <span className={selected === 'all' ? 'opacity-80' : 'text-[#8A9991]'}>
            ({decks.length})
          </span>
        </button>

        {DECK_DIFFICULTIES.map((diff) => {
          const count = countByDifficulty.get(diff) ?? 0;
          const isSelected = selected === diff;
          const isComingSoon = count === 0;

          return (
            <button
              key={diff}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => onSelect(diff)}
              className={`min-h-[38px] sm:min-h-0 px-3 py-1.5 rounded-full text-xs font-medium border transition-all duration-150 whitespace-nowrap inline-flex items-center gap-1.5 cursor-pointer ${
                isSelected
                  ? 'bg-[#2D7A4E] text-white border-[#2D7A4E] shadow-2xs'
                  : isComingSoon
                    ? 'bg-[#F8FAF9] text-[#8A9991] border-[#E2E8E4]/80 hover:border-[#C8D4CD] hover:text-[#5C6B63]'
                    : 'bg-white text-[#1F2924] border-[#E2E8E4] hover:border-[#2D7A4E]/45 hover:text-[#2D7A4E]'
              }`}
            >
              <span>{getDifficultyLabel(diff, lang)}</span>
              {isComingSoon ? (
                <span
                  className={`text-[10px] font-medium px-1.5 py-0.2 rounded-full ${
                    isSelected
                      ? 'bg-white/20 text-white'
                      : 'bg-[#EEF2EF] text-[#7D8C84]'
                  }`}
                >
                  {isUk ? 'Скоро' : 'Soon'}
                </span>
              ) : (
                <span
                  className={`text-[11px] tabular-nums ${
                    isSelected ? 'opacity-85' : 'text-[#8A9991]'
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

interface DifficultyEmptyStateProps {
  difficulty: DeckDifficulty;
  onReset: () => void;
  lang: AppLanguage;
}

export const DifficultyEmptyState: React.FC<DifficultyEmptyStateProps> = ({
  difficulty,
  onReset,
  lang,
}) => {
  const isUk = lang === 'uk';
  const label = getDifficultyLabel(difficulty, lang);

  return (
    <div className="bg-white border border-[#E2E8E4] rounded-2xl p-8 sm:p-10 text-center space-y-4 shadow-2xs animate-fade-up-fast">
      <div className="w-11 h-11 rounded-2xl bg-[#F4F7F5] border border-[#E2E8E4] text-[#5C6B63] flex items-center justify-center mx-auto">
        <Clock className="w-5 h-5 text-[#2D7A4E]" />
      </div>
      <div className="space-y-1.5 max-w-md mx-auto">
        <div className="inline-flex items-center justify-center">
          <DifficultyBadge difficulty={difficulty} lang={lang} />
        </div>
        <h3 className="text-base sm:text-lg font-semibold text-[#1F2924]">
          {isUk
            ? `Колоди для рівня ${label} скоро з’являться`
            : `JLPT ${label} decks are coming soon`}
        </h3>
        <p className="text-xs sm:text-sm text-[#5C6B63] leading-relaxed">
          {isUk
            ? `Ми готуємо структуровані колоди та словникові набори для рівня ${label}. Поки що ви можете вивчати доступні колоди або створити власну.`
            : `We are preparing curated decks and vocabulary collections for JLPT ${label}. In the meantime, explore available levels or create a custom deck.`}
        </p>
      </div>
      <button
        type="button"
        onClick={onReset}
        className="min-h-[44px] sm:min-h-0 px-4 py-2 rounded-xl bg-[#2D7A4E] hover:bg-[#23613D] text-white text-xs font-medium active:scale-[0.98] transition-all cursor-pointer"
      >
        {isUk ? 'Показати всі колоди' : 'Show all decks'}
      </button>
    </div>
  );
};
