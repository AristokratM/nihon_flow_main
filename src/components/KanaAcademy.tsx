import React, { useState } from 'react';
import { 
  Volume2, 
  Sparkles, 
  HelpCircle, 
  Play, 
  Check, 
  X, 
  BookOpen, 
  PenTool, 
  Info
} from 'lucide-react';
import {
  AppLanguage,
  CharacterStudyMap,
  Flashcard,
  KanaItem,
  MasteryLevel,
  WritingCharType,
  WritingProgressMap,
} from '../types';
import { HIRAGANA_DATA, KATAKANA_DATA } from '../data/kanaData';
import { playJapaneseSpeech } from '../utils/audio';
import { getWritingProgressKey, masteryToPercent } from '../utils/cloudProgress';
import { useTranslation } from '../utils/i18n';
import { WritingCanvasPad } from './WritingCanvasPad';

interface KanaAcademyProps {
  onStartBeginnerDeck: (deckId: string) => void;
  cards: Flashcard[];
  writingProgress: WritingProgressMap;
  characterStudyProgress: CharacterStudyMap;
  onRecordWritingPractice: (
    character: string,
    charType: WritingCharType,
    mastery: MasteryLevel
  ) => void;
  onRecordCharacterStudy: (character: string, newMastery: MasteryLevel) => void;
  lang: AppLanguage;
}

