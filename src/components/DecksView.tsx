import React, { useState } from 'react';
import { ArrowLeft, Play, Plus } from 'lucide-react';
import { AppLanguage, Deck, Flashcard, JLPTLevel } from '../types';
import { useTranslation } from '../utils/i18n';
import { generateEntityId } from '../utils/cloudProgress';

interface DecksViewProps {
  decks: Deck[];
  cards: Flashcard[];
  onStartStudy: (deck: Deck) => void;
  onBrowseDeckCards: (deckId: string) => void;
  onBrowseAllCards: () => void;
  onBackToStudy: () => void;
  onCreateDeck: (newDeck: Deck) => void;
  onOpenCardCreator: () => void;
  lang: AppLanguage;
}

export const DecksView: React.FC<DecksViewProps> = ({
  decks,
  cards,
  onStartStudy,
  onBrowseDeckCards,
  onBrowseAllCards,
  onBackToStudy,
  onCreateDeck,
  onOpenCardCreator,
  lang,
}) => {
  const { t } = useTranslation(lang);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newTitleJp, setNewTitleJp] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newLevel, setNewLevel] = useState<JLPTLevel>('N5');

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
      iconName: 'BookOpen',
      colorScheme: 'indigo',
    };

    onCreateDeck(deck);
    setShowCreateModal(false);
    setNewTitle('');
    setNewTitleJp('');
    setNewDescription('');
  };

  const formatLevel = (level: Deck['level']) => {
    if (level === 'Zero') return lang === 'uk' ? 'Рівень 0' : 'Level 0';
    return level;
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-10 animate-in fade-in duration-200">
      {/* Top Header */}
      <div className="space-y-4 pb-6 border-b border-stone-200/70 dark:border-stone-800/80">
        <button
          type="button"
          onClick={onBackToStudy}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{t('btnBackToStudy')}</span>
        </button>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-stone-900 dark:text-stone-100">
              {t('decksTitle')}
            </h1>
            <p className="text-sm text-stone-500 dark:text-stone-400">
              {t('decksDesc')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onBrowseAllCards}
              className="px-3.5 py-2 text-xs font-medium text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-900 rounded-lg transition-colors cursor-pointer"
            >
              {t('btnAllCards')} ({cards.length})
            </button>
            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="px-3.5 py-2 border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 hover:bg-stone-50 dark:hover:bg-stone-800 text-stone-800 dark:text-stone-200 rounded-lg text-xs font-medium transition-colors inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t('btnNewDeck')}</span>
            </button>
            <button
              type="button"
              onClick={onOpenCardCreator}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-medium transition-colors inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t('btnAddCard')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Decks Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {decks.map((deck) => {
          const deckCards = cards.filter((c) => c.deckId === deck.id);
          const masteredCount = deckCards.filter((c) => c.mastery === 3).length;
          const masteredRate =
            deckCards.length > 0 ? Math.round((masteredCount / deckCards.length) * 100) : 0;
          const displayTitle = lang === 'uk' && deck.titleUk ? deck.titleUk : deck.title;

          return (
            <div
              key={deck.id}
              className="bg-white dark:bg-stone-900/60 border border-stone-200/70 dark:border-stone-800/80 rounded-2xl p-6 flex flex-col justify-between gap-6 transition-colors hover:border-stone-300 dark:hover:border-stone-700"
            >
              <div className="space-y-2">
                <div className="text-xs text-stone-400 dark:text-stone-500 flex items-center gap-1.5">
                  <span>{formatLevel(deck.level)}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {deckCards.length} {t('statCards')}
                  </span>
                </div>

                <h3 className="text-base font-semibold text-stone-900 dark:text-stone-100 leading-snug">
                  {displayTitle}
                </h3>

                <p className="text-xs text-stone-400 dark:text-stone-500 font-jp truncate">
                  {deck.titleJp}
                </p>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="w-full h-1 bg-stone-100 dark:bg-stone-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-rose-600/80 dark:bg-rose-500 rounded-full transition-all duration-300"
                      style={{ width: `${masteredRate}%` }}
                    />
                  </div>
                  <div className="text-xs text-stone-500 dark:text-stone-400 tabular-nums">
                    {masteredRate}% {t('mastered')}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => onStartStudy(deck)}
                    disabled={deckCards.length === 0}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 disabled:opacity-40 text-white text-xs font-medium transition-colors cursor-pointer"
                  >
                    <Play className="w-3 h-3 fill-current" />
                    <span>{t('btnStudyDeck')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onBrowseDeckCards(deck.id)}
                    className="text-xs font-medium text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 transition-colors cursor-pointer"
                  >
                    {t('deckBrowseCards')}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* New Deck Modal */}
      {showCreateModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in"
          onClick={() => setShowCreateModal(false)}
        >
          <div
            className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl w-full max-w-md p-6 shadow-xl animate-in zoom-in-95"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-semibold text-stone-900 dark:text-stone-100 mb-1">
              {t('newDeckModalTitle')}
            </h3>
            <p className="text-xs text-stone-500 mb-5">
              {t('newDeckModalDesc')}
            </p>

            <form onSubmit={handleCreateDeckSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1.5">
                  {t('deckTitleField')}
                </label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Їжа та напої..."
                  required
                  className="w-full px-3.5 py-2 rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1.5">
                  {t('deckJpTitleField')}
                </label>
                <input
                  type="text"
                  value={newTitleJp}
                  onChange={(e) => setNewTitleJp(e.target.value)}
                  placeholder="e.g. 外食単語"
                  className="w-full px-3.5 py-2 rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 text-sm font-jp text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1.5">
                  {t('deckLevelField')}
                </label>
                <select
                  value={newLevel}
                  onChange={(e) => setNewLevel(e.target.value as JLPTLevel)}
                  className="w-full px-3.5 py-2 rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500"
                >
                  <option value="Zero">Zero Level</option>
                  <option value="N5">JLPT N5</option>
                  <option value="N4">JLPT N4</option>
                  <option value="N3">JLPT N3</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1.5">
                  {t('deckDescField')}
                </label>
                <textarea
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Короткий опис..."
                  rows={2}
                  className="w-full px-3.5 py-2 rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 text-xs font-medium text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800 rounded-lg cursor-pointer"
                >
                  {t('btnCancel')}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-medium rounded-lg cursor-pointer"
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
