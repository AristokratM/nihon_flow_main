import React, { useState, useEffect, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { 
  RotateCw, 
  Volume2, 
  Check, 
  ArrowLeft, 
  Eye, 
  EyeOff, 
  Shuffle, 
  Sparkles, 
  CheckCircle2, 
  RotateCcw,
  Zap,
  HelpCircle,
  Keyboard
} from 'lucide-react';
import { AppLanguage, Deck, Flashcard, MasteryLevel, SrsRating, SrsScheduleUpdate } from '../types';
import { playJapaneseSpeech } from '../utils/audio';
import { useTranslation } from '../utils/i18n';
import {
  calculateNextSrs,
  DIFFICULT_WORDS_DECK_ID,
  getDifficultCards,
  getDueCards,
  SRS_DAILY_REVIEW_DECK_ID,
} from '../utils/srs';

interface FlashcardStudyViewProps {
  deck: Deck;
  allCards: Flashcard[];
  onUpdateCardMastery: (
    cardId: string,
    newMastery: MasteryLevel,
    srs?: SrsScheduleUpdate
  ) => void;
  onExit: () => void;
  lang: AppLanguage;
}

export const FlashcardStudyView: React.FC<FlashcardStudyViewProps> = ({
  deck,
  allCards,
  onUpdateCardMastery,
  onExit,
  lang,
}) => {
  const { t } = useTranslation(lang);
  const isSrsSession = deck.id === SRS_DAILY_REVIEW_DECK_ID;
  const isDifficultSession = deck.id === DIFFICULT_WORDS_DECK_ID;

  const buildSessionCards = useCallback(() => {
    if (isSrsSession) {
      return getDueCards(allCards);
    }
    if (isDifficultSession) {
      return getDifficultCards(allCards);
    }
    const deckCards = allCards.filter(c => c.deckId === deck.id);
    return deckCards.length > 0 ? [...deckCards] : [...allCards.slice(0, 10)];
  }, [allCards, deck.id, isSrsSession, isDifficultSession]);

  const [studyCards, setStudyCards] = useState<Flashcard[]>(() => buildSessionCards());

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showFurigana, setShowFurigana] = useState(true);
  const [showRomaji, setShowRomaji] = useState(true);
  const [isCompleted, setIsCompleted] = useState(false);
  const [sessionResults, setSessionResults] = useState<{
    againCount: number;
    goodCount: number;
    easyCount: number;
    missedCards: Flashcard[];
  }>({
    againCount: 0,
    goodCount: 0,
    easyCount: 0,
    missedCards: [],
  });
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  const currentCard = studyCards[currentIndex];

  // Auto-play audio on front card appear (optional, user can trigger)
  const handlePlayWordAudio = useCallback(async (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!currentCard) return;
    setIsPlayingAudio(true);
    await playJapaneseSpeech(currentCard.reading || currentCard.japanese);
    setIsPlayingAudio(false);
  }, [currentCard]);

  const handlePlaySentenceAudio = useCallback(async (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!currentCard?.exampleJp) return;
    setIsPlayingAudio(true);
    await playJapaneseSpeech(currentCard.exampleJp, 0.8);
    setIsPlayingAudio(false);
  }, [currentCard]);

  // Flip card
  const handleFlip = useCallback(() => {
    setIsFlipped(prev => !prev);
  }, []);

  // Rate card: 'again' | 'good' | 'easy' with simplified SM-2 SRS scheduling
  const handleRate = useCallback((rating: SrsRating) => {
    if (!currentCard) return;

    let nextMastery: MasteryLevel = currentCard.mastery;
    const isAgain = rating === 'again';
    const srsResult = calculateNextSrs(currentCard, rating);

    if (rating === 'again') {
      nextMastery = 1; // Mark as learning
      setSessionResults(prev => ({
        ...prev,
        againCount: prev.againCount + 1,
        missedCards: prev.missedCards.some(c => c.id === currentCard.id) 
          ? prev.missedCards 
          : [...prev.missedCards, currentCard],
      }));
    } else if (rating === 'good') {
      nextMastery = Math.min(3, Math.max(1, currentCard.mastery + 1)) as MasteryLevel;
      setSessionResults(prev => ({ ...prev, goodCount: prev.goodCount + 1 }));
    } else if (rating === 'easy') {
      nextMastery = 3; // Mastered!
      setSessionResults(prev => ({ ...prev, easyCount: prev.easyCount + 1 }));
    }

    const srsUpdate: SrsScheduleUpdate = {
      intervalDays: srsResult.intervalDays,
      easeFactor: srsResult.easeFactor,
      nextReviewAt: srsResult.nextReviewAt,
    };

    onUpdateCardMastery(currentCard.id, nextMastery, srsUpdate);

    // If "Again", re-insert the updated card at the end of the study queue so user gets another chance
    const nextQueueLength = isAgain ? studyCards.length + 1 : studyCards.length;
    if (isAgain) {
      const requeuedCard: Flashcard = {
        ...currentCard,
        mastery: nextMastery,
        reviewsCount: currentCard.reviewsCount + 1,
        intervalDays: srsUpdate.intervalDays,
        easeFactor: srsUpdate.easeFactor,
        nextReviewAt: srsUpdate.nextReviewAt,
      };
      setStudyCards(prev => [...prev, requeuedCard]);
    }

    // Move to next card or complete
    if (currentIndex + 1 < nextQueueLength) {
      setIsFlipped(false);
      setCurrentIndex(prev => prev + 1);
    } else {
      setIsCompleted(true);
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#e11d48', '#f43f5e', '#fda4af', '#f59e0b', '#10b981'],
        });
      } catch (err) {
        // ignore if unavailable
      }
    }
  }, [currentCard, currentIndex, studyCards.length, onUpdateCardMastery]);

  // Keyboard shortcut listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if user is typing in an input
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) {
        return;
      }

      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        handleFlip();
      } else if (e.key === '1') {
        if (isFlipped) handleRate('again');
      } else if (e.key === '2') {
        if (isFlipped) handleRate('good');
      } else if (e.key === '3') {
        if (isFlipped) handleRate('easy');
      } else if (e.key === 'a' || e.key === 'A') {
        handlePlayWordAudio();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleFlip, handleRate, handlePlayWordAudio, isFlipped]);

  // Shuffle deck
  const handleShuffle = () => {
    const shuffled = [...studyCards].sort(() => Math.random() - 0.5);
    setStudyCards(shuffled);
    setCurrentIndex(0);
    setIsFlipped(false);
  };

  // Restart session
  const handleRestart = (onlyMissed = false) => {
    if (onlyMissed && sessionResults.missedCards.length > 0) {
      setStudyCards([...sessionResults.missedCards]);
    } else {
      setStudyCards(buildSessionCards());
    }
    setCurrentIndex(0);
    setIsFlipped(false);
    setIsCompleted(false);
    setSessionResults({
      againCount: 0,
      goodCount: 0,
      easyCount: 0,
      missedCards: [],
    });
  };

  if (!currentCard && !isCompleted) {
    return (
      <div className="max-w-xl mx-auto py-16 px-4 text-center space-y-4">
        <p className="text-stone-600 dark:text-stone-400">
          {isSrsSession
            ? lang === 'uk'
              ? 'На сьогодні всі картки вже повторено!'
              : 'All due cards for today are completed!'
            : isDifficultSession
              ? lang === 'uk'
                ? 'Немає складних слів — чудова робота!'
                : 'No difficult words — great job!'
              : lang === 'uk'
                ? 'У цій колоді поки немає карток.'
                : 'No cards found in this deck.'}
        </p>
        <button
          onClick={onExit}
          className="px-5 py-2.5 bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900 rounded-xl text-sm font-medium cursor-pointer"
        >
          {t('btnBackToDecks')}
        </button>
      </div>
    );
  }

  // Completion Screen
  if (isCompleted) {
    const totalDone = studyCards.length;
    const masterySuccessRate = totalDone > 0 
      ? Math.round(((sessionResults.goodCount + sessionResults.easyCount) / (sessionResults.againCount + sessionResults.goodCount + sessionResults.easyCount)) * 100)
      : 100;

    return (
      <div className="max-w-xl mx-auto py-12 px-4 animate-in fade-in duration-300">
        <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-8 shadow-sm text-center">
          <div className="w-16 h-16 bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Sparkles className="w-8 h-8" />
          </div>

          <span className="text-xs font-semibold text-rose-600 dark:text-rose-400 tracking-wider uppercase font-mono">
            {t('sessionComplete')}
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-100 mt-1 mb-2 font-jp">
            お疲れ様でした！ (Otsukaresama)
          </h2>
          <p className="text-stone-600 dark:text-stone-400 text-sm max-w-md mx-auto mb-8">
            {t('sessionCompletedMsg')} <span className="font-semibold text-stone-900 dark:text-stone-100">{totalDone}</span> {t('statCards')} {deck.titleUk && lang === 'uk' ? deck.titleUk : deck.title}.
          </p>

          {/* Stats Breakdown */}
          <div className="grid grid-cols-3 gap-3 p-4 bg-stone-50 dark:bg-stone-950/60 rounded-xl border border-stone-200 dark:border-stone-800/80 mb-8">
            <div>
              <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                {sessionResults.goodCount + sessionResults.easyCount}
              </div>
              <div className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">{t('sessionRemembered')}</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-rose-600 dark:text-rose-400 tabular-nums">
                {sessionResults.againCount}
              </div>
              <div className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">{t('sessionNeedReview')}</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-stone-900 dark:text-stone-100 tabular-nums">
                {masterySuccessRate}%
              </div>
              <div className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">{t('sessionAccuracy')}</div>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            {sessionResults.missedCards.length > 0 && (
              <button
                onClick={() => handleRestart(true)}
                className="w-full sm:w-auto px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-sm font-medium transition-colors shadow-xs flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{t('btnDrillMissed')} ({sessionResults.missedCards.length})</span>
              </button>
            )}
            <button
              onClick={() => handleRestart(false)}
              className="w-full sm:w-auto px-5 py-2.5 bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-750 text-stone-900 dark:text-stone-100 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2"
            >
              <RotateCw className="w-4 h-4" />
              <span>{t('btnRestartDeck')}</span>
            </button>
            <button
              onClick={onExit}
              className="w-full sm:w-auto px-5 py-2.5 border border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 rounded-lg text-sm font-medium transition-colors"
            >
              {t('btnBackToDecks')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const progressPercent = Math.round(((currentIndex + 1) / studyCards.length) * 100);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 animate-in fade-in duration-200">
      {/* Top Session Bar */}
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-stone-200 dark:border-stone-800">
        <button
          onClick={onExit}
          className="flex items-center gap-2 text-xs sm:text-sm font-medium text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t('btnExit')}</span>
        </button>

        <div className="flex items-center gap-2 text-xs sm:text-sm text-stone-500 dark:text-stone-400">
          <span className="font-semibold text-stone-900 dark:text-stone-100">
            {lang === 'uk' && deck.titleUk ? deck.titleUk : deck.title}
          </span>
          <span>·</span>
          <span className="tabular-nums font-mono font-medium text-stone-900 dark:text-stone-100">
            {currentIndex + 1} / {studyCards.length}
          </span>
        </div>

        {/* Toolbar controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowFurigana(!showFurigana)}
            title={showFurigana ? 'Hide Furigana' : 'Show Furigana'}
            className={`p-1.5 rounded-md text-xs flex items-center gap-1 transition-colors ${
              showFurigana 
                ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300' 
                : 'text-stone-500 hover:text-stone-800 dark:hover:text-stone-200'
            }`}
          >
            {showFurigana ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline text-[11px]">{t('btnFurigana')}</span>
          </button>

          <button
            onClick={() => setShowRomaji(!showRomaji)}
            title={showRomaji ? 'Hide Romaji' : 'Show Romaji'}
            className={`px-2 py-1 rounded-md text-[11px] font-medium transition-colors ${
              showRomaji 
                ? 'bg-stone-200 text-stone-900 dark:bg-stone-800 dark:text-stone-100' 
                : 'text-stone-500 hover:text-stone-800 dark:hover:text-stone-200'
            }`}
          >
            {t('btnRomaji')}
          </button>

          <button
            onClick={handleShuffle}
            title={t('btnShuffle')}
            className="p-1.5 text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 rounded-md hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
          >
            <Shuffle className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-1.5 bg-stone-200 dark:bg-stone-800 rounded-full overflow-hidden mb-6">
        <div 
          className="h-full bg-rose-600 dark:bg-rose-500 transition-all duration-300 ease-out"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* 3D Flashcard Container */}
      <div className="perspective-1000 w-full mb-6">
        <div
          onClick={handleFlip}
          className={`relative w-full min-h-[380px] sm:min-h-[420px] cursor-pointer rounded-2xl transition-transform-600 transform-style-preserve-3d shadow-md hover:shadow-lg select-none border border-stone-200/80 dark:border-stone-800 ${
            isFlipped ? 'rotate-y-180' : ''
          }`}
          role="button"
          tabIndex={0}
          aria-label="Flashcard. Click or press Space to flip."
        >
          {/* ================= FRONT SIDE ================= */}
          <div className="absolute inset-0 w-full h-full backface-hidden rounded-2xl bg-white dark:bg-stone-900 p-6 sm:p-8 flex flex-col justify-between">
            {/* Header badges */}
            <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400">
              <div className="flex items-center gap-2">
                <span className={`font-semibold uppercase tracking-wider font-mono ${
                  currentCard.jlpt === 'Zero' 
                    ? 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 rounded-md border border-amber-200 dark:border-amber-900/40 text-[10px]' 
                    : 'text-rose-600 dark:text-rose-400'
                }`}>
                  {currentCard.jlpt === 'Zero' ? 'Zero Level' : currentCard.jlpt}
                </span>
                <span>·</span>
                <span>{lang === 'uk' && currentCard.partOfSpeechUk ? currentCard.partOfSpeechUk : currentCard.partOfSpeech}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-stone-400 dark:text-stone-500">{t('cardMastery')}:</span>
                <div className="flex gap-1">
                  {[1, 2, 3].map(lvl => (
                    <div 
                      key={lvl}
                      className={`w-2 h-2 rounded-full ${
                        currentCard.mastery >= lvl
                          ? 'bg-rose-600 dark:bg-rose-500' 
                          : 'bg-stone-200 dark:bg-stone-700'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Central Japanese Content */}
            <div className="flex-1 flex flex-col items-center justify-center py-6 text-center">
              {/* Furigana */}
              <div 
                className={`text-sm sm:text-base text-stone-500 dark:text-stone-400 font-jp tracking-wider mb-1 transition-opacity ${
                  showFurigana ? 'opacity-100' : 'opacity-0'
                }`}
              >
                {currentCard.reading}
              </div>

              {/* Kanji / Word */}
              <div className="text-5xl sm:text-7xl font-bold font-jp text-stone-900 dark:text-stone-100 tracking-tight my-2">
                {currentCard.japanese}
              </div>

              {/* Romaji Sound Guide */}
              {showRomaji && (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 rounded-full text-xs font-mono mt-1">
                  <span className="text-stone-400 font-sans">{t('sayPrompt')}</span>
                  <span className="font-semibold text-rose-600 dark:text-rose-400">"{currentCard.romaji}"</span>
                </div>
              )}

              {/* Voice Pronounce Button */}
              <button
                type="button"
                onClick={handlePlayWordAudio}
                className={`mt-4 px-3 py-1.5 rounded-full text-xs font-medium inline-flex items-center gap-1.5 transition-colors border ${
                  isPlayingAudio
                    ? 'bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-950 dark:text-rose-200'
                    : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100 dark:bg-stone-800/80 dark:text-stone-300 dark:border-stone-700'
                }`}
                title="Pronounce with native voice (shortcut: A)"
              >
                <Volume2 className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                <span>{t('btnListenVoice')}</span>
              </button>
            </div>

            {/* Bottom Flip Hint */}
            <div className="flex items-center justify-between text-[11px] text-stone-400 dark:text-stone-500 pt-3 border-t border-stone-100 dark:border-stone-800/80">
              <span className="flex items-center gap-1">
                <Keyboard className="w-3 h-3" />
                <span>{t('flipHint')}</span>
              </span>
              <span className="flex items-center gap-1 text-stone-500 dark:text-stone-400">
                <RotateCw className="w-3 h-3" />
                <span>{t('flipCard')}</span>
              </span>
            </div>
          </div>

          {/* ================= BACK SIDE ================= */}
          <div className="absolute inset-0 w-full h-full backface-hidden rotate-y-180 rounded-2xl bg-white dark:bg-stone-900 p-6 sm:p-8 flex flex-col justify-between border-t-2 border-t-rose-600 dark:border-t-rose-500">
            {/* Top info */}
            <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400 pb-2 border-b border-stone-100 dark:border-stone-800">
              <div className="flex items-center gap-2">
                <span className="font-bold text-base font-jp text-stone-900 dark:text-stone-100">
                  {currentCard.japanese}
                </span>
                <span className="text-stone-500 font-jp">[{currentCard.reading}]</span>
                <span className="text-stone-400 italic">· {currentCard.romaji}</span>
              </div>
              <button
                type="button"
                onClick={handlePlayWordAudio}
                className="p-1 text-stone-500 hover:text-stone-900 dark:hover:text-stone-100"
                title="Listen to word"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>

            {/* Main Meaning (Bilingual: Ukrainian + English) */}
            <div className="flex-1 flex flex-col justify-center py-4">
              <div className="mb-4 text-center sm:text-left">
                <span className="text-[11px] uppercase tracking-wider text-rose-600 dark:text-rose-400 font-bold font-mono">
                  {t('meaningTitle')}
                </span>
                {/* Ukrainian translation prominent */}
                <h3 className="text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-100 capitalize mt-0.5">
                  {lang === 'uk'
                    ? (currentCard.meaningUk || currentCard.meaning)
                    : currentCard.meaning}
                </h3>
                {/* Secondary translation */}
                {lang === 'uk' && currentCard.meaningUk && currentCard.meaning && (
                  <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-1 font-sans">
                    🇬🇧 EN: <span className="font-medium text-stone-700 dark:text-stone-300">{currentCard.meaning}</span>
                  </p>
                )}
                {lang === 'en' && currentCard.meaningUk && (
                  <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-1 font-sans">
                    🇺🇦 UK: <span className="font-medium text-stone-700 dark:text-stone-300">{currentCard.meaningUk}</span>
                  </p>
                )}
              </div>

              {/* Example Sentence Section */}
              {currentCard.exampleJp && (
                <div className="bg-stone-50 dark:bg-stone-950/70 p-4 rounded-xl border border-stone-200/80 dark:border-stone-800/80 space-y-1.5 text-left">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-stone-500 dark:text-stone-400">
                      {t('exampleTitle')}
                    </span>
                    <button
                      type="button"
                      onClick={handlePlaySentenceAudio}
                      className="text-xs text-stone-600 dark:text-stone-400 hover:text-rose-600 dark:hover:text-rose-400 flex items-center gap-1 font-medium transition-colors"
                      title="Listen to example sentence"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>{t('audioBtn')}</span>
                    </button>
                  </div>
                  
                  {/* Furigana or clean reading */}
                  {currentCard.exampleFurigana && showFurigana && (
                    <div className="text-xs text-stone-500 dark:text-stone-400 font-jp leading-relaxed">
                      {currentCard.exampleFurigana}
                    </div>
                  )}

                  <div className="text-base sm:text-lg font-medium text-stone-900 dark:text-stone-100 font-jp leading-relaxed">
                    {currentCard.exampleJp}
                  </div>

                  {/* Ukrainian Translation of Example */}
                  {currentCard.exampleUk && (
                    <div className="text-xs sm:text-sm text-stone-800 dark:text-stone-200 font-sans">
                      🇺🇦 "{currentCard.exampleUk}"
                    </div>
                  )}
                  {/* English Translation of Example */}
                  {currentCard.exampleEn && (
                    <div className="text-xs text-stone-500 dark:text-stone-400 font-sans italic">
                      🇬🇧 "{currentCard.exampleEn}"
                    </div>
                  )}
                </div>
              )}

              {/* Grammar / Nuance Notes */}
              {(currentCard.notesUk || currentCard.notes) && (
                <div className="mt-3 text-xs text-stone-500 dark:text-stone-400 flex items-start gap-1.5">
                  <span className="font-semibold text-stone-700 dark:text-stone-300 shrink-0">{t('tipLabel')}</span>
                  <span>
                    {lang === 'uk' && currentCard.notesUk 
                      ? currentCard.notesUk 
                      : (currentCard.notes || currentCard.notesUk)}
                  </span>
                </div>
              )}
            </div>

            {/* Bottom Flip Reminder */}
            <div className="text-[11px] text-stone-400 dark:text-stone-500 text-center pt-2">
              {t('ratePrompt')}
            </div>
          </div>
        </div>
      </div>

      {/* Self Evaluation Rating Bar with SM-2 Next-Interval Hints */}
      {isFlipped ? (() => {
        const againPreview = calculateNextSrs(currentCard, 'again');
        const goodPreview = calculateNextSrs(currentCard, 'good');
        const easyPreview = calculateNextSrs(currentCard, 'easy');

        return (
          <div className="animate-in fade-in slide-in-from-bottom-2 duration-200">
            <div className="grid grid-cols-3 gap-3">
              {/* Again Button */}
              <button
                onClick={() => handleRate('again')}
                className="py-3 px-4 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-950/70 text-rose-700 dark:text-rose-300 font-semibold text-sm transition-all active:scale-98 flex flex-col items-center justify-center gap-0.5 group shadow-xs cursor-pointer"
              >
                <div className="flex items-center gap-1.5">
                  <RotateCcw className="w-4 h-4 text-rose-600 dark:text-rose-400 group-hover:-rotate-45 transition-transform" />
                  <span>{t('btnAgain')}</span>
                </div>
                <span className="text-[11px] font-medium tabular-nums text-rose-500/90 dark:text-rose-400/90">
                  {lang === 'uk' ? againPreview.labelUk : againPreview.labelEn}
                </span>
              </button>

              {/* Good Button */}
              <button
                onClick={() => handleRate('good')}
                className="py-3 px-4 rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/40 dark:hover:bg-amber-950/70 text-amber-700 dark:text-amber-300 font-semibold text-sm transition-all active:scale-98 flex flex-col items-center justify-center gap-0.5 group shadow-xs cursor-pointer"
              >
                <div className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-amber-600 dark:text-amber-400 group-hover:scale-110 transition-transform" />
                  <span>{t('btnGood')}</span>
                </div>
                <span className="text-[11px] font-medium tabular-nums text-amber-600/90 dark:text-amber-400/90">
                  {lang === 'uk' ? goodPreview.labelUk : goodPreview.labelEn}
                </span>
              </button>

              {/* Easy Button */}
              <button
                onClick={() => handleRate('easy')}
                className="py-3 px-4 rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:hover:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 font-semibold text-sm transition-all active:scale-98 flex flex-col items-center justify-center gap-0.5 group shadow-xs cursor-pointer"
              >
                <div className="flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform" />
                  <span>{t('btnEasy')}</span>
                </div>
                <span className="text-[11px] font-medium tabular-nums text-emerald-600/90 dark:text-emerald-400/90">
                  {lang === 'uk' ? easyPreview.labelUk : easyPreview.labelEn}
                </span>
              </button>
            </div>
          </div>
        );
      })() : (
        <div className="flex items-center justify-center">
          <button
            onClick={handleFlip}
            className="w-full sm:w-auto px-8 py-3 bg-stone-900 hover:bg-stone-800 text-white dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-white rounded-xl font-medium text-sm transition-all shadow-sm active:scale-98 flex items-center justify-center gap-2"
          >
            <RotateCw className="w-4 h-4" />
            <span>{t('btnShowAnswer')}</span>
          </button>
        </div>
      )}

      {/* Keyboard hints footer */}
      <div className="mt-8 flex items-center justify-center gap-4 text-xs text-stone-500 dark:text-stone-400">
        <span>Space: {t('flipCard')}</span>
        <span>·</span>
        <span>1: {t('btnAgain')}</span>
        <span>·</span>
        <span>2: {t('btnGood')}</span>
        <span>·</span>
        <span>3: {t('btnEasy')}</span>
        <span>·</span>
        <span>A: Audio</span>
      </div>
    </div>
  );
};