export const KanaAcademy: React.FC<KanaAcademyProps> = ({
  onStartBeginnerDeck,
  cards,
  writingProgress,
  characterStudyProgress,
  onRecordWritingPractice,
  onRecordCharacterStudy,
  lang,
}) => {
  const { t } = useTranslation(lang);
  const [activeType, setActiveType] = useState<'hiragana' | 'katakana'>('hiragana');
  const [selectedKana, setSelectedKana] = useState<KanaItem | null>(null);
  const [kanaModalTab, setKanaModalTab] = useState<'overview' | 'canvas'>('overview');
  const [activeRow, setActiveRow] = useState<string>('all');
  const [isQuizActive, setIsQuizActive] = useState<boolean>(false);
  const [quizScore, setQuizScore] = useState<number>(0);
  const [quizQuestionIndex, setQuizQuestionIndex] = useState<number>(0);
  const [quizQuestions, setQuizQuestions] = useState<{
    kana: KanaItem;
    options: string[];
    answered: string | null;
  }[]>([]);

  const currentDataset = activeType === 'hiragana' ? HIRAGANA_DATA : KATAKANA_DATA;

  const getKanaProgress = (item: KanaItem) => {
    const matchingCard = cards.find((c) => c.japanese === item.kana);
    const studyMastery: MasteryLevel =
      matchingCard?.mastery ?? characterStudyProgress[item.kana]?.mastery ?? 0;
    const wEntry = writingProgress[getWritingProgressKey(item.type, item.kana)];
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

  // Filter rows
  const rowLabels: { [key: string]: string } = {
    all: 'All Rows (46)',
    vowels: 'A-row (あ/ア)',
    k: 'K-row (か/カ)',
    s: 'S-row (さ/サ)',
    t: 'T-row (た/タ)',
    n: 'N-row (な/ナ)',
    h: 'H-row (は/ハ)',
    m: 'M-row (ま/マ)',
    y: 'Y-row (や/ヤ)',
    r: 'R-row (ら/ラ)',
    w: 'W & N (わ/ン)',
  };

  const filteredKana = activeRow === 'all' 
    ? currentDataset 
    : currentDataset.filter(k => k.row === activeRow || (activeRow === 'w' && (k.row === 'w' || k.row === 'special')));

  // Launch a 5-question quick quiz
  const startQuiz = () => {
    const shuffled = [...currentDataset].sort(() => Math.random() - 0.5);
    const questions = shuffled.slice(0, 5).map(targetKana => {
      // Pick 3 random wrong options
      const otherOptions = currentDataset
        .filter(k => k.romaji !== targetKana.romaji)
        .map(k => k.romaji)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);
      const options = [targetKana.romaji, ...otherOptions].sort(() => Math.random() - 0.5);
      return {
        kana: targetKana,
        options,
        answered: null,
      };
    });

    setQuizQuestions(questions);
    setQuizQuestionIndex(0);
    setQuizScore(0);
    setIsQuizActive(true);
  };

  const handleQuizAnswer = (option: string) => {
    const currentQ = quizQuestions[quizQuestionIndex];
    if (currentQ.answered) return; // already answered

    const isCorrect = option === currentQ.kana.romaji;
    if (isCorrect) {
      setQuizScore(prev => prev + 1);
    }

    const { studyMastery } = getKanaProgress(currentQ.kana);
    const nextStudyMastery: MasteryLevel = isCorrect
      ? (Math.min(3, studyMastery + 1) as MasteryLevel)
      : (Math.max(1, studyMastery) as MasteryLevel);
    onRecordCharacterStudy(currentQ.kana.kana, nextStudyMastery);

    const updated = [...quizQuestions];
    updated[quizQuestionIndex].answered = option;
    setQuizQuestions(updated);

    // Play sound of character
    playJapaneseSpeech(currentQ.kana.kana);
  };

  const nextQuizQuestion = () => {
    if (quizQuestionIndex + 1 < quizQuestions.length) {
      setQuizQuestionIndex(prev => prev + 1);
    } else {
      // Quiz finished, keep open to show score
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8 animate-in fade-in duration-200">
      {/* Beginner Welcome Banner */}
      <div className="bg-gradient-to-r from-rose-50 via-amber-50/40 to-stone-50 dark:from-rose-950/30 dark:via-stone-900 dark:to-stone-900 border border-rose-200/80 dark:border-rose-900/40 rounded-3xl p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-600 text-white text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t('kanaBadge')}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-100 font-jp">
              {t('kanaTitle')}
            </h1>
            <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
              {t('kanaDesc')}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 w-full md:w-auto shrink-0">
            <button
              onClick={() => onStartBeginnerDeck('deck-zero-survival')}
              className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs sm:text-sm font-semibold transition-all shadow-xs flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>{t('step2Action')}</span>
            </button>
            <button
              onClick={startQuiz}
              className="px-4 py-2.5 bg-white dark:bg-stone-800 hover:bg-stone-100 dark:hover:bg-stone-750 border border-stone-200 dark:border-stone-700 text-stone-800 dark:text-stone-200 rounded-xl text-xs sm:text-sm font-semibold transition-colors flex items-center justify-center gap-2"
            >
              <HelpCircle className="w-4 h-4 text-amber-500" />
              <span>{t('btnTakeQuiz')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* "How Japanese Writing Works in 2 Minutes" Visual Guide */}
      <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 sm:p-6 shadow-xs">
        <div className="flex items-center gap-2 mb-3">
          <Info className="w-4 h-4 text-rose-600" />
          <h2 className="text-sm sm:text-base font-bold text-stone-900 dark:text-stone-100">
            {t('kanaGuideTitle')}
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs leading-relaxed text-stone-600 dark:text-stone-300">
          <div className="p-3.5 rounded-xl bg-stone-50 dark:bg-stone-950/70 border border-stone-200/70 dark:border-stone-800/80">
            <div className="font-bold text-rose-600 dark:text-rose-400 font-jp text-sm mb-1">
              {t('kanaGuide1Title')}
            </div>
            <p>
              {t('kanaGuide1Desc')}
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-stone-50 dark:bg-stone-950/70 border border-stone-200/70 dark:border-stone-800/80">
            <div className="font-bold text-sky-600 dark:text-sky-400 font-jp text-sm mb-1">
              {t('kanaGuide2Title')}
            </div>
            <p>
              {t('kanaGuide2Desc')}
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-stone-50 dark:bg-stone-950/70 border border-stone-200/70 dark:border-stone-800/80">
            <div className="font-bold text-emerald-600 dark:text-emerald-400 font-jp text-sm mb-1">
              {t('kanaGuide3Title')}
            </div>
            <p>
              {t('kanaGuide3Desc')}
            </p>
          </div>
        </div>
      </div>

      {/* Main Switcher: Hiragana vs Katakana */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Toggle Pills */}
        <div className="flex items-center p-1 bg-stone-200/70 dark:bg-stone-800 rounded-xl">
          <button
            onClick={() => setActiveType('hiragana')}
            className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all ${
              activeType === 'hiragana'
                ? 'bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-xs'
                : 'text-stone-600 dark:text-stone-400 hover:text-stone-900'
            }`}
          >
            {t('btnTabHiragana')}
          </button>
          <button
            onClick={() => setActiveType('katakana')}
            className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all ${
              activeType === 'katakana'
                ? 'bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-xs'
                : 'text-stone-600 dark:text-stone-400 hover:text-stone-900'
            }`}
          >
            {t('btnTabKatakana')}
          </button>
        </div>

        {/* Row Selector Filter */}
        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          <span className="text-xs text-stone-400 font-medium shrink-0">{t('rowFilter')}</span>
          <select
            value={activeRow}
            onChange={(e) => setActiveRow(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-xs text-stone-800 dark:text-stone-200 focus:outline-none focus:ring-2 focus:ring-rose-500/30"
          >
            {Object.entries(rowLabels).map(([key, label]) => (
              <option key={key} value={key}>
                {key === 'all' ? t('rowAll') : label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Kana Interactive Grid */}
      <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8 gap-3 sm:gap-4">
        {filteredKana.map((item) => {
          const progress = getKanaProgress(item);
          return (
            <div
              key={item.kana}
              onClick={() => {
                playJapaneseSpeech(item.kana);
                setKanaModalTab('overview');
                setSelectedKana(item);
              }}
              className="group cursor-pointer bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 hover:border-rose-300 dark:hover:border-rose-900/60 rounded-2xl p-3.5 transition-all duration-200 hover:-translate-y-0.5 shadow-xs hover:shadow flex flex-col items-center justify-between text-center select-none"
            >
              <div className="w-full flex items-center justify-between text-[10px] text-stone-400">
                <span className="font-mono uppercase font-bold text-rose-600 dark:text-rose-400">
                  {item.romaji}
                </span>
                <Volume2 className="w-3 h-3 text-stone-300 group-hover:text-rose-600 transition-colors" />
              </div>

              <div className="text-4xl sm:text-5xl font-bold font-jp text-stone-900 dark:text-stone-100 my-2 group-hover:scale-105 transition-transform">
                {item.kana}
              </div>

              <div className="text-[11px] text-stone-500 dark:text-stone-400 truncate w-full font-sans">
                {lang === 'uk' && item.soundExampleUk ? item.soundExampleUk : item.soundExample}
              </div>

              {/* Compact Study & Writing Progress Indicators */}
              <div className="w-full mt-2.5 pt-2 border-t border-stone-100 dark:border-stone-800/80 flex items-center justify-between gap-1 text-[10px] tabular-nums">
                <span
                  className={`inline-flex items-center gap-0.5 ${
                    progress.studyPercent === 100
                      ? 'text-emerald-600 dark:text-emerald-400 font-medium'
                      : progress.studyPercent > 0
                        ? 'text-stone-700 dark:text-stone-300 font-medium'
                        : 'text-stone-400 dark:text-stone-600'
                  }`}
                  title={lang === 'uk' ? 'Прогрес вивчення' : 'Study progress'}
                >
                  <BookOpen className="w-2.5 h-2.5 shrink-0" />
                  <span>{progress.studyPercent}%</span>
                </span>
                <span
                  className={`inline-flex items-center gap-0.5 ${
                    progress.writingPercent === 100
                      ? 'text-emerald-600 dark:text-emerald-400 font-medium'
                      : progress.writingPercent > 0
                        ? 'text-rose-600 dark:text-rose-400 font-medium'
                        : 'text-stone-400 dark:text-stone-600'
                  }`}
                  title={lang === 'uk' ? 'Прогрес написання' : 'Writing progress'}
                >
                  <PenTool className="w-2.5 h-2.5 shrink-0" />
                  <span>{progress.writingPercent}%</span>
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Kana Detail Modal with Overview & Writing Practice Canvas */}
      {selectedKana && (() => {
        const progress = getKanaProgress(selectedKana);
        return (
          <div 
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in"
            onClick={() => setSelectedKana(null)}
          >
            <div 
              className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl w-full max-w-md max-h-[92vh] overflow-y-auto p-6 sm:p-7 shadow-2xl animate-in zoom-in-95"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-3 border-b border-stone-200 dark:border-stone-800">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold uppercase text-rose-600 dark:text-rose-400">
                    {selectedKana.type} · {selectedKana.romaji}
                  </span>
                </div>
                <button
                  onClick={() => setSelectedKana(null)}
                  className="text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Compact Progress Row + Overview / Canvas Switcher */}
              <div className="flex items-center justify-between gap-2 pt-3 pb-2 text-[11px] tabular-nums text-stone-500 dark:text-stone-400">
                <span className="inline-flex items-center gap-1">
                  <BookOpen className="w-3 h-3" />
                  <span>{lang === 'uk' ? 'Вивчення' : 'Study'}: {progress.studyPercent}%</span>
                </span>
                <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400 font-medium">
                  <PenTool className="w-3 h-3" />
                  <span>{lang === 'uk' ? 'Написання' : 'Writing'}: {progress.writingPercent}%</span>
                </span>
              </div>

              <div className="flex items-center gap-1 p-1 bg-stone-100 dark:bg-stone-800 rounded-xl mt-1 mb-4">
                <button
                  type="button"
                  onClick={() => setKanaModalTab('overview')}
                  className={`flex-1 py-1.5 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    kanaModalTab === 'overview'
                      ? 'bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-xs'
                      : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                  <span>{lang === 'uk' ? 'Огляд' : 'Overview'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setKanaModalTab('canvas')}
                  className={`flex-1 py-1.5 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    kanaModalTab === 'canvas'
                      ? 'bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-xs'
                      : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
                  }`}
                >
                  <PenTool className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                  <span>{lang === 'uk' ? 'Малювання' : 'Practice Pad'}</span>
                </button>
              </div>

              {kanaModalTab === 'overview' ? (
                <>
                  <div className="flex flex-col items-center justify-center py-4 text-center">
                    <div className="text-7xl font-bold font-jp text-stone-900 dark:text-stone-100 mb-2">
                      {selectedKana.kana}
                    </div>
                    <div className="text-xl font-bold text-stone-900 dark:text-stone-100 font-mono">
                      /{selectedKana.romaji}/
                    </div>
                    <div className="text-xs text-stone-500 dark:text-stone-400 mt-1">
                      {lang === 'uk' && selectedKana.soundExampleUk 
                        ? selectedKana.soundExampleUk 
                        : `Sound: ${selectedKana.soundExample}`}
                    </div>

                    <button
                      type="button"
                      onClick={() => playJapaneseSpeech(selectedKana.kana)}
                      className="mt-4 px-4 py-2 bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 text-rose-700 dark:text-rose-300 rounded-full text-xs font-semibold flex items-center gap-2 border border-rose-200 dark:border-rose-900/50 cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                      <span>{t('hearPronunciation')}</span>
                    </button>
                  </div>

                  {/* Mnemonic Memory Hook */}
                  <div className="bg-stone-50 dark:bg-stone-950/60 p-4 rounded-xl border border-stone-200 dark:border-stone-800 text-xs space-y-1 mb-4">
                    <span className="font-bold text-stone-800 dark:text-stone-200 block">
                      {t('visualHook')}
                    </span>
                    <p className="text-stone-600 dark:text-stone-400 leading-relaxed">
                      {lang === 'uk' && selectedKana.mnemonicUk 
                        ? selectedKana.mnemonicUk 
                        : selectedKana.mnemonic}
                    </p>
                  </div>

                  {/* Example Word */}
                  {selectedKana.exampleWord && (
                    <div className="p-3.5 rounded-xl border border-stone-200 dark:border-stone-800 flex items-center justify-between text-xs">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-stone-400 block mb-0.5">
                          {t('exampleWordLabel')}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-base font-bold font-jp text-stone-900 dark:text-stone-100">
                            {selectedKana.exampleWord.jp}
                          </span>
                          <span className="text-stone-500 font-mono">
                            ({selectedKana.exampleWord.romaji})
                          </span>
                          <span className="text-stone-700 dark:text-stone-300">
                            = {lang === 'uk' && selectedKana.exampleWord.meaningUk 
                                ? selectedKana.exampleWord.meaningUk 
                                : selectedKana.exampleWord.meaning}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => playJapaneseSpeech(selectedKana.exampleWord!.jp)}
                        className="p-1.5 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 cursor-pointer"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <div className="py-2">
                  <WritingCanvasPad
                    character={selectedKana.kana}
                    writingMastery={progress.writingMastery}
                    writingReviewsCount={progress.writingReviewsCount}
                    onCompleteWriting={(ratedMastery) =>
                      onRecordWritingPractice(selectedKana.kana, selectedKana.type, ratedMastery)
                    }
                    onNextCharacter={
                      filteredKana.length > 1
                        ? () => {
                            const idx = filteredKana.findIndex(
                              (k) => k.kana === selectedKana.kana
                            );
                            const nextIdx =
                              idx >= 0 ? (idx + 1) % filteredKana.length : 0;
                            setSelectedKana(filteredKana[nextIdx]);
                          }
                        : undefined
                    }
                    lang={lang}
                  />
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {/* 2-Min Kana Quick Quiz Modal */}
      {isQuizActive && quizQuestions.length > 0 && (
        <div 
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in"
          onClick={() => setIsQuizActive(false)}
        >
          <div 
            className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl w-full max-w-md p-6 sm:p-8 shadow-2xl animate-in zoom-in-95"
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-stone-200 dark:border-stone-800 mb-6">
              <span className="text-xs font-mono font-bold uppercase text-amber-600 dark:text-amber-400">
                {t('quizTitle')} {quizQuestionIndex + 1} / {quizQuestions.length}
              </span>
              <button
                onClick={() => setIsQuizActive(false)}
                className="text-stone-400 hover:text-stone-900 dark:hover:text-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Question Prompt */}
            {quizQuestionIndex < quizQuestions.length ? (
              <div>
                {(() => {
                  const currentQ = quizQuestions[quizQuestionIndex];
                  const hasAnswered = currentQ.answered !== null;

                  return (
                    <>
                      <div className="text-center py-4">
                        <div className="text-6xl font-bold font-jp text-stone-900 dark:text-stone-100 mb-2">
                          {currentQ.kana.kana}
                        </div>
                        <p className="text-xs text-stone-500 dark:text-stone-400">
                          {t('quizPrompt')}
                        </p>
                      </div>

                      {/* 4 Choices */}
                      <div className="grid grid-cols-2 gap-3 my-6">
                        {currentQ.options.map((opt) => {
                          const isPicked = currentQ.answered === opt;
                          const isCorrect = opt === currentQ.kana.romaji;
                          let btnStyle = 'border-stone-200 dark:border-stone-800 hover:border-stone-400 bg-stone-50 dark:bg-stone-950 text-stone-800 dark:text-stone-200';

                          if (hasAnswered) {
                            if (isCorrect) {
                              btnStyle = 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 font-bold';
                            } else if (isPicked) {
                              btnStyle = 'border-rose-500 bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300';
                            }
                          }

                          return (
                            <button
                              key={opt}
                              onClick={() => handleQuizAnswer(opt)}
                              disabled={hasAnswered}
                              className={`py-3 px-4 rounded-xl border text-sm font-mono font-semibold transition-all ${btnStyle}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>

                      {/* Feedback banner */}
                      {hasAnswered && (
                        <div className="space-y-4">
                          <div className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                            currentQ.answered === currentQ.kana.romaji
                              ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                              : 'bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300'
                          }`}>
                            {currentQ.answered === currentQ.kana.romaji ? (
                              <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                            ) : (
                              <X className="w-4 h-4 text-rose-600 shrink-0" />
                            )}
                            <div>
                              <span className="font-bold">
                                {currentQ.answered === currentQ.kana.romaji ? `${t('quizCorrect')} ` : `${t('quizIncorrect')} `}
                              </span>
                              "{currentQ.kana.kana}" → "{currentQ.kana.romaji}" (
                              {lang === 'uk' && currentQ.kana.soundExampleUk 
                                ? currentQ.kana.soundExampleUk 
                                : currentQ.kana.soundExample}
                              ).
                            </div>
                          </div>

                          <button
                            onClick={hasAnswered && quizQuestionIndex + 1 < quizQuestions.length ? nextQuizQuestion : () => setIsQuizActive(false)}
                            className="w-full py-2.5 bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900 rounded-xl text-xs font-semibold"
                          >
                            {quizQuestionIndex + 1 < quizQuestions.length 
                              ? t('btnNextQuestion') 
                              : `${t('btnFinishQuiz')} (${quizScore} / ${quizQuestions.length})`}
                          </button>
                        </div>
                      )}
                    </>
                  );
                })()}
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
};
