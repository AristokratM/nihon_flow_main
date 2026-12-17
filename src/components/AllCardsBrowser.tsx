import React, { useState } from 'react';
import { 
  ArrowLeft,
  Search, 
  Volume2, 
  Trash2, 
  Plus
} from 'lucide-react';
import { AppLanguage, Deck, Flashcard, MasteryLevel } from '../types';
import { playJapaneseSpeech } from '../utils/audio';
import { useTranslation } from '../utils/i18n';

interface AllCardsBrowserProps {
  decks: Deck[];
  cards: Flashcard[];
  initialDeckFilter?: string;
  onUpdateCardMastery: (cardId: string, mastery: MasteryLevel) => void;
  onDeleteCard: (cardId: string) => void;
  onOpenCardCreator: () => void;
  onBackToStudy: () => void;
  lang: AppLanguage;
}

export const AllCardsBrowser: React.FC<AllCardsBrowserProps> = ({
  decks,
  cards,
  initialDeckFilter,
  onUpdateCardMastery,
  onDeleteCard,
  onOpenCardCreator,
  onBackToStudy,
  lang,
}) => {
  const { t } = useTranslation(lang);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDeck, setSelectedDeck] = useState<string>(initialDeckFilter || 'all');
  const [selectedJlpt, setSelectedJlpt] = useState<string>('all');
  const [selectedMastery, setSelectedMastery] = useState<string>('all');

  const filteredCards = cards.filter(card => {
    const matchesDeck = selectedDeck === 'all' || card.deckId === selectedDeck;
    const matchesJlpt = selectedJlpt === 'all' || card.jlpt === selectedJlpt;
    const matchesMastery = 
      selectedMastery === 'all' ||
      (selectedMastery === 'new' && card.mastery === 0) ||
      (selectedMastery === 'learning' && (card.mastery === 1 || card.mastery === 2)) ||
      (selectedMastery === 'mastered' && card.mastery === 3);

    const q = searchQuery.toLowerCase().trim();
    if (!q) return matchesDeck && matchesJlpt && matchesMastery;

    const matchesJp = card.japanese.toLowerCase().includes(q);
    const matchesReading = card.reading.toLowerCase().includes(q);
    const matchesRomaji = card.romaji.toLowerCase().includes(q);
    const matchesMeaning = card.meaning.toLowerCase().includes(q);
    const matchesMeaningUk = card.meaningUk ? card.meaningUk.toLowerCase().includes(q) : false;

    return matchesDeck && matchesJlpt && matchesMastery && (matchesJp || matchesReading || matchesRomaji || matchesMeaning || matchesMeaningUk);
  });

  const getDeckTitle = (deckId: string) => {
    const found = decks.find(d => d.id === deckId);
    if (!found) return 'Custom Deck';
    return lang === 'uk' && found.titleUk ? found.titleUk : found.title;
  };

  const getMasteryLabel = (mastery: MasteryLevel) => {
    switch (mastery) {
      case 0: return { label: lang === 'uk' ? 'Нова' : 'New', color: 'text-stone-500 bg-stone-100 dark:bg-stone-800' };
      case 1: return { label: lang === 'uk' ? 'Вивчається' : 'Learning', color: 'text-amber-700 bg-amber-50 dark:bg-amber-950/50 dark:text-amber-300' };
      case 2: return { label: lang === 'uk' ? 'Повтор' : 'Reviewing', color: 'text-indigo-700 bg-indigo-50 dark:bg-indigo-950/50 dark:text-indigo-300' };
      case 3: return { label: lang === 'uk' ? 'Засвоєно' : 'Mastered', color: 'text-emerald-700 bg-emerald-50 dark:bg-emerald-950/50 dark:text-emerald-300' };
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8 animate-in fade-in duration-200">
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
              {t('cardsTitle')}
            </h1>
            <p className="text-sm text-stone-500 dark:text-stone-400">
              {t('cardsDesc')}
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenCardCreator}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-medium transition-colors inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t('btnAddCard')}</span>
          </button>
        </div>
      </div>

      {/* Filters and Search Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder={t('cardsSearchPlaceholder')}
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 text-xs text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500"
          />
        </div>

        {/* Deck Filter */}
        <div>
          <select
            value={selectedDeck}
            onChange={e => setSelectedDeck(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 text-xs text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500"
          >
            <option value="all">{lang === 'uk' ? 'Усі колоди' : 'All Decks'} ({cards.length})</option>
            {decks.map(d => (
              <option key={d.id} value={d.id}>
                {lang === 'uk' && d.titleUk ? d.titleUk : d.title} ({cards.filter(c => c.deckId === d.id).length})
              </option>
            ))}
          </select>
        </div>

        {/* JLPT Filter */}
        <div>
          <select
            value={selectedJlpt}
            onChange={e => setSelectedJlpt(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 text-xs text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500"
          >
            <option value="all">{lang === 'uk' ? 'Усі рівні' : 'All Levels'}</option>
            <option value="Zero">Zero Level (Початковий)</option>
            <option value="N5">JLPT N5</option>
            <option value="N4">JLPT N4</option>
            <option value="N3">JLPT N3</option>
          </select>
        </div>

        {/* Mastery Filter */}
        <div>
          <select
            value={selectedMastery}
            onChange={e => setSelectedMastery(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 text-xs text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500"
          >
            <option value="all">{lang === 'uk' ? 'Усі рівні засвоєння' : 'All Mastery States'}</option>
            <option value="new">0 · {lang === 'uk' ? 'Нові' : 'New'}</option>
            <option value="learning">1-2 · {lang === 'uk' ? 'Вивчаються / Повтор' : 'Learning / Review'}</option>
            <option value="mastered">3 · {lang === 'uk' ? 'Засвоєні (100%)' : 'Mastered'}</option>
          </select>
        </div>
      </div>

      {/* Cards Table List */}
      <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-stone-200 dark:border-stone-800 bg-stone-50/80 dark:bg-stone-950/80 text-stone-500 font-semibold uppercase tracking-wider text-[10px]">
                <th className="py-3 px-4">{t('thWord')}</th>
                <th className="py-3 px-4">{t('thMeaning')}</th>
                <th className="py-3 px-4 hidden md:table-cell">{t('thExample')}</th>
                <th className="py-3 px-4">{t('thDeck')}</th>
                <th className="py-3 px-4">{t('thMastery')}</th>
                <th className="py-3 px-4 text-right">{t('thActions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200/70 dark:divide-stone-800/70">
              {filteredCards.map((card) => {
                const masteryInfo = getMasteryLabel(card.mastery);
                const displayMeaning =
                  lang === 'uk' ? (card.meaningUk || card.meaning) : card.meaning;
                const secondaryMeaning =
                  lang === 'uk'
                    ? card.meaningUk && card.meaning && card.meaningUk !== card.meaning
                      ? `EN: ${card.meaning}`
                      : null
                    : card.meaningUk && card.meaningUk !== card.meaning
                      ? `UK: ${card.meaningUk}`
                      : null;
                const displayPos = lang === 'uk' && card.partOfSpeechUk ? card.partOfSpeechUk : card.partOfSpeech;

                return (
                  <tr 
                    key={card.id} 
                    className="hover:bg-stone-50/60 dark:hover:bg-stone-850/50 transition-colors"
                  >
                    {/* Japanese Word */}
                    <td className="py-3.5 px-4 font-jp">
                      <div className="flex items-center gap-2">
                        <div>
                          <div className="text-[11px] text-stone-400 dark:text-stone-500 leading-none mb-0.5">
                            {card.reading}
                          </div>
                          <div className="text-base font-bold text-stone-900 dark:text-stone-100">
                            {card.japanese}
                          </div>
                          <div className="text-[10px] text-stone-400 font-sans italic">
                            {card.romaji}
                          </div>
                        </div>
                        <button
                          onClick={() => playJapaneseSpeech(card.reading || card.japanese)}
                          className="p-1 text-stone-400 hover:text-stone-800 dark:hover:text-stone-200 rounded transition-colors"
                          title="Listen pronunciation"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>

                    {/* Meaning (Primary + Secondary) */}
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-stone-900 dark:text-stone-100 capitalize">
                        {displayMeaning}
                      </div>
                      {secondaryMeaning && (
                        <div className="text-[11px] text-stone-400">
                          {secondaryMeaning}
                        </div>
                      )}
                      <div className="text-[11px] text-stone-500">
                        {displayPos}
                      </div>
                    </td>

                    {/* Context Example */}
                    <td className="py-3.5 px-4 hidden md:table-cell max-w-xs">
                      {card.exampleJp ? (
                        <div>
                          <div className="font-jp text-stone-800 dark:text-stone-200 truncate">
                            {card.exampleJp}
                          </div>
                          {card.exampleUk && (
                            <div className="text-[11px] text-stone-700 dark:text-stone-300 truncate">
                              🇺🇦 {card.exampleUk}
                            </div>
                          )}
                          {card.exampleEn && (
                            <div className="text-[11px] text-stone-400 italic truncate">
                              🇬🇧 {card.exampleEn}
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="text-stone-400">—</span>
                      )}
                    </td>

                    {/* Deck & JLPT */}
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-stone-800 dark:text-stone-200 truncate max-w-[130px]">
                        {getDeckTitle(card.deckId)}
                      </div>
                      <div className="text-[10px] text-rose-600 dark:text-rose-400 font-mono font-bold">
                        {card.jlpt}
                      </div>
                    </td>

                    {/* Mastery Level Toggle */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5">
                        <select
                          value={card.mastery}
                          onChange={(e) => onUpdateCardMastery(card.id, Number(e.target.value) as MasteryLevel)}
                          className={`text-[11px] font-semibold py-1 px-2 rounded-lg border border-transparent focus:border-stone-300 dark:focus:border-stone-700 focus:outline-none cursor-pointer ${masteryInfo.color}`}
                        >
                          <option value={0}>0 · {lang === 'uk' ? 'Нова' : 'New'}</option>
                          <option value={1}>1 · {lang === 'uk' ? 'Вивчається' : 'Learning'}</option>
                          <option value={2}>2 · {lang === 'uk' ? 'Повтор' : 'Reviewing'}</option>
                          <option value={3}>3 · {lang === 'uk' ? 'Засвоєно' : 'Mastered'}</option>
                        </select>
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => {
                          if (confirm(`${lang === 'uk' ? 'Видалити картку' : 'Delete card'} "${card.japanese}"?`)) {
                            onDeleteCard(card.id);
                          }
                        }}
                        className="p-1.5 text-stone-400 hover:text-rose-600 dark:hover:text-rose-400 rounded transition-colors"
                        title="Delete card"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Empty state */}
        {filteredCards.length === 0 && (
          <div className="py-16 text-center text-stone-500">
            <p className="text-sm">
              {lang === 'uk' ? 'Жодна картка не відповідає критеріям пошуку.' : 'No cards match the active filters or search query.'}
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedDeck('all');
                setSelectedJlpt('all');
                setSelectedMastery('all');
              }}
              className="mt-2 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline"
            >
              {lang === 'uk' ? 'Скинути всі фільтри' : 'Reset all filters'}
            </button>
          </div>
        )}

        {/* Table Footer */}
        <div className="px-4 py-3 bg-stone-50/50 dark:bg-stone-950/50 border-t border-stone-200 dark:border-stone-800 text-xs text-stone-500 flex items-center justify-between">
          <span className="tabular-nums">
            {t('showingCards')} {filteredCards.length} {t('cardsOf')} {cards.length}
          </span>
          <span className="text-[11px] text-stone-400">
            {lang === 'uk' ? 'Прогрес зберігається автоматично' : 'Ratings sync instantly to your decks'}
          </span>
        </div>
      </div>
    </div>
  );
};
