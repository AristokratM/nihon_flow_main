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
  Info,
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

  const filteredKana =
    activeRow === 'all'
      ? currentDataset
      : currentDataset.filter(
          (k) =>
            k.row === activeRow ||
            (activeRow === 'w' && (k.row === 'w' || k.row === 'special'))
        );

  // Launch a 5-question quick quiz
  const startQuiz = () => {
    const shuffled = [...currentDataset].sort(() => Math.random() - 0.5);
    const questions = shuffled.slice(0, 5).map((targetKana) => {
      const otherOptions = currentDataset
        .filter((k) => k.romaji !== targetKana.romaji)
        .map((k) => k.romaji)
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
    if (currentQ.answered) return;

    const isCorrect = option === currentQ.kana.romaji;
    if (isCorrect) {
      setQuizScore((prev) => prev + 1);
    }

    const { studyMastery } = getKanaProgress(currentQ.kana);
    const nextStudyMastery: MasteryLevel = isCorrect
      ? (Math.min(3, studyMastery + 1) as MasteryLevel)
      : (Math.max(1, studyMastery) as MasteryLevel);
    onRecordCharacterStudy(currentQ.kana.kana, nextStudyMastery);

    const updated = [...quizQuestions];
    updated[quizQuestionIndex].answered = option;
    setQuizQuestions(updated);

    playJapaneseSpeech(currentQ.kana.kana);
  };

  const nextQuizQuestion = () => {
    if (quizQuestionIndex + 1 < quizQuestions.length) {
      setQuizQuestionIndex((prev) => prev + 1);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8 animate-in fade-in duration-200">
      {/* Beginner Welcome Banner */}
      <div className="bg-white border border-[#E2E8E4] rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8F3EC] text-[#2D7A4E] border border-[#C5DFD0] text-xs font-semibold tracking-wide">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t('kanaBadge')}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#1F2924] font-jp tracking-tight">
              {t('kanaTitle')}
            </h1>
            <p className="text-sm text-[#5C6B63] leading-relaxed">
              {t('kanaDesc')}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 w-full md:w-auto shrink-0">
            <button
              onClick={() => onStartBeginnerDeck('deck-zero-survival')}
              className="px-4 py-2.5 bg-[#2D7A4E] hover:bg-[#23613D] text-white rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 shadow-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>{t('step2Action')}</span>
            </button>
            <button
              onClick={startQuiz}
              className="px-4 py-2.5 bg-white hover:bg-[#F4F7F5] border border-[#E2E8E4] text-[#1F2924] rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer"
            >
              <HelpCircle className="w-4 h-4 text-[#92620A]" />
              <span>{t('btnTakeQuiz')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* "How Japanese Writing Works in 2 Minutes" Visual Guide */}
      <div className="bg-white border border-[#E2E8E4] rounded-2xl p-5 sm:p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <Info className="w-4 h-4 text-[#2D7A4E]" />
          <h2 className="text-sm sm:text-base font-bold text-[#1F2924]">
            {t('kanaGuideTitle')}
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs leading-relaxed text-[#5C6B63]">
          <div className="p-4 rounded-xl bg-[#F4F7F5] border border-[#E2E8E4]">
            <div className="font-bold text-[#2D7A4E] font-jp text-sm mb-1">
              {t('kanaGuide1Title')}
            </div>
            <p>{t('kanaGuide1Desc')}</p>
          </div>

          <div className="p-4 rounded-xl bg-[#F4F7F5] border border-[#E2E8E4]">
            <div className="font-bold text-[#2D8A78] font-jp text-sm mb-1">
              {t('kanaGuide2Title')}
            </div>
            <p>{t('kanaGuide2Desc')}</p>
          </div>

          <div className="p-4 rounded-xl bg-[#F4F7F5] border border-[#E2E8E4]">
            <div className="font-bold text-[#92620A] font-jp text-sm mb-1">
              {t('kanaGuide3Title')}
            </div>
            <p>{t('kanaGuide3Desc')}</p>
          </div>
        </div>
      </div>

      {/* Main Switcher: Hiragana vs Katakana */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Toggle Control */}
        <div className="flex items-center p-1 bg-[#E8EEEA] border border-[#E2E8E4] rounded-xl">
          <button
            onClick={() => setActiveType('hiragana')}
            className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all duration-200 cursor-pointer ${
              activeType === 'hiragana'
                ? 'bg-white text-[#2D7A4E] shadow-xs'
                : 'text-[#5C6B63] hover:text-[#1F2924]'
            }`}
          >
            {t('btnTabHiragana')}
          </button>
          <button
            onClick={() => setActiveType('katakana')}
            className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all duration-200 cursor-pointer ${
              activeType === 'katakana'
                ? 'bg-white text-[#2D7A4E] shadow-xs'
                : 'text-[#5C6B63] hover:text-[#1F2924]'
            }`}
          >
            {t('btnTabKatakana')}
          </button>
        </div>

        {/* Row Selector Filter */}
        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          <span className="text-xs text-[#5C6B63] font-medium shrink-0">{t('rowFilter')}</span>
          <select
            value={activeRow}
            onChange={(e) => setActiveRow(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-[#E2E8E4] bg-white text-xs text-[#1F2924] font-medium focus:outline-none focus:ring-2 focus:ring-[#2D7A4E]/25 focus:border-[#2D7A4E] transition-all duration-200"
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
              className="group cursor-pointer bg-white border border-[#E2E8E4] hover:border-[#2D7A4E]/50 rounded-2xl p-3.5 transition-all duration-200 hover:-translate-y-0.5 shadow-sm hover:shadow flex flex-col items-center justify-between text-center select-none"
            >
              <div className="w-full flex items-center justify-between text-[10px] text-[#5C6B63]">
                <span className="font-mono uppercase font-bold text-[#2D7A4E]">
                  {item.romaji}
                </span>
                <Volume2 className="w-3 h-3 text-[#9AA8A0] group-hover:text-[#2D7A4E] transition-colors" />
              </div>

              <div className="text-4xl sm:text-5xl font-bold font-jp text-[#1F2924] my-2 group-hover:text-[#2D7A4E] group-hover:scale-105 transition-all duration-200">
                {item.kana}
              </div>

              <div className="text-[11px] text-[#5C6B63] truncate w-full font-sans">
                {lang === 'uk' && item.soundExampleUk ? item.soundExampleUk : item.soundExample}
              </div>

              {/* Compact Study & Writing Progress Indicators */}
              <div className="w-full mt-2.5 pt-2 border-t border-[#EFF3F0] flex items-center justify-between gap-1 text-[10px] tabular-nums">
                <span
                  className={`inline-flex items-center gap-0.5 ${
                    progress.studyPercent === 100
                      ? 'text-[#2D7A4E] font-semibold'
                      : progress.studyPercent > 0
                        ? 'text-[#1F2924] font-medium'
                        : 'text-[#8C9B93]'
                  }`}
                  title={lang === 'uk' ? 'Прогрес вивчення' : 'Study progress'}
                >
                  <BookOpen className="w-2.5 h-2.5 shrink-0" />
                  <span>{progress.studyPercent}%</span>
                </span>
                <span
                  className={`inline-flex items-center gap-0.5 ${
                    progress.writingPercent === 100
                      ? 'text-[#2D7A4E] font-semibold'
                      : progress.writingPercent > 0
                        ? 'text-[#2D8A78] font-medium'
                        : 'text-[#8C9B93]'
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
      {selectedKana &&
        (() => {
          const progress = getKanaProgress(selectedKana);
          return (
            <div
              className="fixed inset-0 z-50 bg-[#1F2924]/45 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in"
              onClick={() => setSelectedKana(null)}
            >
              <div
                className="bg-white border border-[#E2E8E4] rounded-2xl w-full max-w-md max-h-[92vh] overflow-y-auto p-6 sm:p-7 shadow-xl animate-in zoom-in-95"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between pb-3 border-b border-[#E2E8E4]">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold uppercase text-[#2D7A4E]">
                      {selectedKana.type} · {selectedKana.romaji}
                    </span>
                  </div>
                  <button
                    onClick={() => setSelectedKana(null)}
                    className="p-1 text-[#5C6B63] hover:text-[#1F2924] rounded-lg hover:bg-[#F4F7F5] transition-colors cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Compact Progress Row + Overview / Canvas Switcher */}
                <div className="flex items-center justify-between gap-2 pt-3 pb-2 text-[11px] tabular-nums text-[#5C6B63]">
                  <span className="inline-flex items-center gap-1">
                    <BookOpen className="w-3 h-3" />
                    <span>
                      {lang === 'uk' ? 'Вивчення' : 'Study'}: {progress.studyPercent}%
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#2D7A4E] font-medium">
                    <PenTool className="w-3 h-3" />
                    <span>
                      {lang === 'uk' ? 'Написання' : 'Writing'}: {progress.writingPercent}%
                    </span>
                  </span>
                </div>

                <div className="flex items-center gap-1 p-1 bg-[#F4F7F5] border border-[#E2E8E4] rounded-xl mt-1 mb-4">
                  <button
                    type="button"
                    onClick={() => setKanaModalTab('overview')}
                    className={`flex-1 py-1.5 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all duration-200 cursor-pointer ${
                      kanaModalTab === 'overview'
                        ? 'bg-white text-[#1F2924] shadow-xs'
                        : 'text-[#5C6B63] hover:text-[#1F2924]'
                    }`}
                  >
                    <BookOpen className="w-3.5 h-3.5 text-[#2D7A4E]" />
                    <span>{lang === 'uk' ? 'Огляд' : 'Overview'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setKanaModalTab('canvas')}
                    className={`flex-1 py-1.5 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all duration-200 cursor-pointer ${
                      kanaModalTab === 'canvas'
                        ? 'bg-white text-[#1F2924] shadow-xs'
                        : 'text-[#5C6B63] hover:text-[#1F2924]'
                    }`}
                  >
                    <PenTool className="w-3.5 h-3.5 text-[#2D7A4E]" />
                    <span>{lang === 'uk' ? 'Малювання' : 'Practice Pad'}</span>
                  </button>
                </div>

                {kanaModalTab === 'overview' ? (
                  <>
                    <div className="flex flex-col items-center justify-center py-4 text-center">
                      <div className="text-7xl font-bold font-jp text-[#1F2924] mb-2">
                        {selectedKana.kana}
                      </div>
                      <div className="text-xl font-bold text-[#1F2924] font-mono">
                        /{selectedKana.romaji}/
                      </div>
                      <div className="text-xs text-[#5C6B63] mt-1">
                        {lang === 'uk' && selectedKana.soundExampleUk
                          ? selectedKana.soundExampleUk
                          : `Sound: ${selectedKana.soundExample}`}
                      </div>

                      <button
                        type="button"
                        onClick={() => playJapaneseSpeech(selectedKana.kana)}
                        className="mt-4 px-4 py-2 bg-[#E8F3EC] hover:bg-[#DCF0E3] text-[#2D7A4E] rounded-full text-xs font-semibold flex items-center gap-2 border border-[#C5DFD0] transition-colors cursor-pointer"
                      >
                        <Volume2 className="w-4 h-4 text-[#2D7A4E]" />
                        <span>{t('hearPronunciation')}</span>
                      </button>
                    </div>

                    {/* Mnemonic Memory Hook */}
                    <div className="bg-[#F4F7F5] p-4 rounded-xl border border-[#E2E8E4] text-xs space-y-1 mb-4">
                      <span className="font-bold text-[#1F2924] block">
                        {t('visualHook')}
                      </span>
                      <p className="text-[#5C6B63] leading-relaxed">
                        {lang === 'uk' && selectedKana.mnemonicUk
                          ? selectedKana.mnemonicUk
                          : selectedKana.mnemonic}
                      </p>
                    </div>

                    {/* Example Word */}
                    {selectedKana.exampleWord && (
                      <div className="p-3.5 rounded-xl border border-[#E2E8E4] bg-white flex items-center justify-between text-xs">
                        <div>
                          <span className="text-[10px] uppercase font-bold text-[#5C6B63] block mb-0.5">
                            {t('exampleWordLabel')}
                          </span>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-base font-bold font-jp text-[#1F2924]">
                              {selectedKana.exampleWord.jp}
                            </span>
                            <span className="text-[#5C6B63] font-mono">
                              ({selectedKana.exampleWord.romaji})
                            </span>
                            <span className="text-[#1F2924]">
                              ={' '}
                              {lang === 'uk' && selectedKana.exampleWord.meaningUk
                                ? selectedKana.exampleWord.meaningUk
                                : selectedKana.exampleWord.meaning}
                            </span>
                          </div>
                        </div>
                        <button
                          onClick={() => playJapaneseSpeech(selectedKana.exampleWord!.jp)}
                          className="p-1.5 text-[#5C6B63] hover:text-[#2D7A4E] rounded-lg hover:bg-[#F4F7F5] transition-colors cursor-pointer"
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
                              const nextIdx = idx >= 0 ? (idx + 1) % filteredKana.length : 0;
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
          className="fixed inset-0 z-50 bg-[#1F2924]/45 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in"
          onClick={() => setIsQuizActive(false)}
        >
          <div
            className="bg-white border border-[#E2E8E4] rounded-2xl w-full max-w-md p-6 sm:p-8 shadow-xl animate-in zoom-in-95"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8E4] mb-6">
              <span className="text-xs font-mono font-bold uppercase text-[#92620A] bg-[#F5E6C4] px-2.5 py-0.5 rounded-full">
                {t('quizTitle')} {quizQuestionIndex + 1} / {quizQuestions.length}
              </span>
              <button
                onClick={() => setIsQuizActive(false)}
                className="p-1 text-[#5C6B63] hover:text-[#1F2924] rounded-lg hover:bg-[#F4F7F5] transition-colors cursor-pointer"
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
                        <div className="text-6xl font-bold font-jp text-[#1F2924] mb-2">
                          {currentQ.kana.kana}
                        </div>
                        <p className="text-xs text-[#5C6B63]">
                          {t('quizPrompt')}
                        </p>
                      </div>

                      {/* 4 Choices */}
                      <div className="grid grid-cols-2 gap-3 my-6">
                        {currentQ.options.map((opt) => {
                          const isPicked = currentQ.answered === opt;
                          const isCorrect = opt === currentQ.kana.romaji;
                          let btnStyle =
                            'border-[#E2E8E4] hover:border-[#2D7A4E]/60 bg-[#F4F7F5] hover:bg-white text-[#1F2924]';

                          if (hasAnswered) {
                            if (isCorrect) {
                              btnStyle =
                                'border-[#42A86E] bg-[#EDF8F1] text-[#236E44] font-bold';
                            } else if (isPicked) {
                              btnStyle =
                                'border-[#D94B3D] bg-[#FDF2F0] text-[#B5372B]';
                            }
                          }

                          return (
                            <button
                              key={opt}
                              onClick={() => handleQuizAnswer(opt)}
                              disabled={hasAnswered}
                              className={`py-3 px-4 rounded-xl border text-sm font-mono font-semibold transition-all duration-200 cursor-pointer disabled:cursor-default ${btnStyle}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>

                      {/* Feedback banner */}
                      {hasAnswered && (
                        <div className="space-y-4">
                          <div
                            className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
                              currentQ.answered === currentQ.kana.romaji
                                ? 'bg-[#EDF8F1] border-[#BFE5CE] text-[#236E44]'
                                : 'bg-[#FDF2F0] border-[#F2C9C4] text-[#B5372B]'
                            }`}
                          >
                            {currentQ.answered === currentQ.kana.romaji ? (
                              <Check className="w-4 h-4 text-[#42A86E] shrink-0" />
                            ) : (
                              <X className="w-4 h-4 text-[#D94B3D] shrink-0" />
                            )}
                            <div>
                              <span className="font-bold">
                                {currentQ.answered === currentQ.kana.romaji
                                  ? `${t('quizCorrect')} `
                                  : `${t('quizIncorrect')} `}
                              </span>
                              "{currentQ.kana.kana}" → "{currentQ.kana.romaji}" (
                              {lang === 'uk' && currentQ.kana.soundExampleUk
                                ? currentQ.kana.soundExampleUk
                                : currentQ.kana.soundExample}
                              ).
                            </div>
                          </div>

                          <button
                            onClick={
                              hasAnswered && quizQuestionIndex + 1 < quizQuestions.length
                                ? nextQuizQuestion
                                : () => setIsQuizActive(false)
                            }
                            className="w-full py-2.5 bg-[#2D7A4E] hover:bg-[#23613D] text-white rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer"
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
