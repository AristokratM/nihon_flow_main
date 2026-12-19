import React, { useState } from 'react';
import {
  ArrowLeft,
  Search,
  Volume2,
  Trash2,
  Plus,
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

  const filteredCards = cards.filter((card) => {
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

    return (
      matchesDeck &&
      matchesJlpt &&
      matchesMastery &&
      (matchesJp || matchesReading || matchesRomaji || matchesMeaning || matchesMeaningUk)
    );
  });

  const getDeckTitle = (deckId: string) => {
    const found = decks.find((d) => d.id === deckId);
    if (!found) return 'Custom Deck';
    return lang === 'uk' && found.titleUk ? found.titleUk : found.title;
  };

  const getMasteryLabel = (mastery: MasteryLevel) => {
    switch (mastery) {
      case 0:
        return {
          label: lang === 'uk' ? 'Нова' : 'New',
          color: 'text-[#5C6B63] bg-[#F4F7F5] border-[#E2E8E4]',
        };
      case 1:
        return {
          label: lang === 'uk' ? 'Вивчається' : 'Learning',
          color: 'text-[#92620A] bg-[#F5E6C4]/70 border-[#E8D4A4]',
        };
      case 2:
        return {
          label: lang === 'uk' ? 'Повтор' : 'Reviewing',
          color: 'text-[#1F695B] bg-[#EDF7F5] border-[#BEE2DA]',
        };
      case 3:
        return {
          label: lang === 'uk' ? 'Засвоєно' : 'Mastered',
          color: 'text-[#236E44] bg-[#EDF8F1] border-[#BFE5CE]',
        };
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-12 space-y-8 animate-in fade-in duration-200">
      {/* Top Header */}
      <div className="space-y-4 pb-6 border-b border-[#E2E8E4]">
        <button
          type="button"
          onClick={onBackToStudy}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5C6B63] hover:text-[#1F2924] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{t('btnBackToStudy')}</span>
        </button>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1F2924]">
              {t('cardsTitle')}
            </h1>
            <p className="text-sm text-[#5C6B63]">
              {t('cardsDesc')}
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenCardCreator}
            className="px-4 py-2.5 bg-[#2D7A4E] hover:bg-[#23613D] text-white rounded-xl text-xs font-semibold transition-all duration-200 shadow-sm inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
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
          <Search className="w-4 h-4 text-[#5C6B63] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('cardsSearchPlaceholder')}
            className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#E2E8E4] bg-white text-xs text-[#1F2924] placeholder:text-[#8C9B93] focus:outline-none focus:ring-2 focus:ring-[#2D7A4E]/20 focus:border-[#2D7A4E] transition-all duration-200"
          />
        </div>

        {/* Deck Filter */}
        <div>
          <select
            value={selectedDeck}
            onChange={(e) => setSelectedDeck(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-[#E2E8E4] bg-white text-xs text-[#1F2924] focus:outline-none focus:ring-2 focus:ring-[#2D7A4E]/20 focus:border-[#2D7A4E] transition-all duration-200"
          >
            <option value="all">
              {lang === 'uk' ? 'Усі колоди' : 'All Decks'} ({cards.length})
            </option>
            {decks.map((d) => (
              <option key={d.id} value={d.id}>
                {lang === 'uk' && d.titleUk ? d.titleUk : d.title} (
                {cards.filter((c) => c.deckId === d.id).length})
              </option>
            ))}
          </select>
        </div>

        {/* JLPT Filter */}
        <div>
          <select
            value={selectedJlpt}
            onChange={(e) => setSelectedJlpt(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-[#E2E8E4] bg-white text-xs text-[#1F2924] focus:outline-none focus:ring-2 focus:ring-[#2D7A4E]/20 focus:border-[#2D7A4E] transition-all duration-200"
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
            onChange={(e) => setSelectedMastery(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-[#E2E8E4] bg-white text-xs text-[#1F2924] focus:outline-none focus:ring-2 focus:ring-[#2D7A4E]/20 focus:border-[#2D7A4E] transition-all duration-200"
          >
            <option value="all">
              {lang === 'uk' ? 'Усі рівні засвоєння' : 'All Mastery States'}
            </option>
            <option value="new">0 · {lang === 'uk' ? 'Нові' : 'New'}</option>
            <option value="learning">
              1-2 · {lang === 'uk' ? 'Вивчаються / Повтор' : 'Learning / Review'}
            </option>
            <option value="mastered">
              3 · {lang === 'uk' ? 'Засвоєні (100%)' : 'Mastered'}
            </option>
          </select>
        </div>
      </div>

      {/* Cards Table List */}
      <div className="bg-white border border-[#E2E8E4] rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E2E8E4] bg-[#F4F7F5] text-[#5C6B63] font-semibold uppercase tracking-wider text-[10px]">
                <th className="py-3 px-4">{t('thWord')}</th>
                <th className="py-3 px-4">{t('thMeaning')}</th>
                <th className="py-3 px-4 hidden md:table-cell">{t('thExample')}</th>
                <th className="py-3 px-4">{t('thDeck')}</th>
                <th className="py-3 px-4">{t('thMastery')}</th>
                <th className="py-3 px-4 text-right">{t('thActions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF3F0]">
              {filteredCards.map((card) => {
                const masteryInfo = getMasteryLabel(card.mastery);
                const displayMeaning =
                  lang === 'uk' ? card.meaningUk || card.meaning : card.meaning;
                const secondaryMeaning =
                  lang === 'uk'
                    ? card.meaningUk && card.meaning && card.meaningUk !== card.meaning
                      ? `EN: ${card.meaning}`
                      : null
                    : card.meaningUk && card.meaningUk !== card.meaning
                      ? `UK: ${card.meaningUk}`
                      : null;
                const displayPos =
                  lang === 'uk' && card.partOfSpeechUk
                    ? card.partOfSpeechUk
                    : card.partOfSpeech;

                return (
                  <tr
                    key={card.id}
                    className="hover:bg-[#F4F7F5]/70 transition-colors"
                  >
                    {/* Japanese Word */}
                    <td className="py-3.5 px-4 font-jp">
                      <div className="flex items-center gap-2">
                        <div>
                          <div className="text-[11px] text-[#5C6B63] leading-none mb-0.5">
                            {card.reading}
                          </div>
                          <div className="text-base font-bold text-[#1F2924]">
                            {card.japanese}
                          </div>
                          <div className="text-[10px] text-[#5C6B63] font-sans italic">
                            {card.romaji}
                          </div>
                        </div>
                        <button
                          onClick={() => playJapaneseSpeech(card.reading || card.japanese)}
                          className="p-1.5 text-[#5C6B63] hover:text-[#2D7A4E] hover:bg-[#E8F3EC] rounded-lg transition-colors cursor-pointer"
                          title="Listen pronunciation"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>

                    {/* Meaning (Primary + Secondary) */}
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-[#1F2924] capitalize">
                        {displayMeaning}
                      </div>
                      {secondaryMeaning && (
                        <div className="text-[11px] text-[#5C6B63]">
                          {secondaryMeaning}
                        </div>
                      )}
                      <div className="text-[11px] text-[#8C9B93]">
                        {displayPos}
                      </div>
                    </td>

                    {/* Context Example */}
                    <td className="py-3.5 px-4 hidden md:table-cell max-w-xs">
                      {card.exampleJp ? (
                        <div>
                          <div className="font-jp text-[#1F2924] truncate">
                            {card.exampleJp}
                          </div>
                          {card.exampleUk && (
                            <div className="text-[11px] text-[#5C6B63] truncate">
                              🇺🇦 {card.exampleUk}
                            </div>
                          )}
                          {card.exampleEn && (
                            <div className="text-[11px] text-[#8C9B93] italic truncate">
                              🇬🇧 {card.exampleEn}
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="text-[#8C9B93]">—</span>
                      )}
                    </td>

                    {/* Deck & JLPT */}
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-[#1F2924] truncate max-w-[130px]">
                        {getDeckTitle(card.deckId)}
                      </div>
                      <div className="text-[10px] text-[#2D7A4E] font-mono font-bold">
                        {card.jlpt}
                      </div>
                    </td>

                    {/* Mastery Level Toggle */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5">
                        <select
                          value={card.mastery}
                          onChange={(e) =>
                            onUpdateCardMastery(card.id, Number(e.target.value) as MasteryLevel)
                          }
                          className={`text-[11px] font-semibold py-1 px-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-[#2D7A4E]/20 cursor-pointer ${masteryInfo.color}`}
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
                          if (
                            confirm(
                              `${lang === 'uk' ? 'Видалити картку' : 'Delete card'} "${card.japanese}"?`
                            )
                          ) {
                            onDeleteCard(card.id);
                          }
                        }}
                        className="p-1.5 text-[#8C9B93] hover:text-[#D94B3D] hover:bg-[#FDF2F0] rounded-lg transition-colors cursor-pointer"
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
          <div className="py-16 text-center text-[#5C6B63]">
            <p className="text-sm">
              {lang === 'uk'
                ? 'Жодна картка не відповідає критеріям пошуку.'
                : 'No cards match the active filters or search query.'}
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedDeck('all');
                setSelectedJlpt('all');
                setSelectedMastery('all');
              }}
              className="mt-2 text-xs font-semibold text-[#2D7A4E] hover:underline cursor-pointer"
            >
              {lang === 'uk' ? 'Скинути всі фільтри' : 'Reset all filters'}
            </button>
          </div>
        )}

        {/* Table Footer */}
        <div className="px-4 py-3 bg-[#F4F7F5] border-t border-[#E2E8E4] text-xs text-[#5C6B63] flex items-center justify-between">
          <span className="tabular-nums">
            {t('showingCards')} {filteredCards.length} {t('cardsOf')} {cards.length}
          </span>
          <span className="text-[11px] text-[#5C6B63]">
            {lang === 'uk'
              ? 'Прогрес зберігається автоматично'
              : 'Ratings sync instantly to your decks'}
          </span>
        </div>
      </div>
    </div>
  );
};
