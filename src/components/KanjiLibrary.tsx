import React, { useState } from 'react';
import { 
  Search, 
  Volume2, 
  PenTool, 
  X, 
  BookOpen,
  HelpCircle,
  PlayCircle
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
  const filteredKanji = kanjiList.filter(k => {
    const matchesJlpt = selectedJlpt === 'all' || k.jlpt === selectedJlpt;
    const query = searchQuery.toLowerCase().trim();
    if (!query) return matchesJlpt;

    const matchesChar = k.character.includes(query);
    const matchesMeaning = k.meaning.toLowerCase().includes(query);
    const matchesMeaningUk = k.meaningUk ? k.meaningUk.toLowerCase().includes(query) : false;
    const matchesOn = k.onyomi.some(o => o.toLowerCase().includes(query));
    const matchesKun = k.kunyomi.some(ku => ku.toLowerCase().includes(query));
    const matchesRadical = k.radicals.toLowerCase().includes(query);

    return matchesJlpt && (matchesChar || matchesMeaning || matchesMeaningUk || matchesOn || matchesKun || matchesRadical);
  });

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8 animate-in fade-in duration-200">
      {/* Header section */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 border-b border-stone-200/70 dark:border-stone-800/80">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-stone-900 dark:text-stone-100">
            {t('kanjiTitle')}
          </h1>
          <p className="text-sm text-stone-500 dark:text-stone-400 max-w-xl">
            {t('kanjiDesc')}
          </p>
        </div>

        {/* Level filter tabs & Educational Stroke Count Button */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setShowGuideModal(true)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-500 dark:text-stone-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>{lang === 'uk' ? 'Що означає кількість рисок?' : 'What does stroke count mean?'}</span>
          </button>

          <div className="flex items-center gap-1 p-1 bg-stone-100 dark:bg-stone-900 rounded-lg shrink-0">
            {(['all', 'N5', 'N4'] as const).map(level => (
              <button
                key={level}
                onClick={() => setSelectedJlpt(level)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  selectedJlpt === level
                    ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-2xs font-semibold'
                    : 'text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
                }`}
              >
                {level === 'all' ? (lang === 'uk' ? 'Усі' : 'All') : level}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={t('kanjiSearchPlaceholder')}
          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200/80 dark:border-stone-800 bg-white dark:bg-stone-900 text-sm text-stone-900 dark:text-stone-100 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 text-xs cursor-pointer"
          >
            ✕
          </button>
        )}
      </div>

      {/* Kanji Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-4 sm:gap-5">
        {filteredKanji.map((kanji) => {
          const displayMeaning = lang === 'uk' && kanji.meaningUk 
            ? kanji.meaningUk 
            : kanji.meaning;
          const progress = getKanjiProgress(kanji.character);

          return (
            <div
              key={kanji.character}
              onClick={() => setSelectedKanji(kanji)}
              className="group cursor-pointer bg-white dark:bg-stone-900/60 border border-stone-200/70 dark:border-stone-800/80 hover:border-stone-300 dark:hover:border-stone-700 rounded-2xl p-6 transition-all duration-200 flex flex-col items-center text-center select-none"
            >
              {/* Quiet Metadata */}
              <div className="w-full flex items-center justify-between text-[11px] text-stone-400 dark:text-stone-500 mb-3">
                <span>{kanji.jlpt}</span>
                <span className="tabular-nums">{kanji.strokes} {t('strokes')}</span>
              </div>

              {/* Kanji Character */}
              <div className="text-5xl font-semibold font-jp text-stone-900 dark:text-stone-100 group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors my-2">
                {kanji.character}
              </div>

              {/* Meaning */}
              <div className="text-sm font-medium text-stone-800 dark:text-stone-200 truncate w-full mt-2">
                {displayMeaning}
              </div>

              {/* Main Reading */}
              <div className="text-xs text-stone-400 dark:text-stone-500 font-jp truncate w-full mt-1">
                {kanji.kunyomi[0] || kanji.onyomi[0]}
              </div>

              {/* Compact Study & Writing Progress Row */}
              <div className="w-full mt-4 pt-3 border-t border-stone-100 dark:border-stone-800/80 flex items-center justify-between gap-2 text-[11px] tabular-nums">
                <span
                  className={`inline-flex items-center gap-1 ${
                    progress.studyPercent === 100
                      ? 'text-emerald-600 dark:text-emerald-400 font-medium'
                      : progress.studyPercent > 0
                        ? 'text-stone-700 dark:text-stone-300 font-medium'
                        : 'text-stone-400 dark:text-stone-500'
                  }`}
                  title={lang === 'uk' ? 'Прогрес вивчення' : 'Study progress'}
                >
                  <BookOpen className="w-3 h-3 shrink-0" />
                  <span>{progress.studyPercent}%</span>
                </span>
                <span
                  className={`inline-flex items-center gap-1 ${
                    progress.writingPercent === 100
                      ? 'text-emerald-600 dark:text-emerald-400 font-medium'
                      : progress.writingPercent > 0
                        ? 'text-rose-600 dark:text-rose-400 font-medium'
                        : 'text-stone-400 dark:text-stone-500'
                  }`}
                  title={lang === 'uk' ? 'Прогрес написання' : 'Writing progress'}
                >
                  <PenTool className="w-3 h-3 shrink-0" />
                  <span>{progress.writingPercent}%</span>
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {filteredKanji.length === 0 && (
        <div className="py-16 text-center text-stone-500 dark:text-stone-400">
          <p>No kanji found matching "{searchQuery}".</p>
          <button
            onClick={() => { setSearchQuery(''); setSelectedJlpt('all'); }}
            className="mt-2 text-sm text-rose-600 dark:text-rose-400 hover:underline"
          >
            Reset Filters
          </button>
        </div>
      )}

      {/* Kanji Detail Modal with Animated Stroke Player & Canvas Practice */}
      {selectedKanji && (() => {
        const progress = getKanjiProgress(selectedKanji.character);
        const navList = filteredKanji.length > 1 ? filteredKanji : kanjiList;
        const currentIndex = navList.findIndex(k => k.character === selectedKanji.character);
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
  onClose 
}) => {
  const { t } = useTranslation(lang);
  const [activeTab, setActiveTab] = useState<'player' | 'canvas'>('player');
  const writingPercent = masteryToPercent(writingMastery);

  const mainMeaning = lang === 'uk' && kanji.meaningUk ? kanji.meaningUk : kanji.meaning;
  const secondaryMeaning = lang === 'uk' && kanji.meaningUk ? kanji.meaning : null;

  return (
    <div 
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div 
        className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto shadow-2xl p-6 sm:p-8 animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar with close button & Stroke Count Explainer trigger */}
        <div className="flex items-center justify-between pb-4 border-b border-stone-200 dark:border-stone-800">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold text-rose-600 dark:text-rose-400">
              {kanji.jlpt}
            </span>
            <span className="text-stone-300 dark:text-stone-700">·</span>
            <span className="text-xs text-stone-500 dark:text-stone-400">
              {t('kanjiGrade')} {kanji.grade}
            </span>
            <span className="text-stone-300 dark:text-stone-700">·</span>
            {/* Interactive Stroke Count badge with Help modal trigger */}
            <button
              type="button"
              onClick={onOpenGuide}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-stone-100 hover:bg-rose-50 dark:bg-stone-800 dark:hover:bg-rose-950/60 text-xs text-stone-600 dark:text-stone-300 hover:text-rose-700 dark:hover:text-rose-300 font-medium transition-colors"
              title={lang === 'uk' ? 'Що означає кількість рисок? Натисніть для пояснення' : 'What does stroke count mean? Click to learn'}
            >
              <span>{kanji.strokes} {t('strokes')}</span>
              <HelpCircle className="w-3 h-3 text-rose-600 dark:text-rose-400" />
            </button>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Two-Column Layout: Kanji Info & Practice / Player View */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6">
          {/* Column 1: Character & Readings */}
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="text-6xl sm:text-7xl font-bold font-jp text-stone-900 dark:text-stone-100">
                {kanji.character}
              </div>
              <div>
                <h3 className="text-xl font-bold text-stone-900 dark:text-stone-100 leading-snug">
                  {mainMeaning}
                </h3>
                {secondaryMeaning && (
                  <p className="text-xs text-stone-500 dark:text-stone-400 font-sans">
                    EN: {secondaryMeaning}
                  </p>
                )}
                <div className="flex items-center gap-1.5 mt-1 text-xs text-stone-500 dark:text-stone-400">
                  <span>Radical (Ключ):</span>
                  <span className="font-jp font-semibold text-stone-800 dark:text-stone-200">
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
                className="px-3 py-1.5 rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 hover:bg-stone-100 dark:hover:bg-stone-700 text-xs font-medium text-stone-700 dark:text-stone-300 flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                <span>{t('kanjiHearChar')}</span>
              </button>

              <div className="flex items-center gap-3 text-[11px] tabular-nums text-stone-500 dark:text-stone-400 pl-1">
                <span className="inline-flex items-center gap-1">
                  <BookOpen className="w-3 h-3" />
                  <span>{lang === 'uk' ? 'Вивч.' : 'Study'} {studyPercent}%</span>
                </span>
                <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400 font-medium">
                  <PenTool className="w-3 h-3" />
                  <span>{lang === 'uk' ? 'Письмо' : 'Write'} {writingPercent}%</span>
                </span>
              </div>
            </div>

            {/* Readings Box */}
            <div className="bg-stone-50 dark:bg-stone-950/60 p-3.5 rounded-xl border border-stone-200/80 dark:border-stone-800 text-xs space-y-2">
              <div>
                <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-0.5">
                  {t('kanjiOnyomi')}
                </span>
                <span className="font-jp text-stone-900 dark:text-stone-100 font-medium">
                  {kanji.onyomi.join(', ') || '—'}
                </span>
              </div>
              <div className="pt-1.5 border-t border-stone-200/60 dark:border-stone-800/80">
                <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-0.5">
                  {t('kanjiKunyomi')}
                </span>
                <span className="font-jp text-stone-900 dark:text-stone-100 font-medium">
                  {kanji.kunyomi.join(', ') || '—'}
                </span>
              </div>
            </div>

            {/* Mnemonic Hook */}
            {(kanji.mnemonicUk || kanji.mnemonic) && (
              <div className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed bg-rose-50/60 dark:bg-rose-950/30 p-3 rounded-xl border border-rose-100 dark:border-rose-900/40">
                <span className="font-semibold text-rose-700 dark:text-rose-400 block mb-0.5">
                  {t('visualHook')}
                </span>
                {lang === 'uk' && kanji.mnemonicUk ? kanji.mnemonicUk : kanji.mnemonic}
              </div>
            )}
          </div>

          {/* Column 2: Interactive Stroke Player & Canvas Practice */}
          <div className="flex flex-col items-center">
            {/* View Mode Switcher: Animated Stroke Order vs Practice Canvas */}
            <div className="flex items-center gap-1 p-1 bg-stone-100 dark:bg-stone-800 rounded-xl mb-3 w-full">
              <button
                type="button"
                onClick={() => setActiveTab('player')}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                  activeTab === 'player'
                    ? 'bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-xs'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
                }`}
              >
                <PlayCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                <span>{lang === 'uk' ? 'Анімація рисок' : 'Stroke Order'}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('canvas')}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                  activeTab === 'canvas'
                    ? 'bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-xs'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
                }`}
              >
                <PenTool className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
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
          <div className="mt-6 pt-5 border-t border-stone-200 dark:border-stone-800">
            <span className="text-xs font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider block mb-3">
              {t('kanjiCompoundsTitle')}
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {kanji.commonCompounds.map((compound) => {
                const compMeaning = lang === 'uk' && compound.meaningUk ? compound.meaningUk : compound.meaning;
                const compSub = lang === 'uk' && compound.meaningUk ? compound.meaning : null;

                return (
                  <div
                    key={compound.word}
                    className="flex items-center justify-between p-2.5 rounded-lg bg-stone-50 dark:bg-stone-950/60 border border-stone-200/70 dark:border-stone-800/80 text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm font-jp text-stone-900 dark:text-stone-100">
                          {compound.word}
                        </span>
                        <span className="text-stone-500 font-jp">
                          {compound.reading}
                        </span>
                      </div>
                      <div className="text-stone-700 dark:text-stone-300 font-medium mt-0.5">
                        {compMeaning}
                      </div>
                      {compSub && (
                        <div className="text-[10px] text-stone-400">
                          EN: {compSub}
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => playJapaneseSpeech(compound.reading)}
                      className="p-1.5 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200"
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
