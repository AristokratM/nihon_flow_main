import React, { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Flame, Layers, Lock, Play, Plus } from 'lucide-react';
import { AppLanguage, Deck, Flashcard, JLPTLevel } from '../types';
import { useTranslation } from '../utils/i18n';
import { generateEntityId, STANDARD_DECK_IDS } from '../utils/cloudProgress';
import { formatUkCardsCount, getDifficultCardIds } from '../utils/srs';
import { getDeckDifficulty, jlptLevelToDifficulty } from '../utils/difficulty';
import {
  DifficultyBadge,
  DifficultyEmptyState,
  DifficultyFilterBar,
  type DifficultyFilterValue,
} from './DifficultyFilterBar';

interface DecksViewProps {
  decks: Deck[];
  cards: Flashcard[];
  isPro: boolean;
  onOpenPricing: () => void;
  onStartStudy: (deck: Deck) => void;
  onStartDifficultStudy: () => void;
  onBrowseDeckCards: (deckId: string) => void;
  onBrowseAllCards: () => void;
  onGoToTopics?: () => void;
  onBackToStudy: () => void;
  onCreateDeck: (newDeck: Deck) => void;
  onOpenCardCreator: () => void;
  lang: AppLanguage;
}

export const DecksView: React.FC<DecksViewProps> = ({
  decks,
  cards,
  isPro,
  onOpenPricing,
  onStartStudy,
  onStartDifficultStudy,
  onBrowseDeckCards,
  onBrowseAllCards,
  onGoToTopics,
  onBackToStudy,
  onCreateDeck,
  onOpenCardCreator,
  lang,
}) => {
  const { t } = useTranslation(lang);
  const difficultCardIds = useMemo(() => getDifficultCardIds(cards), [cards]);
  const difficultCount = difficultCardIds.length;
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyFilterValue>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newTitleJp, setNewTitleJp] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newLevel, setNewLevel] = useState<JLPTLevel>('N5');

  const filteredDecks = useMemo(() => {
    if (selectedDifficulty === 'all') return decks;
    return decks.filter((deck) => getDeckDifficulty(deck) === selectedDifficulty);
  }, [decks, selectedDifficulty]);

  const handleCreateDeckSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const deck: Deck = {
      id: generateEntityId(),
      title: newTitle.trim(),
      titleUk: newTitle.trim(),
      titleJp: newTitleJp.trim() || newTitle.trim(),
      description: newDescription.trim() || 'Custom study deck created by user.',
      descriptionUk: newDescription.trim() || 'Користувацька колода, створена вручну.',
      level: newLevel,
      difficulty: jlptLevelToDifficulty(newLevel),
      iconName: 'BookOpen',
      colorScheme: 'indigo',
    };

    onCreateDeck(deck);
    setShowCreateModal(false);
    setNewTitle('');
    setNewTitleJp('');
    setNewDescription('');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-10 animate-fade-up">
      {/* Top Header */}
      <div className="space-y-4 pb-6 border-b border-[#E2E8E4]">
        <button
          type="button"
          onClick={onBackToStudy}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5C6B63] hover:text-[#1F2924] transition-colors duration-200 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{t('btnBackToStudy')}</span>
        </button>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#1F2924]">
              {t('decksTitle')}
            </h1>
            <p className="text-sm text-[#5C6B63]">
              {t('decksDesc')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {onGoToTopics && (
              <button
                type="button"
                onClick={onGoToTopics}
                className="px-3.5 py-2 border border-[#E2E8E4] bg-white hover:border-[#2D7A4E]/50 text-[#2D7A4E] rounded-xl text-xs font-medium transition-all duration-200 active:scale-[0.98] inline-flex items-center gap-1.5 shadow-2xs cursor-pointer"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>{t('navTopics')}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onBrowseAllCards}
              className="px-3.5 py-2 text-xs font-medium text-[#5C6B63] hover:text-[#1F2924] hover:bg-white rounded-xl transition-all duration-200 active:scale-[0.98] cursor-pointer"
            >
              {t('btnAllCards')} ({cards.length})
            </button>
            <button
              type="button"
              onClick={() => {
                if (!isPro) {
                  onOpenPricing();
                  return;
                }
                setShowCreateModal(true);
              }}
              className="px-3.5 py-2 border border-[#E2E8E4] bg-white hover:border-[#2D7A4E]/50 text-[#1F2924] rounded-xl text-xs font-medium transition-all duration-200 active:scale-[0.98] inline-flex items-center gap-1.5 shadow-2xs cursor-pointer"
            >
              {isPro ? <Plus className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5 text-[#92620A]" />}
              <span>{t('btnNewDeck')}</span>
            </button>
            <button
              type="button"
              onClick={onOpenCardCreator}
              className="px-4 py-2 bg-[#2D7A4E] hover:bg-[#23613D] text-white rounded-xl text-xs font-medium transition-all duration-200 active:scale-[0.98] inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t('btnAddCard')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Dynamic Virtual Deck: Difficult Words (Складні слова) */}
      <div
        className={`rounded-2xl p-5 sm:p-6 border shadow-sm transition-all duration-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
          difficultCount > 0
            ? 'bg-[#FDF2F0]/80 border-[#F2C9C4]'
            : 'bg-white border-[#E2E8E4]'
        }`}
      >
        <div className="space-y-1.5 min-w-0">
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
            <h2 className="text-base sm:text-lg font-semibold text-[#1F2924]">
              {lang === 'uk' ? 'Складні слова' : 'Difficult Words'}
            </h2>
            <span className="text-xs font-jp text-[#5C6B63]">
              苦手な単語
            </span>
          </div>

          <p className="text-xs sm:text-sm text-[#5C6B63]">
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
          className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all duration-200 shrink-0 ${
            difficultCount > 0
              ? 'bg-[#D94B3D] hover:bg-[#BE3D30] text-white shadow-xs active:scale-[0.98] cursor-pointer'
              : 'bg-[#F4F7F5] text-[#8A9991] border border-[#E2E8E4] cursor-not-allowed'
          }`}
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>{lang === 'uk' ? 'Тренувати складні' : 'Practice difficult'}</span>
        </button>
      </div>

      {/* Difficulty Filter Chips (All, Level 0, N5, N4, N3, N2, N1) */}
      <div className="space-y-5">
        <DifficultyFilterBar
          decks={decks}
          selected={selectedDifficulty}
          onSelect={setSelectedDifficulty}
          lang={lang}
        />

        {filteredDecks.length === 0 && selectedDifficulty !== 'all' ? (
          <DifficultyEmptyState
            difficulty={selectedDifficulty}
            onReset={() => setSelectedDifficulty('all')}
            lang={lang}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDecks.map((deck) => {
              const deckCards = cards.filter((c) => c.deckId === deck.id);
              const masteredCount = deckCards.filter((c) => c.mastery === 3).length;
              const masteredRate =
                deckCards.length > 0 ? Math.round((masteredCount / deckCards.length) * 100) : 0;
              const displayTitle = lang === 'uk' && deck.titleUk ? deck.titleUk : deck.title;
              const isCustomLocked = !isPro && !STANDARD_DECK_IDS.has(deck.id);
              const difficulty = getDeckDifficulty(deck);

              return (
                <div
                  key={deck.id}
                  className={`bg-white border rounded-2xl p-6 shadow-sm hover:shadow-md hover:-translate-y-0.5 flex flex-col justify-between gap-6 transition-all duration-300 ease-out ${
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
                        className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-0 px-4 py-2.5 sm:py-2 rounded-xl disabled:opacity-40 text-xs font-medium transition-all duration-200 active:scale-[0.98] shadow-2xs cursor-pointer ${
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
                        className="min-h-[44px] sm:min-h-0 px-2 inline-flex items-center text-xs font-medium text-[#5C6B63] hover:text-[#2D7A4E] transition-colors duration-200 cursor-pointer"
                      >
                        {t('deckBrowseCards')}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* New Deck Modal */}
      {showCreateModal && (
        <div
          className="fixed inset-0 z-50 bg-[#1F2924]/35 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in"
          onClick={() => setShowCreateModal(false)}
        >
          <div
            className="bg-white border border-[#E2E8E4] rounded-2xl w-full max-w-md p-6 shadow-xl animate-in zoom-in-95"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-semibold text-[#1F2924] mb-1">
              {t('newDeckModalTitle')}
            </h3>
            <p className="text-xs text-[#5C6B63] mb-5">
              {t('newDeckModalDesc')}
            </p>

            <form onSubmit={handleCreateDeckSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#1F2924] mb-1.5">
                  {t('deckTitleField')}
                </label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Їжа та напої..."
                  required
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E2E8E4] bg-[#F4F7F5] text-sm text-[#1F2924] placeholder:text-[#8A9991] focus:outline-none focus:ring-2 focus:ring-[#2D7A4E]/25 focus:border-[#2D7A4E]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1F2924] mb-1.5">
                  {t('deckJpTitleField')}
                </label>
                <input
                  type="text"
                  value={newTitleJp}
                  onChange={(e) => setNewTitleJp(e.target.value)}
                  placeholder="e.g. 外食単語"
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E2E8E4] bg-[#F4F7F5] text-sm font-jp text-[#1F2924] placeholder:text-[#8A9991] focus:outline-none focus:ring-2 focus:ring-[#2D7A4E]/25 focus:border-[#2D7A4E]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1F2924] mb-1.5">
                  {t('deckLevelField')}
                </label>
                <select
                  value={newLevel}
                  onChange={(e) => setNewLevel(e.target.value as JLPTLevel)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E2E8E4] bg-[#F4F7F5] text-sm text-[#1F2924] focus:outline-none focus:ring-2 focus:ring-[#2D7A4E]/25 focus:border-[#2D7A4E]"
                >
                  <option value="Zero">Level 0</option>
                  <option value="N5">JLPT N5</option>
                  <option value="N4">JLPT N4</option>
                  <option value="N3">JLPT N3</option>
                  <option value="N2">JLPT N2</option>
                  <option value="N1">JLPT N1</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1F2924] mb-1.5">
                  {t('deckDescField')}
                </label>
                <textarea
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Короткий опис..."
                  rows={2}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E2E8E4] bg-[#F4F7F5] text-sm text-[#1F2924] placeholder:text-[#8A9991] focus:outline-none focus:ring-2 focus:ring-[#2D7A4E]/25 focus:border-[#2D7A4E]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 text-xs font-medium text-[#5C6B63] hover:bg-[#F4F7F5] rounded-xl transition-colors duration-200 cursor-pointer"
                >
                  {t('btnCancel')}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#2D7A4E] hover:bg-[#23613D] text-white text-xs font-medium rounded-xl transition-all duration-200 cursor-pointer"
                >
                  {t('btnCreateDeck')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
