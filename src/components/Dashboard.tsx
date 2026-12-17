import React from 'react';
import { 
  Flame, 
  Sparkles, 
  BookOpen, 
  ArrowRight, 
  Play, 
  Plus, 
  Target, 
  Volume2,
  Award,
  Layers
} from 'lucide-react';
import { AppLanguage, Deck, Flashcard, KanjiItem, UserStats } from '../types';
import { playJapaneseSpeech } from '../utils/audio';
import { useTranslation } from '../utils/i18n';
import { getEffectiveUserStats } from '../utils/storage';

interface DashboardProps {
  decks: Deck[];
  cards: Flashcard[];
  kanjiList: KanjiItem[];
  userStats: UserStats;
  onStartStudy: (deck: Deck) => void;
  onOpenCardCreator: () => void;
  onGoToKanji: () => void;
  onGoToDecks: () => void;
  onGoToKana: () => void;
  onGoToManual: () => void;
  lang: AppLanguage;
}

export const Dashboard: React.FC<DashboardProps> = ({
  decks,
  cards,
  kanjiList,
  userStats,
  onStartStudy,
  onOpenCardCreator,
  onGoToKanji,
  onGoToDecks,
  onGoToKana,
  onGoToManual,
  lang,
}) => {
  const { t } = useTranslation(lang);

  // Calculations
  const totalCards = cards.length;
  const cardsLearned = cards.filter(c => c.mastery > 0).length;
  const cardsMastered = cards.filter(c => c.mastery === 3).length;
  const masteryRate = totalCards > 0 ? Math.round((cardsMastered / totalCards) * 100) : 0;
  const learningRate = totalCards > 0 ? Math.round((cardsLearned / totalCards) * 100) : 0;
  const effectiveStats = getEffectiveUserStats(userStats);
  const dailyGoalProgress =
    effectiveStats.dailyGoal > 0
      ? Math.min(100, Math.round((effectiveStats.cardsStudiedToday / effectiveStats.dailyGoal) * 100))
      : 0;

  // Beginner decks
  const survivalDeck = decks.find(d => d.id === 'deck-zero-survival') || decks[0];
  const numbersDeck = decks.find(d => d.id === 'deck-zero-numbers') || decks[2];

  // Featured Kanji (pick deterministic based on day or first)
  const featuredKanji = kanjiList[0] || null;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8 animate-in fade-in duration-200">
      {/* Zero Level Beginner Welcome Roadmap Banner */}
      <div className="bg-gradient-to-br from-rose-50 via-amber-50/30 to-stone-100 dark:from-rose-950/30 dark:via-stone-900 dark:to-stone-900 border-2 border-rose-200/90 dark:border-rose-900/60 rounded-3xl p-6 sm:p-8 shadow-xs relative overflow-hidden">
        <div className="max-w-3xl relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-600 text-white text-xs font-bold uppercase tracking-wider mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t('heroBadge')}</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-stone-900 dark:text-stone-100 font-jp leading-tight">
            初めての日本語 · {t('heroTitle')}
          </h1>
          <p className="text-sm sm:text-base text-stone-600 dark:text-stone-300 mt-2 leading-relaxed">
            {t('heroDesc')}
          </p>

          {/* 3 Step Beginner Roadmap Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mt-6">
            {/* Step 1 */}
            <div 
              onClick={onGoToKana}
              className="cursor-pointer bg-white/90 dark:bg-stone-900/90 hover:bg-white dark:hover:bg-stone-850 border border-rose-200 dark:border-rose-900/50 p-4 rounded-2xl shadow-xs hover:shadow transition-all group"
            >
              <div className="flex items-center justify-between text-xs text-rose-600 dark:text-rose-400 font-bold font-mono mb-2">
                <span>{lang === 'uk' ? 'КРОК 01' : 'STEP 01'}</span>
                <span className="font-jp text-base font-bold">あいうえお</span>
              </div>
              <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100 group-hover:text-rose-600 transition-colors">
                {t('step1Title')}
              </h3>
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-1 leading-relaxed">
                {t('step1Desc')}
              </p>
              <div className="mt-3 flex items-center gap-1 text-xs font-semibold text-rose-600 dark:text-rose-400">
                <span>{t('step1Action')}</span>
                <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>

            {/* Step 2 */}
            <div 
              onClick={() => survivalDeck && onStartStudy(survivalDeck)}
              className="cursor-pointer bg-white/90 dark:bg-stone-900/90 hover:bg-white dark:hover:bg-stone-850 border border-amber-200 dark:border-amber-900/50 p-4 rounded-2xl shadow-xs hover:shadow transition-all group"
            >
              <div className="flex items-center justify-between text-xs text-amber-600 dark:text-amber-400 font-bold font-mono mb-2">
                <span>{lang === 'uk' ? 'КРОК 02' : 'STEP 02'}</span>
                <span className="font-jp text-sm font-bold">こんにちは</span>
              </div>
              <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100 group-hover:text-amber-600 transition-colors">
                {t('step2Title')}
              </h3>
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-1 leading-relaxed">
                {t('step2Desc')}
              </p>
              <div className="mt-3 flex items-center gap-1 text-xs font-semibold text-amber-600 dark:text-amber-400">
                <span>{t('step2Action')}</span>
                <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>

            {/* Step 3 */}
            <div 
              onClick={() => numbersDeck && onStartStudy(numbersDeck)}
              className="cursor-pointer bg-white/90 dark:bg-stone-900/90 hover:bg-white dark:hover:bg-stone-850 border border-emerald-200 dark:border-emerald-900/50 p-4 rounded-2xl shadow-xs hover:shadow transition-all group"
            >
              <div className="flex items-center justify-between text-xs text-emerald-600 dark:text-emerald-400 font-bold font-mono mb-2">
                <span>{lang === 'uk' ? 'КРОК 03' : 'STEP 03'}</span>
                <span className="font-jp text-sm font-bold">一 二 三</span>
              </div>
              <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100 group-hover:text-emerald-600 transition-colors">
                {t('step3Title')}
              </h3>
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-1 leading-relaxed">
                {t('step3Desc')}
              </p>
              <div className="mt-3 flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                <span>{t('step3Action')}</span>
                <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </div>

          {/* New Step-by-Step Learning Manual CTA Banner */}
          <div 
            onClick={onGoToManual}
            className="mt-5 p-4 rounded-2xl bg-white/95 dark:bg-stone-900/95 border border-rose-300/80 dark:border-rose-900/60 shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 group"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-950/70 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wider font-mono">
                    {lang === 'uk' ? 'Новинка · Повний підручник' : 'New Feature · Complete Manual'}
                  </span>
                  <span className="text-[10px] bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300 font-semibold px-2 py-0.5 rounded-full border border-rose-200 dark:border-rose-900/50">
                    6 {lang === 'uk' ? 'розділів' : 'modules'}
                  </span>
                </div>
                <h3 className="text-sm sm:text-base font-bold text-stone-900 dark:text-stone-100 group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors">
                  {lang === 'uk' ? 'Покроковий самовчитель японської мови з ілюстраціями' : 'Step-by-Step Illustrated Japanese Learning Manual'}
                </h3>
                <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                  {lang === 'uk' 
                    ? 'Абетки, чисті голосні, порядок слів SOV, живі діалоги в кафе та інтерактивний конструктор речень.'
                    : 'Writing scripts, vowels, SOV sentence order, Kyoto cafe dialogues, and interactive sentence simulator.'}
                </p>
              </div>
            </div>

            <div className="px-4 py-2 bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900 rounded-xl text-xs font-semibold group-hover:bg-rose-600 dark:group-hover:bg-rose-600 dark:group-hover:text-white transition-colors flex items-center gap-1.5 shrink-0">
              <span>{lang === 'uk' ? 'Читати підручник' : 'Open Manual'}</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </div>
        </div>

        {/* Decorative Watermark Japanese glyph in corner */}
        <div 
          className="absolute -right-6 -bottom-8 text-[180px] font-bold font-jp text-rose-600/5 dark:text-rose-400/5 pointer-events-none select-none"
          aria-hidden="true"
        >
          始
        </div>
      </div>

      {/* Daily Study Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Total Cards Learned */}
        <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between text-stone-500 dark:text-stone-400 mb-2">
            <span className="text-xs font-medium">{t('statCardsLearned')}</span>
            <BookOpen className="w-4 h-4 text-stone-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-stone-900 dark:text-stone-100 tabular-nums">
              {cardsLearned}
            </span>
            <span className="text-xs text-stone-500 dark:text-stone-400 tabular-nums">
              / {totalCards} {t('statTotal')}
            </span>
          </div>
          <div className="w-full bg-stone-100 dark:bg-stone-800 h-1.5 rounded-full mt-3 overflow-hidden">
            <div 
              className="bg-indigo-600 dark:bg-indigo-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${learningRate}%` }}
            />
          </div>
        </div>

        {/* Mastery Rate */}
        <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between text-stone-500 dark:text-stone-400 mb-2">
            <span className="text-xs font-medium">{t('statMasteryRate')}</span>
            <Award className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
              {masteryRate}%
            </span>
            <span className="text-xs text-stone-500 dark:text-stone-400 tabular-nums">
              ({cardsMastered} {t('statCards')})
            </span>
          </div>
          <div className="w-full bg-stone-100 dark:bg-stone-800 h-1.5 rounded-full mt-3 overflow-hidden">
            <div 
              className="bg-emerald-600 dark:bg-emerald-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${masteryRate}%` }}
            />
          </div>
        </div>

        {/* Current Study Streak */}
        <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between text-stone-500 dark:text-stone-400 mb-2">
            <span className="text-xs font-medium">{t('statStreak')}</span>
            <Flame
              className={`w-4 h-4 ${
                effectiveStats.streakDays > 0
                  ? 'text-rose-500 fill-rose-500'
                  : 'text-stone-300 dark:text-stone-700'
              }`}
            />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-stone-900 dark:text-stone-100 tabular-nums">
              {effectiveStats.streakDays}
            </span>
            <span className="text-xs text-stone-500 dark:text-stone-400">
              {t('statDays')}
            </span>
          </div>
          <div className="text-[11px] text-stone-500 dark:text-stone-400 mt-3 flex items-center gap-1">
            {effectiveStats.cardsStudiedToday > 0 ? (
              <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                {t('statActiveToday')}
              </span>
            ) : (
              <span>{t('statNotActiveToday')}</span>
            )}
          </div>
        </div>

        {/* Daily Goal & Reviews */}
        <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between text-stone-500 dark:text-stone-400 mb-2">
            <span className="text-xs font-medium">{t('statDailyGoal')}</span>
            <Target className="w-4 h-4 text-amber-500" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-stone-900 dark:text-stone-100 tabular-nums">
              {effectiveStats.cardsStudiedToday}
            </span>
            <span className="text-xs text-stone-500 dark:text-stone-400 tabular-nums">
              / {effectiveStats.dailyGoal} {t('statCards')}
            </span>
          </div>
          <div className="w-full bg-stone-100 dark:bg-stone-800 h-1.5 rounded-full mt-3 overflow-hidden">
            <div 
              className="bg-amber-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${dailyGoalProgress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Middle Section: Study Decks Showcase & Featured Kanji */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Study Decks */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-stone-900 dark:text-stone-100">
                {t('secDecks')}
              </h2>
              <span className="text-xs text-stone-500 font-mono">({decks.length})</span>
            </div>
            <button
              onClick={onGoToDecks}
              className="text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline flex items-center gap-1"
            >
              <span>{t('secViewAll')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {decks.slice(0, 4).map((deck) => {
              const deckCards = cards.filter(c => c.deckId === deck.id);
              const deckMastered = deckCards.filter(c => c.mastery === 3).length;
              const deckPercent = deckCards.length > 0 ? Math.round((deckMastered / deckCards.length) * 100) : 0;
              const displayTitle = lang === 'uk' && deck.titleUk ? deck.titleUk : deck.title;
              const displayDesc = lang === 'uk' && deck.descriptionUk ? deck.descriptionUk : deck.description;

              return (
                <div
                  key={deck.id}
                  className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 hover:border-rose-300 dark:hover:border-rose-900/60 transition-all duration-200 shadow-xs hover:shadow flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs mb-2">
                      <span className={`font-mono font-bold px-2 py-0.5 rounded-md border text-[11px] ${
                        deck.level === 'Zero'
                          ? 'text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-900/40'
                          : 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/60 border-rose-100 dark:border-rose-900/40'
                      }`}>
                        {deck.level === 'Zero' ? (lang === 'uk' ? 'Рівень 0' : 'Level Zero') : deck.level}
                      </span>
                      <span className="text-stone-400 dark:text-stone-500 font-jp text-[11px]">
                        {deck.titleJp}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 mb-1 leading-snug">
                      {displayTitle}
                    </h3>
                    <p className="text-xs text-stone-500 dark:text-stone-400 line-clamp-2 leading-relaxed mb-4">
                      {displayDesc}
                    </p>
                  </div>

                  <div>
                    {/* Progress Bar */}
                    <div className="flex items-center justify-between text-xs text-stone-500 mb-1.5">
                      <span className="tabular-nums">{deckCards.length} {t('statCards')}</span>
                      <span className="font-semibold text-stone-800 dark:text-stone-200 tabular-nums">
                        {deckPercent}% {t('mastered')}
                      </span>
                    </div>
                    <div className="w-full bg-stone-100 dark:bg-stone-800 h-1.5 rounded-full overflow-hidden mb-4">
                      <div 
                        className="bg-rose-600 dark:bg-rose-500 h-full rounded-full"
                        style={{ width: `${deckPercent}%` }}
                      />
                    </div>

                    <button
                      onClick={() => onStartStudy(deck)}
                      className="w-full py-2 px-3 rounded-xl bg-stone-50 hover:bg-rose-600 hover:text-white dark:bg-stone-800 dark:hover:bg-rose-600 text-stone-800 dark:text-stone-200 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 group"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>{t('btnStudyDeck')}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Featured Kanji Spotlight */}
        <div className="lg:col-span-4 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-stone-900 dark:text-stone-100">
              {t('secDailyKanji')}
            </h2>
            <button
              onClick={onGoToKanji}
              className="text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline flex items-center gap-1"
            >
              <span>{t('secKanjiLibrary')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {featuredKanji && (
            <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-6 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs text-stone-400 mb-3">
                  <span className="font-mono font-bold text-rose-600 dark:text-rose-400">
                    JLPT {featuredKanji.jlpt}
                  </span>
                  <span>{featuredKanji.strokes} {t('strokes')}</span>
                </div>

                <div className="flex flex-col items-center justify-center py-4 border-b border-stone-100 dark:border-stone-800">
                  <div className="text-6xl font-bold font-jp text-stone-900 dark:text-stone-100 mb-2">
                    {featuredKanji.character}
                  </div>
                  <h3 className="text-lg font-bold text-stone-900 dark:text-stone-100 text-center">
                    {featuredKanji.meaningUk ? `${featuredKanji.meaningUk}` : featuredKanji.meaning}
                  </h3>
                  <div className="text-xs text-stone-400 mt-0.5">
                    ({featuredKanji.meaning})
                  </div>
                  <button
                    type="button"
                    onClick={() => playJapaneseSpeech(featuredKanji.kunyomi[0] || featuredKanji.character)}
                    className="mt-2.5 text-xs text-stone-600 dark:text-stone-400 hover:text-rose-600 dark:hover:text-rose-400 flex items-center gap-1 transition-colors"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>{t('btnListen')}: {featuredKanji.kunyomi[0]}</span>
                  </button>
                </div>

                <div className="pt-4 space-y-2 text-xs">
                  <div className="flex items-start justify-between">
                    <span className="text-stone-400">{t('kanjiOnyomi')}:</span>
                    <span className="font-jp font-medium text-stone-800 dark:text-stone-200">
                      {featuredKanji.onyomi.join(', ')}
                    </span>
                  </div>
                  <div className="flex items-start justify-between">
                    <span className="text-stone-400">{t('kanjiKunyomi')}:</span>
                    <span className="font-jp font-medium text-stone-800 dark:text-stone-200">
                      {featuredKanji.kunyomi.join(', ')}
                    </span>
                  </div>
                  <div className="pt-2 text-[11px] text-stone-500 dark:text-stone-400 bg-stone-50 dark:bg-stone-950/60 p-2.5 rounded-lg border border-stone-200/60 dark:border-stone-800/60 leading-relaxed">
                    <span className="font-semibold text-rose-600 dark:text-rose-400 block mb-0.5">
                      {t('tipLabel')}
                    </span>
                    {lang === 'uk' && featuredKanji.mnemonicUk ? featuredKanji.mnemonicUk : featuredKanji.mnemonic}
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-stone-100 dark:border-stone-800">
                <button
                  onClick={onGoToKanji}
                  className="w-full py-2 px-3 rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-50 dark:hover:bg-stone-800 text-stone-800 dark:text-stone-200 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5 text-rose-600" />
                  <span>{t('btnPracticeCanvas')}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
