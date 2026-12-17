import React, { useState } from 'react';
import { 
  Play, 
  Plus, 
  Layers, 
  BookOpen, 
  Award, 
  Trash2, 
  RotateCcw,
  Sparkles,
  Search
} from 'lucide-react';
import { AppLanguage, Deck, Flashcard, JLPTLevel } from '../types';
import { useTranslation } from '../utils/i18n';
import { generateEntityId } from '../utils/cloudProgress';

interface DecksViewProps {
  decks: Deck[];
  cards: Flashcard[];
  onStartStudy: (deck: Deck) => void;
  onBrowseDeckCards: (deckId: string) => void;
  onCreateDeck: (newDeck: Deck) => void;
  onOpenCardCreator: () => void;
  lang: AppLanguage;
}

export const DecksView: React.FC<DecksViewProps> = ({
  decks,
  cards,
  onStartStudy,
  onBrowseDeckCards,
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

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6 animate-in fade-in duration-200">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-stone-200 dark:border-stone-800">
        <div>
          <span className="text-xs font-semibold text-rose-600 dark:text-rose-400 uppercase tracking-wider font-mono">
            {t('decksBadge')}
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-100 font-jp mt-1">
            {t('decksTitle')}
          </h1>
          <p className="text-sm text-stone-600 dark:text-stone-400 mt-1">
            {t('decksDesc')}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2 bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-750 text-stone-900 dark:text-stone-100 rounded-xl text-xs sm:text-sm font-semibold transition-colors flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>{t('btnNewDeck')}</span>
          </button>
          <button
            onClick={onOpenCardCreator}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs sm:text-sm font-semibold transition-colors flex items-center gap-1.5 shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>{t('btnAddCard')}</span>
          </button>
        </div>
      </div>

      {/* Decks Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {decks.map((deck) => {
          const deckCards = cards.filter(c => c.deckId === deck.id);
          const masteredCount = deckCards.filter(c => c.mastery === 3).length;
          const learningCount = deckCards.filter(c => c.mastery === 1 || c.mastery === 2).length;
          const newCount = deckCards.filter(c => c.mastery === 0).length;
          const masteredRate = deckCards.length > 0 ? Math.round((masteredCount / deckCards.length) * 100) : 0;
          const displayTitle = lang === 'uk' && deck.titleUk ? deck.titleUk : deck.title;
          const displayDesc = lang === 'uk' && deck.descriptionUk ? deck.descriptionUk : deck.description;

          return (
            <div
              key={deck.id}
              className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-6 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between"
            >
              <div>
                {/* Level and Title JP */}
                <div className="flex items-center justify-between text-xs mb-3">
                  <span className={`font-mono font-bold px-2 py-0.5 rounded-md border ${
                    deck.level === 'Zero'
                      ? 'text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-900/50'
                      : 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/60 border-rose-100 dark:border-rose-900/50'
                  }`}>
                    {deck.level === 'Zero' ? '★ Beginner Zero' : deck.level}
                  </span>
                  <span className="text-xs text-stone-400 dark:text-stone-500 font-jp">
                    {deck.titleJp}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-stone-900 dark:text-stone-100 mb-1.5">
                  {displayTitle}
                </h3>
                <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed mb-6">
                  {displayDesc}
                </p>
              </div>

              <div>
                {/* Mastery Stats Bar */}
                <div className="space-y-2 mb-5">
                  <div className="flex items-center justify-between text-xs text-stone-500">
                    <span className="tabular-nums font-medium text-stone-700 dark:text-stone-300">
                      {deckCards.length} {t('statCards')}
                    </span>
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                      {masteredRate}% {t('mastered')}
                    </span>
                  </div>

                  <div className="w-full bg-stone-100 dark:bg-stone-800 h-2 rounded-full overflow-hidden flex">
                    {/* Mastered */}
                    <div 
                      className="bg-emerald-500 h-full transition-all duration-300"
                      style={{ width: `${masteredRate}%` }}
                      title={`${masteredCount} Mastered`}
                    />
                    {/* Learning */}
                    <div 
                      className="bg-amber-400 h-full transition-all duration-300"
                      style={{ width: `${deckCards.length > 0 ? (learningCount / deckCards.length) * 100 : 0}%` }}
                      title={`${learningCount} Learning`}
                    />
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-stone-400 dark:text-stone-500 pt-1">
                    <span>{newCount} {lang === 'uk' ? 'Нових' : 'New'}</span>
                    <span>{learningCount} {lang === 'uk' ? 'Вивчаються' : 'In Progress'}</span>
                    <span>{masteredCount} {lang === 'uk' ? 'Засвоєно' : 'Mastered'}</span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => onStartStudy(deck)}
                    disabled={deckCards.length === 0}
                    className="py-2.5 px-3 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 shadow-xs active:scale-95"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>{t('btnStudyDeck')}</span>
                  </button>
                  <button
                    onClick={() => onBrowseDeckCards(deck.id)}
                    className="py-2.5 px-3 rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-50 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 text-xs font-medium transition-colors flex items-center justify-center gap-1"
                  >
                    <span>{t('deckBrowseCards')}</span>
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
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in"
          onClick={() => setShowCreateModal(false)}
        >
          <div 
            className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl w-full max-w-md p-6 shadow-2xl animate-in zoom-in-95"
            onClick={e => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold text-stone-900 dark:text-stone-100 font-jp mb-1">
              {t('newDeckModalTitle')}
            </h3>
            <p className="text-xs text-stone-500 mb-4">
              {t('newDeckModalDesc')}
            </p>

            <form onSubmit={handleCreateDeckSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                  {t('deckTitleField')}
                </label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  placeholder="e.g. Anime Keywords, Їжа та напої..."
                  required
                  className="w-full px-3.5 py-2 rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                  {t('deckJpTitleField')}
                </label>
                <input
                  type="text"
                  value={newTitleJp}
                  onChange={e => setNewTitleJp(e.target.value)}
                  placeholder="e.g. 外食単語"
                  className="w-full px-3.5 py-2 rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 text-sm font-jp text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                  {t('deckLevelField')}
                </label>
                <select
                  value={newLevel}
                  onChange={e => setNewLevel(e.target.value as JLPTLevel)}
                  className="w-full px-3.5 py-2 rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500"
                >
                  <option value="Zero">Zero Level (Absolute Beginner)</option>
                  <option value="N5">JLPT N5 (Beginner)</option>
                  <option value="N4">JLPT N4 (Elementary)</option>
                  <option value="N3">JLPT N3 (Intermediate)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                  {t('deckDescField')}
                </label>
                <textarea
                  value={newDescription}
                  onChange={e => setNewDescription(e.target.value)}
                  placeholder="Короткий опис змісту колоди..."
                  rows={2}
                  className="w-full px-3.5 py-2 rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 text-xs font-medium text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800 rounded-lg"
                >
                  {t('btnCancel')}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-lg shadow-xs"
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
