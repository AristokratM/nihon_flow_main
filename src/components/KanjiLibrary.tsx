import React, { useState } from 'react';
import {
  Search,
  Volume2,
  PenTool,
  X,
  BookOpen,
  HelpCircle,
  PlayCircle,
} from 'lucide-react';
import {
  AppLanguage,
  CharacterStudyMap,
  Flashcard,
  KanjiItem,
  MasteryLevel,
  WritingCharType,
  WritingProgressMap,
} from '../types';
import { playJapaneseSpeech } from '../utils/audio';
import { useTranslation } from '../utils/i18n';
import { getWritingProgressKey, masteryToPercent } from '../utils/cloudProgress';
import { KanjiStrokePlayer } from './KanjiStrokePlayer';
import { KanjiStrokeGuideModal } from './KanjiStrokeGuideModal';
import { WritingCanvasPad } from './WritingCanvasPad';

interface KanjiLibraryProps {
  kanjiList: KanjiItem[];
  cards: Flashcard[];
  writingProgress: WritingProgressMap;
  characterStudyProgress: CharacterStudyMap;
  onRecordWritingPractice: (
    character: string,
    charType: WritingCharType,
    mastery: MasteryLevel
  ) => void;
  lang: AppLanguage;
}

export const KanjiLibrary: React.FC<KanjiLibraryProps> = ({
  kanjiList,
  cards,
  writingProgress,
  characterStudyProgress,
  onRecordWritingPractice,
  lang,
}) => {
  const { t } = useTranslation(lang);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedJlpt, setSelectedJlpt] = useState<string>('all');
  const [selectedKanji, setSelectedKanji] = useState<KanjiItem | null>(null);
  const [showGuideModal, setShowGuideModal] = useState<boolean>(false);

  const getKanjiProgress = (character: string) => {
    const matchingCard = cards.find((c) => c.japanese === character);
    const studyMastery: MasteryLevel =
      matchingCard?.mastery ?? characterStudyProgress[character]?.mastery ?? 0;
    const wEntry = writingProgress[getWritingProgressKey('kanji', character)];
    const writingMastery: MasteryLevel = wEntry?.mastery ?? 0;
    const writingReviewsCount = wEntry?.reviewsCount ?? 0;

    return {
      studyMastery,
      studyPercent: masteryToPercent(studyMastery),
      writingMastery,
      writingPercent: masteryToPercent(writingMastery),
      writingReviewsCount,
    };
  };

  // Filter kanji with support for Ukrainian meanings
  const filteredKanji = kanjiList.filter((k) => {
    const matchesJlpt = selectedJlpt === 'all' || k.jlpt === selectedJlpt;
    const query = searchQuery.toLowerCase().trim();
    if (!query) return matchesJlpt;

    const matchesChar = k.character.includes(query);
    const matchesMeaning = k.meaning.toLowerCase().includes(query);
    const matchesMeaningUk = k.meaningUk ? k.meaningUk.toLowerCase().includes(query) : false;
    const matchesOn = k.onyomi.some((o) => o.toLowerCase().includes(query));
    const matchesKun = k.kunyomi.some((ku) => ku.toLowerCase().includes(query));
    const matchesRadical = k.radicals.toLowerCase().includes(query);

    return (
      matchesJlpt &&
      (matchesChar ||
        matchesMeaning ||
        matchesMeaningUk ||
        matchesOn ||
        matchesKun ||
        matchesRadical)
    );
  });

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-12 space-y-6 sm:space-y-8 animate-in fade-in duration-200">
      {/* Header section: stacked cleanly on mobile with full-width controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-5 pb-5 sm:pb-6 border-b border-[#E2E8E4]">
        <div className="space-y-1.5 min-w-0">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1F2924] break-words">
            {t('kanjiTitle')}
          </h1>
          <p className="text-sm text-[#5C6B63] max-w-xl leading-relaxed">
            {t('kanjiDesc')}
          </p>
        </div>

        {/* Level filter tabs & Educational Stroke Count Button */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 w-full lg:w-auto">
          <button
            type="button"
            onClick={() => setShowGuideModal(true)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5C6B63] hover:text-[#2D7A4E] transition-colors cursor-pointer self-start sm:self-auto"
          >
            <HelpCircle className="w-3.5 h-3.5 shrink-0" />
            <span>
              {lang === 'uk' ? 'Що означає кількість рисок?' : 'What does stroke count mean?'}
            </span>
          </button>

          <div className="w-full sm:w-auto grid grid-cols-3 sm:inline-flex items-center gap-1 p-1 bg-[#E8EEEA] border border-[#E2E8E4] rounded-xl shrink-0">
            {(['all', 'N5', 'N4'] as const).map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setSelectedJlpt(level)}
                className={`min-h-[40px] sm:min-h-0 px-3 py-1.5 text-xs font-medium rounded-lg transition-all duration-200 whitespace-nowrap cursor-pointer text-center ${
                  selectedJlpt === level
                    ? 'bg-white text-[#2D7A4E] shadow-xs font-semibold'
                    : 'text-[#5C6B63] hover:text-[#1F2924]'
                }`}
              >
                {level === 'all' ? (lang === 'uk' ? 'Усі' : 'All') : level}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative w-full sm:max-w-md">
        <Search className="w-4 h-4 text-[#5C6B63] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={t('kanjiSearchPlaceholder')}
          className="w-full min-h-[44px] pl-10 pr-9 py-2.5 rounded-xl border border-[#E2E8E4] bg-white text-sm text-[#1F2924] placeholder:text-[#8C9B93] focus:outline-none focus:ring-2 focus:ring-[#2D7A4E]/20 focus:border-[#2D7A4E] transition-all duration-200 shadow-xs"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            aria-label={lang === 'uk' ? 'Очистити пошук' : 'Clear search'}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-[#5C6B63] hover:text-[#1F2924] text-xs cursor-pointer"
          >
            ✕
          </button>
        )}
      </div>

      {/* Kanji Grid: strict 2-column layout on mobile that never overflows */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-5 w-full">
        {filteredKanji.map((kanji) => {
          const displayMeaning =
            lang === 'uk' && kanji.meaningUk ? kanji.meaningUk : kanji.meaning;
          const progress = getKanjiProgress(kanji.character);

          return (
            <div
              key={kanji.character}
              onClick={() => setSelectedKanji(kanji)}
              className="group min-w-0 w-full overflow-hidden cursor-pointer bg-white border border-[#E2E8E4] hover:border-[#2D7A4E]/50 rounded-2xl p-3.5 sm:p-6 transition-all duration-200 hover:-translate-y-0.5 shadow-sm hover:shadow flex flex-col items-center text-center select-none"
            >
              {/* Quiet Metadata */}
              <div className="w-full min-w-0 flex items-center justify-between gap-1 text-[11px] text-[#5C6B63] mb-2.5 sm:mb-3">
                <span className="font-mono font-semibold text-[#2D7A4E] shrink-0">
                  {kanji.jlpt}
                </span>
                <span className="tabular-nums truncate">
                  {kanji.strokes} {t('strokes')}
                </span>
              </div>

              {/* Kanji Character */}
              <div className="text-4xl sm:text-5xl font-semibold font-jp text-[#1F2924] group-hover:text-[#2D7A4E] transition-colors my-1.5 sm:my-2">
                {kanji.character}
              </div>

              {/* Meaning */}
              <div className="text-xs sm:text-sm font-semibold text-[#1F2924] truncate w-full mt-1.5 sm:mt-2">
                {displayMeaning}
              </div>

              {/* Main Reading */}
              <div className="text-[11px] sm:text-xs text-[#5C6B63] font-jp truncate w-full mt-0.5 sm:mt-1">
                {kanji.kunyomi[0] || kanji.onyomi[0]}
              </div>

              {/* Compact Study & Writing Progress Row */}
              <div className="w-full min-w-0 mt-3 sm:mt-4 pt-2.5 sm:pt-3 border-t border-[#EFF3F0] flex items-center justify-between gap-1.5 text-[11px] tabular-nums">
                <span
                  className={`inline-flex items-center gap-1 min-w-0 ${
                    progress.studyPercent === 100
                      ? 'text-[#2D7A4E] font-semibold'
                      : progress.studyPercent > 0
                        ? 'text-[#1F2924] font-medium'
                        : 'text-[#8C9B93]'
                  }`}
                  title={lang === 'uk' ? 'Прогрес вивчення' : 'Study progress'}
                >
                  <BookOpen className="w-3 h-3 shrink-0" />
                  <span className="truncate">{progress.studyPercent}%</span>
                </span>
                <span
                  className={`inline-flex items-center gap-1 min-w-0 ${
                    progress.writingPercent === 100
                      ? 'text-[#2D7A4E] font-semibold'
                      : progress.writingPercent > 0
                        ? 'text-[#2D8A78] font-medium'
                        : 'text-[#8C9B93]'
                  }`}
                  title={lang === 'uk' ? 'Прогрес написання' : 'Writing progress'}
                >
                  <PenTool className="w-3 h-3 shrink-0" />
                  <span className="truncate">{progress.writingPercent}%</span>
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {filteredKanji.length === 0 && (
        <div className="py-16 text-center text-[#5C6B63]">
          <p>
            {lang === 'uk'
              ? `Не знайдено кандзі за запитом «${searchQuery}».`
              : `No kanji found matching "${searchQuery}".`}
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedJlpt('all');
            }}
            className="mt-2 text-sm font-medium text-[#2D7A4E] hover:underline cursor-pointer"
          >
            {lang === 'uk' ? 'Скинути фільтри' : 'Reset Filters'}
          </button>
        </div>
      )}

      {/* Kanji Detail Modal with Animated Stroke Player & Canvas Practice */}
      {selectedKanji &&
        (() => {
          const progress = getKanjiProgress(selectedKanji.character);
          const navList = filteredKanji.length > 1 ? filteredKanji : kanjiList;
          const currentIndex = navList.findIndex(
            (k) => k.character === selectedKanji.character
          );
          const handleNextKanji =
            navList.length > 1
              ? () => {
                  const nextIndex = currentIndex >= 0 ? (currentIndex + 1) % navList.length : 0;
                  setSelectedKanji(navList[nextIndex]);
                }
              : undefined;

          return (
            <KanjiDetailModal
              kanji={selectedKanji}
              studyPercent={progress.studyPercent}
              writingMastery={progress.writingMastery}
              writingReviewsCount={progress.writingReviewsCount}
              onCompleteWriting={(ratedMastery) =>
                onRecordWritingPractice(selectedKanji.character, 'kanji', ratedMastery)
              }
              onNextCharacter={handleNextKanji}
              lang={lang}
              onOpenGuide={() => setShowGuideModal(true)}
              onClose={() => setSelectedKanji(null)}
            />
          );
        })()}

      {/* Educational Stroke Order & Count Guide Modal */}
      {showGuideModal && (
        <KanjiStrokeGuideModal
          lang={lang}
          onClose={() => setShowGuideModal(false)}
        />
      )}
    </div>
  );
};

// Kanji Detail Modal with interactive Stroke Player & Canvas Drawing Pad
interface KanjiDetailModalProps {
  kanji: KanjiItem;
  studyPercent: number;
  writingMastery: MasteryLevel;
  writingReviewsCount: number;
  onCompleteWriting: (ratedMastery: MasteryLevel) => void;
  onNextCharacter?: () => void;
  lang: AppLanguage;
  onOpenGuide: () => void;
  onClose: () => void;
}

const KanjiDetailModal: React.FC<KanjiDetailModalProps> = ({
  kanji,
  studyPercent,
  writingMastery,
  writingReviewsCount,
  onCompleteWriting,
  onNextCharacter,
  lang,
  onOpenGuide,
  onClose,
}) => {
  const { t } = useTranslation(lang);
  const [activeTab, setActiveTab] = useState<'player' | 'canvas'>('player');
  const writingPercent = masteryToPercent(writingMastery);

  const mainMeaning = lang === 'uk' && kanji.meaningUk ? kanji.meaningUk : kanji.meaning;
  const secondaryMeaning = lang === 'uk' && kanji.meaningUk ? kanji.meaning : null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1F2924]/45 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="bg-white border border-[#E2E8E4] rounded-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto overflow-x-hidden shadow-xl p-4 sm:p-8 animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar with close button & Stroke Count Explainer trigger */}
        <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#E2E8E4]">
          <div className="flex items-center gap-2 flex-wrap min-w-0">
            <span className="font-mono text-xs font-bold text-[#2D7A4E]">
              {kanji.jlpt}
            </span>
            <span className="text-[#C8D4CC]">·</span>
            <span className="text-xs text-[#5C6B63]">
              {t('kanjiGrade')} {kanji.grade}
            </span>
            <span className="text-[#C8D4CC]">·</span>
            <button
              type="button"
              onClick={onOpenGuide}
              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F4F7F5] hover:bg-[#E8F3EC] border border-[#E2E8E4] text-xs text-[#5C6B63] hover:text-[#2D7A4E] font-medium transition-colors cursor-pointer"
              title={
                lang === 'uk'
                  ? 'Що означає кількість рисок? Натисніть для пояснення'
                  : 'What does stroke count mean? Click to learn'
              }
            >
              <span>
                {kanji.strokes} {t('strokes')}
              </span>
              <HelpCircle className="w-3 h-3 text-[#2D7A4E]" />
            </button>
          </div>

          <button
            onClick={onClose}
            className="min-w-[40px] min-h-[40px] flex items-center justify-center p-1.5 text-[#5C6B63] hover:text-[#1F2924] rounded-lg hover:bg-[#F4F7F5] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Two-Column Layout: Kanji Info & Practice / Player View */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-5 sm:pt-6">
          {/* Column 1: Character & Readings */}
          <div className="space-y-4 min-w-0">
            <div className="flex items-center gap-4">
              <div className="text-6xl sm:text-7xl font-bold font-jp text-[#1F2924]">
                {kanji.character}
              </div>
              <div>
                <h3 className="text-xl font-bold text-[#1F2924] leading-snug">
                  {mainMeaning}
                </h3>
                {secondaryMeaning && (
                  <p className="text-xs text-[#5C6B63] font-sans">
                    EN: {secondaryMeaning}
                  </p>
                )}
                <div className="flex items-center gap-1.5 mt-1 text-xs text-[#5C6B63]">
                  <span>Radical (Ключ):</span>
                  <span className="font-jp font-semibold text-[#1F2924]">
                    {kanji.radicals}
                  </span>
                </div>
              </div>
            </div>

            {/* Audio Pronunciation & Progress Summary */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => playJapaneseSpeech(kanji.kunyomi[0] || kanji.character)}
                className="px-3 py-1.5 rounded-xl border border-[#C5DFD0] bg-[#E8F3EC] hover:bg-[#DCF0E3] text-xs font-semibold text-[#2D7A4E] flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5 text-[#2D7A4E]" />
                <span>{t('kanjiHearChar')}</span>
              </button>

              <div className="flex items-center gap-3 text-[11px] tabular-nums text-[#5C6B63] pl-1">
                <span className="inline-flex items-center gap-1">
                  <BookOpen className="w-3 h-3" />
                  <span>
                    {lang === 'uk' ? 'Вивч.' : 'Study'} {studyPercent}%
                  </span>
                </span>
                <span className="inline-flex items-center gap-1 text-[#2D7A4E] font-medium">
                  <PenTool className="w-3 h-3" />
                  <span>
                    {lang === 'uk' ? 'Письмо' : 'Write'} {writingPercent}%
                  </span>
                </span>
              </div>
            </div>

            {/* Readings Box */}
            <div className="bg-[#F4F7F5] p-3.5 rounded-xl border border-[#E2E8E4] text-xs space-y-2">
              <div>
                <span className="text-[10px] font-bold text-[#5C6B63] uppercase tracking-wider block mb-0.5">
                  {t('kanjiOnyomi')}
                </span>
                <span className="font-jp text-[#1F2924] font-medium">
                  {kanji.onyomi.join(', ') || '—'}
                </span>
              </div>
              <div className="pt-1.5 border-t border-[#E2E8E4]">
                <span className="text-[10px] font-bold text-[#5C6B63] uppercase tracking-wider block mb-0.5">
                  {t('kanjiKunyomi')}
                </span>
                <span className="font-jp text-[#1F2924] font-medium">
                  {kanji.kunyomi.join(', ') || '—'}
                </span>
              </div>
            </div>

            {/* Mnemonic Hook */}
            {(kanji.mnemonicUk || kanji.mnemonic) && (
              <div className="text-xs text-[#5C6B63] leading-relaxed bg-[#F0F7F2] p-3.5 rounded-xl border border-[#C5DFD0]">
                <span className="font-semibold text-[#2D7A4E] block mb-0.5">
                  {t('visualHook')}
                </span>
                {lang === 'uk' && kanji.mnemonicUk ? kanji.mnemonicUk : kanji.mnemonic}
              </div>
            )}
          </div>

          {/* Column 2: Interactive Stroke Player & Canvas Practice */}
          <div className="flex flex-col items-center min-w-0">
            {/* View Mode Switcher: Animated Stroke Order vs Practice Canvas */}
            <div className="flex items-center gap-1 p-1 bg-[#F4F7F5] border border-[#E2E8E4] rounded-xl mb-3 w-full">
              <button
                type="button"
                onClick={() => setActiveTab('player')}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all duration-200 cursor-pointer ${
                  activeTab === 'player'
                    ? 'bg-white text-[#1F2924] shadow-xs'
                    : 'text-[#5C6B63] hover:text-[#1F2924]'
                }`}
              >
                <PlayCircle className="w-3.5 h-3.5 text-[#2D7A4E]" />
                <span>{lang === 'uk' ? 'Анімація рисок' : 'Stroke Order'}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('canvas')}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all duration-200 cursor-pointer ${
                  activeTab === 'canvas'
                    ? 'bg-white text-[#1F2924] shadow-xs'
                    : 'text-[#5C6B63] hover:text-[#1F2924]'
                }`}
              >
                <PenTool className="w-3.5 h-3.5 text-[#2D7A4E]" />
                <span>{lang === 'uk' ? 'Малювання' : 'Practice Pad'}</span>
              </button>
            </div>

            {/* TAB 1: Animated Stroke Player */}
            {activeTab === 'player' && (
              <KanjiStrokePlayer
                character={kanji.character}
                strokesCount={kanji.strokes}
                steps={kanji.strokeSteps || []}
                lang={lang}
              />
            )}

            {/* TAB 2: Freehand Drawing Canvas */}
            {activeTab === 'canvas' && (
              <WritingCanvasPad
                character={kanji.character}
                expectedStrokes={kanji.strokes}
                writingMastery={writingMastery}
                writingReviewsCount={writingReviewsCount}
                onCompleteWriting={onCompleteWriting}
                onNextCharacter={onNextCharacter}
                lang={lang}
              />
            )}
          </div>
        </div>

        {/* Common Compounds Section */}
        {kanji.commonCompounds.length > 0 && (
          <div className="mt-6 pt-5 border-t border-[#E2E8E4]">
            <span className="text-xs font-bold text-[#5C6B63] uppercase tracking-wider block mb-3">
              {t('kanjiCompoundsTitle')}
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {kanji.commonCompounds.map((compound) => {
                const compMeaning =
                  lang === 'uk' && compound.meaningUk ? compound.meaningUk : compound.meaning;
                const compSub = lang === 'uk' && compound.meaningUk ? compound.meaning : null;

                return (
                  <div
                    key={compound.word}
                    className="flex items-center justify-between p-3 rounded-xl bg-[#F4F7F5] border border-[#E2E8E4] text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm font-jp text-[#1F2924]">
                          {compound.word}
                        </span>
                        <span className="text-[#5C6B63] font-jp">
                          {compound.reading}
                        </span>
                      </div>
                      <div className="text-[#1F2924] font-medium mt-0.5">
                        {compMeaning}
                      </div>
                      {compSub && (
                        <div className="text-[10px] text-[#5C6B63]">
                          EN: {compSub}
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => playJapaneseSpeech(compound.reading)}
                      className="p-1.5 text-[#5C6B63] hover:text-[#2D7A4E] rounded-lg hover:bg-white transition-colors cursor-pointer"
                      title="Pronounce compound"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
