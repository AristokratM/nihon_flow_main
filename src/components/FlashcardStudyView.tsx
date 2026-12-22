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
  RotateCcw,
  Zap,
  Keyboard,
  Lock,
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
  isPro: boolean;
  newCardsStudiedToday: number;
  dailyNewCardLimit: number;
  onOpenPricing: () => void;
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
  isPro,
  newCardsStudiedToday,
  dailyNewCardLimit,
  onOpenPricing,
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
  const isNewCardLimitReached =
    !isPro &&
    !isCompleted &&
    Boolean(currentCard) &&
    currentCard.reviewsCount === 0 &&
    newCardsStudiedToday >= dailyNewCardLimit;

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

  const handleFlip = useCallback(() => {
    setIsFlipped(prev => !prev);
  }, []);

  const handleRate = useCallback((rating: SrsRating) => {
    if (!currentCard) return;

    let nextMastery: MasteryLevel = currentCard.mastery;
    const isAgain = rating === 'again';
    const srsResult = calculateNextSrs(currentCard, rating);

    if (rating === 'again') {
      nextMastery = 1;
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
      nextMastery = 3;
      setSessionResults(prev => ({ ...prev, easyCount: prev.easyCount + 1 }));
    }

    const srsUpdate: SrsScheduleUpdate = {
      intervalDays: srsResult.intervalDays,
      easeFactor: srsResult.easeFactor,
      nextReviewAt: srsResult.nextReviewAt,
    };

    onUpdateCardMastery(currentCard.id, nextMastery, srsUpdate);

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
          colors: ['#2D7A4E', '#42A86E', '#2D8A78', '#E5B869', '#D94B3D'],
        });
      } catch {
        // ignore if unavailable
      }
    }
  }, [currentCard, currentIndex, studyCards.length, onUpdateCardMastery]);

  useEffect(() => {
    if (isNewCardLimitReached || isCompleted) return;
    const handleKeyDown = (e: KeyboardEvent) => {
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
  }, [handleFlip, handleRate, handlePlayWordAudio, isFlipped, isNewCardLimitReached, isCompleted]);

  const handleShuffle = () => {
    const shuffled = [...studyCards].sort(() => Math.random() - 0.5);
    setStudyCards(shuffled);
    setCurrentIndex(0);
    setIsFlipped(false);
  };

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
        <p className="text-[#5C6B63]">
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
          className="px-5 py-2.5 bg-[#2D7A4E] hover:bg-[#23613D] text-white rounded-xl text-sm font-medium transition-all duration-200 shadow-sm cursor-pointer"
        >
          {t('btnBackToDecks')}
        </button>
      </div>
    );
  }

  if (isNewCardLimitReached) {
    return (
      <div className="max-w-xl mx-auto py-12 px-4 animate-fade-up">
        <div className="bg-white border border-[#E2E8E4] rounded-2xl p-8 shadow-sm text-center space-y-6">
          <div className="w-14 h-14 bg-[#F5E6C4]/80 text-[#92620A] border border-[#E8D4A4] rounded-2xl flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>

          <div className="space-y-2">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg bg-[#E8F3EC] text-[#2D7A4E] text-xs font-semibold tabular-nums">
              {newCardsStudiedToday} / {dailyNewCardLimit}{' '}
              {lang === 'uk' ? 'нових карток сьогодні' : 'new cards today'}
            </span>
            <h2 className="text-2xl font-semibold tracking-tight text-[#1F2924]">
              {t('proDailyLimitTitle')}
            </h2>
            <p className="text-sm text-[#5C6B63] leading-relaxed max-w-md mx-auto">
              {t('proDailyLimitBody')}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={onOpenPricing}
              className="w-full sm:w-auto px-5 py-2.5 bg-[#2D7A4E] hover:bg-[#23613D] active:scale-[0.98] text-white rounded-xl text-sm font-medium transition-all duration-200 shadow-xs inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>{t('proUpgradeBtn')}</span>
            </button>
            <button
              type="button"
              onClick={onExit}
              className="w-full sm:w-auto px-5 py-2.5 border border-[#E2E8E4] bg-white hover:bg-[#F4F7F5] active:scale-[0.98] text-[#1F2924] rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer"
            >
              {t('btnBackToDecks')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (isCompleted) {
    const totalDone = studyCards.length;
    const totalRatings = sessionResults.againCount + sessionResults.goodCount + sessionResults.easyCount;
    const masterySuccessRate =
      totalRatings > 0
        ? Math.round(((sessionResults.goodCount + sessionResults.easyCount) / totalRatings) * 100)
        : 100;

    return (
      <div className="max-w-xl mx-auto py-12 px-4 animate-fade-up">
        <div className="bg-white border border-[#E2E8E4] rounded-2xl p-8 shadow-sm text-center">
          <div className="w-16 h-16 bg-[#E8F3EC] text-[#2D7A4E] rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Sparkles className="w-8 h-8" />
          </div>

          <span className="text-xs font-semibold text-[#2D7A4E] tracking-wider uppercase font-mono">
            {t('sessionComplete')}
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#1F2924] mt-1 mb-2 font-jp">
            お疲れ様でした！ (Otsukaresama)
          </h2>
          <p className="text-[#5C6B63] text-sm max-w-md mx-auto mb-8">
            {t('sessionCompletedMsg')}{' '}
            <span className="font-semibold text-[#1F2924]">{totalDone}</span> {t('statCards')}{' '}
            {deck.titleUk && lang === 'uk' ? deck.titleUk : deck.title}.
          </p>

          {/* Stats Breakdown */}
          <div className="grid grid-cols-3 gap-3 p-4 bg-[#F4F7F5] rounded-xl border border-[#E2E8E4] mb-8">
            <div>
              <div className="text-2xl font-bold text-[#2D7A4E] tabular-nums">
                {sessionResults.goodCount + sessionResults.easyCount}
              </div>
              <div className="text-xs text-[#5C6B63] mt-0.5">{t('sessionRemembered')}</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-[#D94B3D] tabular-nums">
                {sessionResults.againCount}
              </div>
              <div className="text-xs text-[#5C6B63] mt-0.5">{t('sessionNeedReview')}</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-[#1F2924] tabular-nums">
                {masterySuccessRate}%
              </div>
              <div className="text-xs text-[#5C6B63] mt-0.5">{t('sessionAccuracy')}</div>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            {sessionResults.missedCards.length > 0 && (
              <button
                onClick={() => handleRestart(true)}
                className="w-full sm:w-auto px-5 py-2.5 bg-[#D94B3D] hover:bg-[#BE3D30] active:scale-[0.98] text-white rounded-xl text-sm font-medium transition-all duration-200 shadow-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{t('btnDrillMissed')} ({sessionResults.missedCards.length})</span>
              </button>
            )}
            <button
              onClick={() => handleRestart(false)}
              className="w-full sm:w-auto px-5 py-2.5 bg-[#2D7A4E] hover:bg-[#23613D] active:scale-[0.98] text-white rounded-xl text-sm font-medium transition-all duration-200 shadow-xs flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCw className="w-4 h-4" />
              <span>{t('btnRestartDeck')}</span>
            </button>
            <button
              onClick={onExit}
              className="w-full sm:w-auto px-5 py-2.5 border border-[#E2E8E4] bg-white hover:bg-[#F4F7F5] active:scale-[0.98] text-[#1F2924] rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer"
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
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-8 animate-fade-up">
      {/* Top Session Bar */}
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#E2E8E4]">
        <button
          onClick={onExit}
          className="flex items-center gap-2 text-xs sm:text-sm font-medium text-[#5C6B63] hover:text-[#1F2924] active:scale-[0.98] transition-all duration-200 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t('btnExit')}</span>
        </button>

        <div className="flex items-center gap-2 text-xs sm:text-sm text-[#5C6B63] min-w-0">
          <span className="font-semibold text-[#1F2924] truncate">
            {lang === 'uk' && deck.titleUk ? deck.titleUk : deck.title}
          </span>
          <span className="text-[#C8D4CD]">·</span>
          <span className="tabular-nums font-mono font-medium text-[#1F2924] shrink-0">
            {currentIndex + 1} / {studyCards.length}
          </span>
        </div>

        {/* Toolbar controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={() => setShowFurigana(!showFurigana)}
            title={showFurigana ? 'Hide Furigana' : 'Show Furigana'}
            className={`p-1.5 sm:px-2.5 sm:py-1 rounded-lg text-xs flex items-center gap-1 active:scale-[0.98] transition-all duration-200 cursor-pointer ${
              showFurigana
                ? 'bg-[#E8F3EC] text-[#2D7A4E] font-medium'
                : 'text-[#5C6B63] hover:text-[#1F2924] hover:bg-white'
            }`}
          >
            {showFurigana ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline text-[11px]">{t('btnFurigana')}</span>
          </button>

          <button
            onClick={() => setShowRomaji(!showRomaji)}
            title={showRomaji ? 'Hide Romaji' : 'Show Romaji'}
            className={`px-2 py-1 rounded-lg text-[11px] font-medium active:scale-[0.98] transition-all duration-200 cursor-pointer ${
              showRomaji
                ? 'bg-white border border-[#E2E8E4] text-[#1F2924] shadow-2xs'
                : 'text-[#5C6B63] hover:text-[#1F2924]'
            }`}
          >
            {t('btnRomaji')}
          </button>

          <button
            onClick={handleShuffle}
            title={t('btnShuffle')}
            className="p-1.5 text-[#5C6B63] hover:text-[#1F2924] rounded-lg hover:bg-white active:scale-[0.98] transition-all duration-200 cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Smoothly Growing Session Progress Bar */}
      <div className="w-full h-1.5 bg-[#E2E8E4] rounded-full overflow-hidden mb-6">
        <div
          className="h-full bg-[#2D7A4E] transition-all duration-700 ease-out rounded-full"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* 3D Flashcard Container with Smooth Card-Change Transition */}
      <div
        key={`${currentCard.id}-${currentIndex}`}
        className="perspective-1000 w-full mb-6 animate-soft-slide"
      >
        <div
          onClick={handleFlip}
          className={`relative w-full min-h-[390px] sm:min-h-[430px] cursor-pointer rounded-2xl transition-transform-600 transform-style-preserve-3d shadow-sm hover:shadow-md select-none border border-[#E2E8E4] ${
            isFlipped ? 'rotate-y-180' : ''
          }`}
          role="button"
          tabIndex={0}
          aria-label="Flashcard. Click or press Space to flip."
        >
          {/* ================= FRONT SIDE ================= */}
          <div className="absolute inset-0 w-full h-full backface-hidden rounded-2xl bg-white p-6 sm:p-8 flex flex-col justify-between">
            {/* Header metadata */}
            <div className="flex items-center justify-between text-xs text-[#5C6B63]">
              <div className="flex items-center gap-2">
                <span
                  className={`font-semibold uppercase tracking-wider font-mono ${
                    currentCard.jlpt === 'Zero'
                      ? 'text-[#92620A] bg-[#F5E6C4]/80 px-2 py-0.5 rounded-md text-[10px]'
                      : 'text-[#2D7A4E]'
                  }`}
                >
                  {currentCard.jlpt === 'Zero' ? 'Zero Level' : currentCard.jlpt}
                </span>
                <span className="text-[#C8D4CD]">·</span>
                <span>
                  {lang === 'uk' && currentCard.partOfSpeechUk
                    ? currentCard.partOfSpeechUk
                    : currentCard.partOfSpeech}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-[#5C6B63]">{t('cardMastery')}:</span>
                <div className="flex gap-1">
                  {[1, 2, 3].map(lvl => (
                    <div
                      key={lvl}
                      className={`w-2 h-2 rounded-full transition-colors duration-200 ${
                        currentCard.mastery >= lvl ? 'bg-[#2D7A4E]' : 'bg-[#E2E8E4]'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Central Japanese Content */}
            <div className="flex-1 flex flex-col items-center justify-center py-6 text-center">
              {/* Subdued Furigana */}
              <div
                className={`text-sm sm:text-base text-[#5C6B63] font-jp tracking-wider mb-1.5 transition-opacity duration-200 ${
                  showFurigana ? 'opacity-100' : 'opacity-0'
                }`}
              >
                {currentCard.reading}
              </div>

              {/* Large High-Contrast Japanese Text */}
              <div className="text-5xl sm:text-7xl font-bold font-jp text-[#1F2924] tracking-tight my-2">
                {currentCard.japanese}
              </div>

              {/* Subdued Romaji Guide */}
              {showRomaji && (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#F4F7F5] text-[#5C6B63] border border-[#E2E8E4] rounded-xl text-xs font-mono mt-2">
                  <span className="font-sans">{t('sayPrompt')}</span>
                  <span className="font-semibold text-[#2D7A4E]">"{currentCard.romaji}"</span>
                </div>
              )}

              {/* Voice Pronounce Button */}
              <button
                type="button"
                onClick={handlePlayWordAudio}
                className={`mt-5 min-h-[44px] sm:min-h-0 px-4 sm:px-3.5 py-2.5 sm:py-1.5 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 active:scale-[0.98] transition-all duration-200 border cursor-pointer ${
                  isPlayingAudio
                    ? 'bg-[#E8F3EC] text-[#2D7A4E] border-[#C5DFD0]'
                    : 'bg-[#F4F7F5] text-[#1F2924] border-[#E2E8E4] hover:border-[#2D7A4E]/50 hover:text-[#2D7A4E]'
                }`}
                title="Pronounce with native voice (shortcut: A)"
              >
                <Volume2 className="w-3.5 h-3.5 text-[#2D7A4E]" />
                <span>{t('btnListenVoice')}</span>
              </button>
            </div>

            {/* Bottom Flip Hint */}
            <div className="flex items-center justify-between text-[11px] text-[#5C6B63] pt-3 border-t border-[#E2E8E4]">
              <span className="flex items-center gap-1">
                <Keyboard className="w-3 h-3" />
                <span>{t('flipHint')}</span>
              </span>
              <span className="flex items-center gap-1 font-medium text-[#2D7A4E]">
                <RotateCw className="w-3 h-3" />
                <span>{t('flipCard')}</span>
              </span>
            </div>
          </div>

          {/* ================= BACK SIDE ================= */}
          <div className="absolute inset-0 w-full h-full backface-hidden rotate-y-180 rounded-2xl bg-white p-6 sm:p-8 flex flex-col justify-between border-t-2 border-t-[#2D7A4E]">
            {/* Top info */}
            <div className="flex items-center justify-between text-xs text-[#5C6B63] pb-2.5 border-b border-[#E2E8E4]">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-bold text-base font-jp text-[#1F2924] shrink-0">
                  {currentCard.japanese}
                </span>
                <span className="text-[#5C6B63] font-jp truncate">[{currentCard.reading}]</span>
                <span className="text-[#5C6B63] italic truncate hidden sm:inline">
                  · {currentCard.romaji}
                </span>
              </div>
              <button
                type="button"
                onClick={handlePlayWordAudio}
                className="p-1.5 text-[#5C6B63] hover:text-[#2D7A4E] hover:bg-[#F4F7F5] rounded-lg transition-colors duration-200 cursor-pointer shrink-0"
                title="Listen to word"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>

            {/* Main Meaning (Expressive Ukrainian + Secondary English) */}
            <div
              className={`flex-1 flex flex-col justify-center py-4 transition-all duration-300 ${
                isFlipped ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-1'
              }`}
            >
              <div className="mb-4 text-center sm:text-left">
                <span className="text-[11px] uppercase tracking-wider text-[#2D7A4E] font-semibold font-mono">
                  {t('meaningTitle')}
                </span>
                <h3 className="text-2xl sm:text-3xl font-bold text-[#1F2924] capitalize mt-1 leading-snug">
                  {lang === 'uk'
                    ? (currentCard.meaningUk || currentCard.meaning)
                    : currentCard.meaning}
                </h3>
                {lang === 'uk' && currentCard.meaningUk && currentCard.meaning && (
                  <p className="text-xs sm:text-sm text-[#5C6B63] mt-1 font-sans">
                    🇬🇧 EN: <span className="font-medium text-[#1F2924]">{currentCard.meaning}</span>
                  </p>
                )}
                {lang === 'en' && currentCard.meaningUk && (
                  <p className="text-xs sm:text-sm text-[#5C6B63] mt-1 font-sans">
                    🇺🇦 UK: <span className="font-medium text-[#1F2924]">{currentCard.meaningUk}</span>
                  </p>
                )}
              </div>

              {/* Example Sentence Section */}
              {currentCard.exampleJp && (
                <div className="bg-[#F4F7F5] p-4 rounded-xl border border-[#E2E8E4] space-y-1.5 text-left">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase font-semibold tracking-wider text-[#5C6B63]">
                      {t('exampleTitle')}
                    </span>
                    <button
                      type="button"
                      onClick={handlePlaySentenceAudio}
                      className="text-xs text-[#2D7A4E] hover:text-[#23613D] flex items-center gap-1 font-medium transition-colors duration-200 cursor-pointer"
                      title="Listen to example sentence"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>{t('audioBtn')}</span>
                    </button>
                  </div>

                  {currentCard.exampleFurigana && showFurigana && (
                    <div className="text-xs text-[#5C6B63] font-jp leading-relaxed">
                      {currentCard.exampleFurigana}
                    </div>
                  )}

                  <div className="text-base sm:text-lg font-medium text-[#1F2924] font-jp leading-relaxed">
                    {currentCard.exampleJp}
                  </div>

                  {currentCard.exampleUk && (
                    <div className="text-xs sm:text-sm text-[#1F2924] font-sans">
                      🇺🇦 "{currentCard.exampleUk}"
                    </div>
                  )}
                  {currentCard.exampleEn && (
                    <div className="text-xs text-[#5C6B63] font-sans italic">
                      🇬🇧 "{currentCard.exampleEn}"
                    </div>
                  )}
                </div>
              )}

              {/* Grammar / Nuance Notes */}
              {(currentCard.notesUk || currentCard.notes) && (
                <div className="mt-3 text-xs text-[#5C6B63] flex items-start gap-1.5">
                  <span className="font-semibold text-[#1F2924] shrink-0">{t('tipLabel')}</span>
                  <span>
                    {lang === 'uk' && currentCard.notesUk
                      ? currentCard.notesUk
                      : (currentCard.notes || currentCard.notesUk)}
                  </span>
                </div>
              )}
            </div>

            {/* Bottom Flip Reminder */}
            <div className="text-[11px] text-[#5C6B63] text-center pt-2">
              {t('ratePrompt')}
            </div>
          </div>
        </div>
      </div>

      {/* Self Evaluation Rating Bar: Coral (#D94B3D), Teal (#2D8A78), Mint (#42A86E) */}
      {isFlipped ? (() => {
        const againPreview = calculateNextSrs(currentCard, 'again');
        const goodPreview = calculateNextSrs(currentCard, 'good');
        const easyPreview = calculateNextSrs(currentCard, 'easy');

        return (
          <div
            key={`rate-${currentCard.id}-${currentIndex}`}
            className="animate-fade-up-fast"
          >
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
              {/* Again Button (Coral Red #D94B3D) */}
              <button
                onClick={() => handleRate('again')}
                className="min-h-[56px] py-3 px-2.5 sm:px-4 rounded-2xl border border-[#F2C9C4] bg-[#FDF2F0] hover:bg-[#FCE6E2] text-[#B5372B] font-semibold text-sm transition-all duration-200 active:scale-[0.98] flex flex-col items-center justify-center gap-0.5 group shadow-xs cursor-pointer"
              >
                <div className="flex items-center gap-1.5">
                  <RotateCcw className="w-4 h-4 text-[#D94B3D] group-hover:-rotate-45 transition-transform duration-200" />
                  <span>{t('btnAgain')}</span>
                </div>
                <span className="text-[11px] font-medium tabular-nums text-[#D94B3D]">
                  {lang === 'uk' ? againPreview.labelUk : againPreview.labelEn}
                </span>
              </button>

              {/* Good Button (Teal #2D8A78) */}
              <button
                onClick={() => handleRate('good')}
                className="min-h-[56px] py-3 px-2.5 sm:px-4 rounded-2xl border border-[#BEE2DA] bg-[#EDF7F5] hover:bg-[#DFF1ED] text-[#1F695B] font-semibold text-sm transition-all duration-200 active:scale-[0.98] flex flex-col items-center justify-center gap-0.5 group shadow-xs cursor-pointer"
              >
                <div className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-[#2D8A78] group-hover:scale-110 transition-transform duration-200" />
                  <span>{t('btnGood')}</span>
                </div>
                <span className="text-[11px] font-medium tabular-nums text-[#2D8A78]">
                  {lang === 'uk' ? goodPreview.labelUk : goodPreview.labelEn}
                </span>
              </button>

              {/* Easy Button (Mint #42A86E) */}
              <button
                onClick={() => handleRate('easy')}
                className="min-h-[56px] py-3 px-2.5 sm:px-4 rounded-2xl border border-[#BFE5CE] bg-[#EDF8F1] hover:bg-[#DCF2E4] text-[#236E44] font-semibold text-sm transition-all duration-200 active:scale-[0.98] flex flex-col items-center justify-center gap-0.5 group shadow-xs cursor-pointer"
              >
                <div className="flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-[#42A86E] group-hover:scale-110 transition-transform duration-200" />
                  <span>{t('btnEasy')}</span>
                </div>
                <span className="text-[11px] font-medium tabular-nums text-[#2D7A4E]">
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
            className="w-full sm:w-auto min-h-[48px] px-8 py-3 bg-[#2D7A4E] hover:bg-[#23613D] text-white rounded-2xl font-medium text-sm transition-all duration-200 shadow-sm active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCw className="w-4 h-4" />
            <span>{t('btnShowAnswer')}</span>
          </button>
        </div>
      )}

      {/* Keyboard hints footer */}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3 sm:gap-4 text-xs text-[#5C6B63]">
        <span>Space: {t('flipCard')}</span>
        <span className="text-[#C8D4CD]">·</span>
        <span>1: {t('btnAgain')}</span>
        <span className="text-[#C8D4CD]">·</span>
        <span>2: {t('btnGood')}</span>
        <span className="text-[#C8D4CD]">·</span>
        <span>3: {t('btnEasy')}</span>
        <span className="text-[#C8D4CD]">·</span>
        <span>A: Audio</span>
      </div>
    </div>
  );
};
