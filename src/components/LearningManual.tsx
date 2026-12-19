import React, { useState } from 'react';
import { 
  BookOpen, 
  Volume2, 
  Sparkles, 
  Check, 
  ArrowRight, 
  RotateCcw, 
  HelpCircle, 
  MessageSquare, 
  Clock, 
  Compass, 
  Layers, 
  Play,
  Lightbulb,
  ExternalLink,
  ChevronRight,
  Bookmark
} from 'lucide-react';
import { AppLanguage, Deck } from '../types';
import { playJapaneseSpeech } from '../utils/audio';
import { useTranslation } from '../utils/i18n';
import {
  WritingSystemsIllustration,
  GrammarBlueprintIllustration,
  CafeSceneIllustration,
  GreetingSceneIllustration,
} from './ManualIllustrations';

interface LearningManualProps {
  lang: AppLanguage;
  completedChapters: number[];
  onToggleChapterComplete: (chapterId: number) => void;
  onOpenDeckStudy: (deckId: string) => void;
  onGoToKana: () => void;
}

export const LearningManual: React.FC<LearningManualProps> = ({
  lang,
  completedChapters,
  onToggleChapterComplete,
  onOpenDeckStudy,
  onGoToKana,
}) => {
  const { t } = useTranslation(lang);
  const [activeChapter, setActiveChapter] = useState<number>(1);
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);

  // Chapter 3: Interactive Sentence Builder state
  const [subjectPart, setSubjectPart] = useState<'watashi' | 'anata' | 'tomodachi'>('watashi');
  const [objectPart, setObjectPart] = useState<'ocha' | 'sushi' | 'nihongo'>('ocha');
  const [verbPart, setVerbPart] = useState<'nomimasu' | 'tabemasu' | 'benkyoushimasu'>('nomimasu');
  const [isQuestion, setIsQuestion] = useState<boolean>(false);

  // Audio helper
  const handlePlayVoice = async (text: string, id: string, rate = 0.9) => {
    setPlayingAudioId(id);
    await playJapaneseSpeech(text, rate);
    setPlayingAudioId(null);
  };

  // Sentence builder options mapping
  const subjectMap = {
    watashi: { jp: 'わたしは', romaji: 'watashi wa', uk: 'Я', en: 'I' },
    anata: { jp: 'あなたは', romaji: 'anata wa', uk: 'Ви / Ти', en: 'You' },
    tomodachi: { jp: 'ともだちは', romaji: 'tomodachi wa', uk: 'Друг', en: 'Friend' },
  };

  const objectMap = {
    ocha: { jp: 'お茶（おちゃ）を', cleanJp: 'お茶を', romaji: 'ocha o', uk: 'зелений чай', en: 'green tea' },
    sushi: { jp: '寿司（すし）を', cleanJp: '寿司を', romaji: 'sushi o', uk: 'суші', en: 'sushi' },
    nihongo: { jp: '日本語（にほんご）を', cleanJp: '日本語を', romaji: 'nihongo o', uk: 'японську мову', en: 'Japanese' },
  };

  const verbMap = {
    nomimasu: { jp: '飲みます', cleanJp: 'のみます', romaji: 'nomimasu', uk: 'п\'ю', en: 'drink' },
    tabemasu: { jp: '食べます', cleanJp: 'たべます', romaji: 'tabemasu', uk: 'їм', en: 'eat' },
    benkyoushimasu: { jp: '勉強します', cleanJp: 'べんきょうします', romaji: 'benkyou shimasu', uk: 'вивчаю', en: 'study' },
  };

  const assembledSentenceJp = `${subjectMap[subjectPart].jp} ${objectMap[objectPart].cleanJp} ${verbMap[verbPart].cleanJp}${isQuestion ? 'か？' : '。'}`;
  const assembledSentenceRomaji = `${subjectMap[subjectPart].romaji} ${objectMap[objectPart].romaji} ${verbMap[verbPart].romaji}${isQuestion ? ' ka?' : '.'}`;
  const assembledSentenceUk = isQuestion
    ? `Чи ${subjectMap[subjectPart].uk.toLowerCase()} ${verbMap[verbPart].uk} ${objectMap[objectPart].uk}?`
    : `${subjectMap[subjectPart].uk} ${verbMap[verbPart].uk} ${objectMap[objectPart].uk}.`;
  const assembledSentenceEn = isQuestion
    ? `Does ${subjectMap[subjectPart].en.toLowerCase()} ${verbMap[verbPart].en} ${objectMap[objectPart].en}?`
    : `${subjectMap[subjectPart].en} ${verbMap[verbPart].en}s ${objectMap[objectPart].en}.`;

  const chapters = [
    {
      id: 1,
      num: '01',
      titleUk: 'Три системи письма',
      titleEn: 'The 3 Writing Systems',
      descUk: 'Хірагана, Катакана та Кандзі: як вони поєднуються в одному реченні.',
      descEn: 'Hiragana, Katakana & Kanji: how they work together seamlessly.',
      time: '5 min',
    },
    {
      id: 2,
      num: '02',
      titleUk: 'Вимова та 5 чистих голосних',
      titleEn: 'Vowel Sounds & Pronunciation',
      descUk: 'А, І, У, Е, О: як правильно вимовляти японські звуки без акценту.',
      descEn: 'A, I, U, E, O: master natural Japanese pitch and vowel sounds.',
      time: '6 min',
    },
    {
      id: 3,
      num: '03',
      titleUk: 'Порядок слів SOV та частки',
      titleEn: 'SOV Sentence Blueprint',
      descUk: 'Чому дієслово завжди в кінці, і як частки は, を, に, か керують змістом.',
      descEn: 'Why the verb is always last, and how particles link thoughts.',
      time: '8 min',
    },
    {
      id: 4,
      num: '04',
      titleUk: 'Діалоги з життя: Кафе та Знайомство',
      titleEn: 'Real-Life Dialogues & Etiquette',
      descUk: 'Як зробити замовлення, привітатися та правильно подякувати в Японії.',
      descEn: 'How to order at a Kyoto cafe, introduce yourself, and etiquette.',
      time: '7 min',
    },
    {
      id: 5,
      num: '05',
      titleUk: 'Числа від 1 до 100 та час',
      titleEn: 'Numbers, Time & Counting',
      descUk: 'Проста логіка рахунку, запитання про ціну та як називати час.',
      descEn: 'Easy counting formula, telling the hour, and asking prices.',
      time: '6 min',
    },
    {
      id: 6,
      num: '06',
      titleUk: '15 хвилин щодня: План навчання',
      titleEn: 'Daily 15-Minute Roadmap',
      descUk: 'Як інтервальне повторення (SRS) рятує від забування слів.',
      descEn: 'How spaced repetition protects you from the forgetting curve.',
      time: '4 min',
    },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-12 sm:pt-16 pb-12 space-y-10 animate-in fade-in duration-200">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-rose-50 via-amber-50/30 to-stone-50 dark:from-rose-950/30 dark:via-stone-900 dark:to-stone-900 border border-rose-200/80 dark:border-rose-900/40 rounded-3xl p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-600 text-white text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{lang === 'uk' ? 'Покроковий самовчитель з нуля' : 'Step-by-Step Beginner Manual'}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-100 font-jp">
              {lang === 'uk' ? 'Японська мова з нуля: Повний підручник' : 'Japanese From Scratch: Complete Beginner Guide'}
            </h1>
            <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
              {lang === 'uk' 
                ? 'Без заплутаної граматики та сухої теорії. Тут зібрано все найважливіше: ілюстрації, схеми побудови речень, живі діалоги та озвучені носіями приклади з українським перекладом.'
                : 'No dry academic jargon. Learn how Japanese actually works with clear illustrations, sentence structure blueprints, real cafe dialogues, and native audio.'}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 shrink-0 w-full md:w-auto">
            <button
              onClick={() => onOpenDeckStudy('deck-zero-survival')}
              className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs sm:text-sm font-semibold transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>{lang === 'uk' ? 'Вчити базову колоду фраз' : 'Study Survival Deck'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Two-Zone Layout: Chapter Navigation + Content Body */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Sidebar: Chapters Index */}
        <div className="lg:col-span-4 space-y-2 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-4 shadow-xs lg:sticky lg:top-24">
          <div className="space-y-2.5 pb-3 border-b border-stone-200 dark:border-stone-800">
            <div className="flex items-center justify-between text-xs font-semibold text-stone-500">
              <span>{lang === 'uk' ? 'Зміст курсу' : 'Manual Chapters'}</span>
              <span className={`tabular-nums ${
                completedChapters.length === chapters.length
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-stone-700 dark:text-stone-300'
              }`}>
                {lang === 'uk'
                  ? `Прочитано: ${completedChapters.length} / ${chapters.length}`
                  : `Read: ${completedChapters.length} / ${chapters.length}`}
              </span>
            </div>
            <div className="w-full h-1 bg-stone-100 dark:bg-stone-800 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  completedChapters.length === chapters.length
                    ? 'bg-emerald-500'
                    : 'bg-rose-600/85 dark:bg-rose-500'
                }`}
                style={{ width: `${Math.round((completedChapters.length / chapters.length) * 100)}%` }}
              />
            </div>
          </div>

          <div className="space-y-1.5 pt-2">
            {chapters.map((ch) => {
              const isActive = activeChapter === ch.id;
              const isCompleted = completedChapters.includes(ch.id);
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setActiveChapter(ch.id)}
                  className={`w-full text-left p-3 rounded-xl transition-all duration-150 flex items-start gap-3 cursor-pointer ${
                    isActive
                      ? 'bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900/60 text-stone-900 dark:text-stone-100 shadow-xs'
                      : 'hover:bg-stone-50 dark:hover:bg-stone-800/50 text-stone-600 dark:text-stone-400 border border-transparent'
                  }`}
                >
                  <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded-md shrink-0 ${
                    isActive
                      ? 'bg-rose-600 text-white'
                      : isCompleted
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                        : 'bg-stone-100 dark:bg-stone-800 text-stone-500'
                  }`}>
                    {ch.num}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold truncate">
                        {lang === 'uk' ? ch.titleUk : ch.titleEn}
                      </span>
                      {isCompleted && (
                        <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      )}
                    </div>
                    <div className="text-[11px] text-stone-400 dark:text-stone-500 truncate mt-0.5">
                      {ch.time} · {lang === 'uk' ? ch.descUk : ch.descEn}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Content Zone: Selected Chapter Display */}
        <div className="lg:col-span-8 space-y-6">
          <div
            key={activeChapter}
            className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6 animate-in fade-in"
          >
          {/* ================= CHAPTER 1 ================= */}
          {activeChapter === 1 && (
            <div className="space-y-6">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wider">
                <span>{lang === 'uk' ? 'Розділ 01' : 'Chapter 01'}</span>
                <span>·</span>
                <span>{lang === 'uk' ? 'Фундамент мови' : 'Language Foundation'}</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-100 font-jp">
                {lang === 'uk' ? 'Як влаштоване японське письмо' : 'The Three Japanese Writing Systems'}
              </h2>

              <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
                {lang === 'uk' 
                  ? 'Японська мова не схожа на європейські мови: вона використовує три різні системи письма одночасно в одному реченні! Це може здатися складним, але в кожного знака є своя чітка роль.'
                  : 'Japanese uses three distinct writing scripts in a single sentence! This sounds intimidating at first, but each script serves a clear, logical purpose.'}
              </p>

              {/* Educational Illustration */}
              <WritingSystemsIllustration lang={lang} />

              {/* 3 Writing Scripts Breakdown */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100 uppercase tracking-wider">
                  {lang === 'uk' ? 'Три абетки під мікроскопом:' : 'The 3 Scripts Explained:'}
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Hiragana */}
                  <div className="p-4 rounded-2xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200/70 dark:border-rose-900/40 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-rose-700 dark:text-rose-300 font-jp text-lg">
                        あ (Хірагана)
                      </span>
                      <span className="text-[10px] font-mono font-bold text-rose-600 bg-white dark:bg-stone-900 px-2 py-0.5 rounded">
                        46 знаків
                      </span>
                    </div>
                    <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                      {lang === 'uk'
                        ? 'М\'які закруглені літери. Позначають звуки складів. Використовуються для закінчень дієслів, часток та базових японських слів.'
                        : 'Soft, curved syllables. Used for native grammar endings, particles, and core vocabulary.'}
                    </p>
                    <div className="text-xs font-mono text-stone-500 pt-1 border-t border-rose-200/50">
                      Приклад: <span className="font-jp font-bold text-stone-900 dark:text-stone-100">ありがとう</span> (Дякую)
                    </div>
                  </div>

                  {/* Katakana */}
                  <div className="p-4 rounded-2xl bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200/70 dark:border-sky-900/40 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sky-700 dark:text-sky-300 font-jp text-lg">
                        ア (Катакана)
                      </span>
                      <span className="text-[10px] font-mono font-bold text-sky-600 bg-white dark:bg-stone-900 px-2 py-0.5 rounded">
                        46 знаків
                      </span>
                    </div>
                    <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                      {lang === 'uk'
                        ? 'Кутасті геометричні літери з абсолютно тими ж 46 звуками! Служать для слів, запозичених з англійської чи інших мов.'
                        : 'Sharp, angular signs representing the exact same 46 sounds. Reserved for foreign loanwords and names.'}
                    </p>
                    <div className="text-xs font-mono text-stone-500 pt-1 border-t border-sky-200/50">
                      Приклад: <span className="font-jp font-bold text-stone-900 dark:text-stone-100">コーヒー</span> (Кава / Coffee)
                    </div>
                  </div>

                  {/* Kanji */}
                  <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-900/40 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-amber-700 dark:text-amber-300 font-jp text-lg">
                        木 (Кандзі)
                      </span>
                      <span className="text-[10px] font-mono font-bold text-amber-600 bg-white dark:bg-stone-900 px-2 py-0.5 rounded">
                        Ієрогліфи
                      </span>
                    </div>
                    <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                      {lang === 'uk'
                        ? 'Знаки, запозичені з Китаю, що несуть цілісне значення (дерево, сонце, людина). Вони роблять текст компактним і легко читабельним.'
                        : 'Idea-characters representing meaning (tree, fire, person). They allow quick visual parsing of concepts.'}
                    </p>
                    <div className="text-xs font-mono text-stone-500 pt-1 border-t border-amber-200/50">
                      Приклад: <span className="font-jp font-bold text-stone-900 dark:text-stone-100">日本</span> (Японія = Ніхон)
                    </div>
                  </div>
                </div>
              </div>

              {/* Anatomy of a Real Japanese Sentence */}
              <div className="p-5 rounded-2xl bg-stone-50 dark:bg-stone-950/70 border border-stone-200 dark:border-stone-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300">
                    {lang === 'uk' ? 'Анатомія реального речення:' : 'Anatomy of a Real Sentence:'}
                  </span>
                  <button
                    onClick={() => handlePlayVoice('私はカフェでコーヒーを飲みます', 'sent-1')}
                    className="text-xs text-rose-600 dark:text-rose-400 font-medium flex items-center gap-1 hover:underline"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>{lang === 'uk' ? 'Прослухати речення' : 'Listen Sentence'}</span>
                  </button>
                </div>

                <div className="text-lg sm:text-2xl font-bold font-jp text-stone-900 dark:text-stone-100 tracking-wide flex flex-wrap items-center gap-1.5 py-1">
                  <span className="text-amber-700 dark:text-amber-400 underline decoration-amber-300">私</span>
                  <span className="text-rose-600 dark:text-rose-400">は</span>
                  <span className="text-sky-600 dark:text-sky-400 underline decoration-sky-300">カフェ</span>
                  <span className="text-rose-600 dark:text-rose-400">で</span>
                  <span className="text-sky-600 dark:text-sky-400 underline decoration-sky-300">コーヒー</span>
                  <span className="text-rose-600 dark:text-rose-400">を</span>
                  <span className="text-amber-700 dark:text-amber-400 underline decoration-amber-300">飲</span>
                  <span className="text-rose-600 dark:text-rose-400">みます。</span>
                </div>

                <div className="text-xs text-stone-500 font-mono">
                  Watashi wa kafe de koohii o nomimasu.
                </div>

                <div className="text-sm font-semibold text-stone-800 dark:text-stone-200">
                  🇺🇦 «Я п'ю каву в кав'ярні.» <span className="font-normal text-stone-400">/ 🇬🇧 "I drink coffee at a cafe."</span>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2 text-[11px]">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0" />
                    <span><strong>Кандзі:</strong> 私 (я), 飲 (пити)</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-sky-500 shrink-0" />
                    <span><strong>Катакана:</strong> カフェ, コーヒー</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-rose-500 shrink-0" />
                    <span><strong>Хірагана:</strong> は, で, を, みます</span>
                  </div>
                </div>
              </div>

              {/* Action Link to Kana Academy */}
              <div className="pt-2 flex items-center justify-between">
                <span className="text-xs text-stone-500">
                  {lang === 'uk' ? 'Готові вивчити перші знаки?' : 'Ready to master your first letters?'}
                </span>
                <button
                  onClick={onGoToKana}
                  className="px-4 py-2 bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900 rounded-xl text-xs font-semibold hover:bg-stone-800 transition-colors flex items-center gap-1.5"
                >
                  <span>{lang === 'uk' ? 'Відкрити тренажер Кана Академії' : 'Open Kana Academy'}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* ================= CHAPTER 2 ================= */}
          {activeChapter === 2 && (
            <div className="space-y-6">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wider">
                <span>{lang === 'uk' ? 'Розділ 02' : 'Chapter 02'}</span>
                <span>·</span>
                <span>{lang === 'uk' ? 'Звукова система' : 'Pronunciation & Pitch'}</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-100 font-jp">
                {lang === 'uk' ? '5 чистих голосних: Як говорити без акценту' : 'The 5 Pure Vowels: Speaking Natural Japanese'}
              </h2>

              <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
                {lang === 'uk'
                  ? 'В японській мові немає дифтонгів або розмитих звуків. Є лише 5 простих, стабільних голосних звуків: А, І, У, Е, О. Вони звучать коротко і чисто, подібно до українських голосних!'
                  : 'Japanese pronunciation is surprisingly simple: it has no sliding diphthongs, only 5 pure, crisp vowels: A, I, U, E, O. Click each sound below to hear the native pronunciation.'}
              </p>

              {/* Interactive Vowel Soundboard */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {[
                  { char: 'あ', romaji: 'A', ukApprox: '«А» як у слові мама', sound: 'あ' },
                  { char: 'い', romaji: 'I', ukApprox: '«І» як у слові ліс', sound: 'い' },
                  { char: 'う', romaji: 'U', ukApprox: '«У» розслаблене, без трубочки', sound: 'う' },
                  { char: 'え', romaji: 'E', ukApprox: '«Е» як у слові день', sound: 'え' },
                  { char: 'お', romaji: 'O', ukApprox: '«О» чітке кругле', sound: 'お' },
                ].map((v) => (
                  <button
                    key={v.romaji}
                    onClick={() => handlePlayVoice(v.sound, `vowel-${v.romaji}`)}
                    className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-950/70 border border-stone-200 dark:border-stone-800 hover:border-rose-400 dark:hover:border-rose-800 transition-all text-center group active:scale-95 flex flex-col items-center justify-between"
                  >
                    <div className="w-full flex items-center justify-between text-[10px] text-stone-400">
                      <span className="font-mono font-bold text-rose-600">{v.romaji}</span>
                      <Volume2 className="w-3.5 h-3.5 group-hover:text-rose-600 transition-colors" />
                    </div>
                    <div className="text-4xl font-bold font-jp text-stone-900 dark:text-stone-100 my-2 group-hover:scale-110 transition-transform">
                      {v.char}
                    </div>
                    <div className="text-[11px] text-stone-500 leading-snug">
                      {v.ukApprox}
                    </div>
                  </button>
                ))}
              </div>

              {/* Long Vowels & Small Tsu Guide */}
              <div className="space-y-4 pt-2">
                <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100 uppercase tracking-wider">
                  {lang === 'uk' ? 'Дві секретні особливості вимови:' : 'Two Pronunciation Rules Every Beginner Must Know:'}
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Long Vowels */}
                  <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-950/60 border border-stone-200 dark:border-stone-800 space-y-2">
                    <div className="font-bold text-sm text-stone-900 dark:text-stone-100 flex items-center justify-between">
                      <span>1. Довгі голосні (ちょうおん)</span>
                      <button
                        onClick={() => handlePlayVoice('おばさん、おばあさん', 'ch-long')}
                        className="text-xs text-rose-600 hover:underline flex items-center gap-1"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>Слухати різницю</span>
                      </button>
                    </div>
                    <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                      Довжина звуку змінює значення слова! Якщо тягнути голосну вдвічі довше:
                    </p>
                    <div className="space-y-1 text-xs">
                      <div className="flex items-center justify-between p-2 rounded bg-white dark:bg-stone-900 border border-stone-200/60 dark:border-stone-800">
                        <span className="font-jp font-bold">おばさん (obasan)</span>
                        <span className="text-stone-500">= Тітка (коротке «а»)</span>
                      </div>
                      <div className="flex items-center justify-between p-2 rounded bg-white dark:bg-stone-900 border border-stone-200/60 dark:border-stone-800">
                        <span className="font-jp font-bold text-rose-600">おばあさん (obāsan)</span>
                        <span className="text-stone-500">= Бабуся (довге «аа»)</span>
                      </div>
                    </div>
                  </div>

                  {/* Small Tsu Pause */}
                  <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-950/60 border border-stone-200 dark:border-stone-800 space-y-2">
                    <div className="font-bold text-sm text-stone-900 dark:text-stone-100 flex items-center justify-between">
                      <span>2. Маленька «цу» (っ · Пауза)</span>
                      <button
                        onClick={() => handlePlayVoice('きて、きって', 'ch-tsu')}
                        className="text-xs text-rose-600 hover:underline flex items-center gap-1"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>Слухати різницю</span>
                      </button>
                    </div>
                    <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                      Маленька <span className="font-jp font-bold text-rose-600">っ</span> не вимовляється, а створює секундну паузу (зупинку дихання) перед наступною приголосною:
                    </p>
                    <div className="space-y-1 text-xs">
                      <div className="flex items-center justify-between p-2 rounded bg-white dark:bg-stone-900 border border-stone-200/60 dark:border-stone-800">
                        <span className="font-jp font-bold">きて (kite)</span>
                        <span className="text-stone-500">= Прийди / Одягни</span>
                      </div>
                      <div className="flex items-center justify-between p-2 rounded bg-white dark:bg-stone-900 border border-stone-200/60 dark:border-stone-800">
                        <span className="font-jp font-bold text-rose-600">きって (kitte)</span>
                        <span className="text-stone-500">= Поштова марка (пауза)</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================= CHAPTER 3 ================= */}
          {activeChapter === 3 && (
            <div className="space-y-6">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wider">
                <span>{lang === 'uk' ? 'Розділ 03' : 'Chapter 03'}</span>
                <span>·</span>
                <span>{lang === 'uk' ? 'Конструкція речення' : 'Grammar & SOV Order'}</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-100 font-jp">
                {lang === 'uk' ? 'Порядок слів SOV та магія часток' : 'The SOV Blueprint & The 4 Magic Particles'}
              </h2>

              <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
                {lang === 'uk'
                  ? 'В українській або англійській ми кажемо: «Я [дієслово] їм [об\'єкт] яблуко». В японській мові дієслово ЗАВЖДИ стоїть наприкінці: «Я яблуко їм». А частки (は, を, に, か) прикріплюються після слів, вказуючи їхню роль.'
                  : 'In English we say "I [verb] eat [object] an apple" (SVO). In Japanese, the verb ALWAYS comes at the very end: "I apple eat" (SOV). Tiny postposition particles glue the sentence together.'}
              </p>

              {/* Architectural Grammar Blueprint */}
              <GrammarBlueprintIllustration lang={lang} />

              {/* The 4 Magic Particles */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100 uppercase tracking-wider">
                  {lang === 'uk' ? '4 головні частки для старту:' : 'The 4 Essential Starter Particles:'}
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3.5 rounded-xl bg-stone-50 dark:bg-stone-950/60 border border-stone-200 dark:border-stone-800">
                    <span className="font-jp font-bold text-base text-rose-600 block mb-0.5">は (читається як «wa»)</span>
                    <span className="font-semibold text-stone-800 dark:text-stone-200">Маркер теми:</span>
                    <p className="text-stone-500 mt-0.5">Вказує, про що або про кого йде мова («Щодо мене... わたしは»)</p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-stone-50 dark:bg-stone-950/60 border border-stone-200 dark:border-stone-800">
                    <span className="font-jp font-bold text-base text-sky-600 block mb-0.5">を (читається як «o»)</span>
                    <span className="font-semibold text-stone-800 dark:text-stone-200">Маркер об'єкта дії:</span>
                    <p className="text-stone-500 mt-0.5">Вказує на предмет, над яким здійснюється дія («п'ю [що?] чай を»)</p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-stone-50 dark:bg-stone-950/60 border border-stone-200 dark:border-stone-800">
                    <span className="font-jp font-bold text-base text-emerald-600 block mb-0.5">か (ka)</span>
                    <span className="font-semibold text-stone-800 dark:text-stone-200">Знак питання:</span>
                    <p className="text-stone-500 mt-0.5">Ставиться в кінці речення, перетворюючи його на запитання без зміни порядку слів!</p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-stone-50 dark:bg-stone-950/60 border border-stone-200 dark:border-stone-800">
                    <span className="font-jp font-bold text-base text-amber-600 block mb-0.5">です (desu)</span>
                    <span className="font-semibold text-stone-800 dark:text-stone-200">Ввічливе дієслово-зв'язка:</span>
                    <p className="text-stone-500 mt-0.5">Означає «є / бути» у ввічливій формі («Я студент です / Це чай です»)</p>
                  </div>
                </div>
              </div>

              {/* Interactive Sentence Constructor Simulator */}
              <div className="p-6 rounded-2xl bg-gradient-to-br from-stone-50 to-rose-50/40 dark:from-stone-950 dark:to-rose-950/20 border-2 border-rose-200/80 dark:border-rose-900/50 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Compass className="w-4 h-4 text-rose-600" />
                    <span className="text-xs font-bold uppercase tracking-wider text-stone-900 dark:text-stone-100">
                      {lang === 'uk' ? 'Інтерактивний конструктор японських речень:' : 'Interactive Sentence Builder:'}
                    </span>
                  </div>
                  <span className="text-[11px] text-stone-400">Натискайте блоки нижче</span>
                </div>

                {/* Live Generated Sentence Display */}
                <div className="p-4 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="text-xl sm:text-2xl font-bold font-jp text-stone-900 dark:text-stone-100">
                      {assembledSentenceJp}
                    </div>
                    <div className="text-xs text-stone-500 font-mono">
                      {assembledSentenceRomaji}
                    </div>
                    <div className="text-sm font-semibold text-rose-700 dark:text-rose-300">
                      🇺🇦 «{assembledSentenceUk}» <span className="font-normal text-stone-400">/ 🇬🇧 "{assembledSentenceEn}"</span>
                    </div>
                  </div>

                  <button
                    onClick={() => handlePlayVoice(assembledSentenceJp, 'sim-voice')}
                    className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shrink-0 shadow-xs"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>{lang === 'uk' ? 'Озвучити речення' : 'Hear Sentence'}</span>
                  </button>
                </div>

                {/* Building Blocks Pickers */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                  {/* Block 1: Subject + wa */}
                  <div className="space-y-1.5">
                    <span className="font-bold text-stone-500 block text-[11px]">1. Підмет (Хто?) + は</span>
                    {(['watashi', 'anata', 'tomodachi'] as const).map(s => (
                      <button
                        key={s}
                        onClick={() => setSubjectPart(s)}
                        className={`w-full py-2 px-2.5 rounded-lg border text-left font-jp transition-colors ${
                          subjectPart === s
                            ? 'bg-rose-600 text-white border-rose-600 font-bold'
                            : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-800 text-stone-800 dark:text-stone-200'
                        }`}
                      >
                        {subjectMap[s].jp} ({subjectMap[s].uk})
                      </button>
                    ))}
                  </div>

                  {/* Block 2: Object + o */}
                  <div className="space-y-1.5">
                    <span className="font-bold text-stone-500 block text-[11px]">2. Об'єкт (Що?) + を</span>
                    {(['ocha', 'sushi', 'nihongo'] as const).map(o => (
                      <button
                        key={o}
                        onClick={() => setObjectPart(o)}
                        className={`w-full py-2 px-2.5 rounded-lg border text-left font-jp transition-colors ${
                          objectPart === o
                            ? 'bg-sky-600 text-white border-sky-600 font-bold'
                            : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-800 text-stone-800 dark:text-stone-200'
                        }`}
                      >
                        {objectMap[o].cleanJp} ({objectMap[o].uk})
                      </button>
                    ))}
                  </div>

                  {/* Block 3: Verb */}
                  <div className="space-y-1.5">
                    <span className="font-bold text-stone-500 block text-[11px]">3. Дієслово (В кінці!)</span>
                    {(['nomimasu', 'tabemasu', 'benkyoushimasu'] as const).map(v => (
                      <button
                        key={v}
                        onClick={() => setVerbPart(v)}
                        className={`w-full py-2 px-2.5 rounded-lg border text-left font-jp transition-colors ${
                          verbPart === v
                            ? 'bg-amber-600 text-white border-amber-600 font-bold'
                            : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-800 text-stone-800 dark:text-stone-200'
                        }`}
                      >
                        {verbMap[v].cleanJp} ({verbMap[v].uk})
                      </button>
                    ))}
                  </div>

                  {/* Block 4: Statement vs Question */}
                  <div className="space-y-1.5">
                    <span className="font-bold text-stone-500 block text-[11px]">4. Тип речення</span>
                    <button
                      onClick={() => setIsQuestion(false)}
                      className={`w-full py-2 px-2.5 rounded-lg border text-left font-jp transition-colors ${
                        !isQuestion
                          ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900 font-bold'
                          : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-800 text-stone-800 dark:text-stone-200'
                      }`}
                    >
                      。Розповідне (.)
                    </button>
                    <button
                      onClick={() => setIsQuestion(true)}
                      className={`w-full py-2 px-2.5 rounded-lg border text-left font-jp transition-colors ${
                        isQuestion
                          ? 'bg-emerald-600 text-white border-emerald-600 font-bold'
                          : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-800 text-stone-800 dark:text-stone-200'
                      }`}
                    >
                      か？Питальне (?)
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================= CHAPTER 4 ================= */}
          {activeChapter === 4 && (
            <div className="space-y-6">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wider">
                <span>{lang === 'uk' ? 'Розділ 04' : 'Chapter 04'}</span>
                <span>·</span>
                <span>{lang === 'uk' ? 'Живі діалоги' : 'Practical Dialogues & Culture'}</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-100 font-jp">
                {lang === 'uk' ? 'Розмовні ситуації: Кафе, Знайомство та Етикет' : 'Everyday Dialogues & Cultural Etiquette'}
              </h2>

              <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
                {lang === 'uk'
                  ? 'Ось три найпоширеніші життєві ситуації, в яких ви опинитеся в Японії: замовлення їжі в кав\'ярні, знайомство та запитання про ціну. Натискайте на кожну репліку, щоб послухати природну японську інтонацію!'
                  : 'Here are three vital conversational scenarios you will face in Japan: ordering at a cafe, greeting and introducing yourself, and asking for prices.'}
              </p>

              {/* Scenario A: Kyoto Matcha Cafe Illustration */}
              <CafeSceneIllustration lang={lang} />

              {/* Dialogue 1: Ordering at a Cafe */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100 uppercase tracking-wider">
                    {lang === 'uk' ? 'Діалог 1: Як замовити їжу (Універсальна фраза)' : 'Dialogue 1: Ordering Food & Drinks'}
                  </h3>
                  <span className="text-[11px] text-stone-400">Натисніть рядок для озвучення</span>
                </div>

                <div className="space-y-2">
                  {[
                    {
                      speaker: 'Ви (Клієнт)',
                      speakerEn: 'You',
                      jp: 'すみません、これをください。',
                      romaji: 'Sumimasen, kore o kudasai.',
                      uk: 'Перепрошую, дайте це, будь ласка (показуючи на меню).',
                      en: 'Excuse me, this one please.',
                    },
                    {
                      speaker: 'Офіціант',
                      speakerEn: 'Staff',
                      jp: 'かしこまりました。少々お待ちください。',
                      romaji: 'Kashikomarimashita. Shoushou omachi kudasai.',
                      uk: 'Зрозуміло! Зачекайте хвилинку, будь ласка.',
                      en: 'Certainly! Please wait a moment.',
                    },
                    {
                      speaker: 'Офіціант',
                      speakerEn: 'Staff',
                      jp: 'お待たせいたしました。抹茶ラテです。',
                      romaji: 'Omatase itashimashita. Matcha rate desu.',
                      uk: 'Вибачте за очікування. Ваш матча-лате.',
                      en: 'Thank you for waiting. Here is your matcha latte.',
                    },
                    {
                      speaker: 'Ви (Клієнт)',
                      speakerEn: 'You',
                      jp: 'ありがとうございます！',
                      romaji: 'Arigatou gozaimasu!',
                      uk: 'Щиро дякую!',
                      en: 'Thank you very much!',
                    },
                  ].map((line, idx) => (
                    <div
                      key={idx}
                      onClick={() => handlePlayVoice(line.jp, `dial-1-${idx}`)}
                      className="p-3.5 rounded-xl border border-stone-200 dark:border-stone-800 hover:border-rose-300 dark:hover:border-rose-900/60 bg-stone-50/50 dark:bg-stone-950/50 hover:bg-white dark:hover:bg-stone-900 cursor-pointer transition-all flex items-start justify-between gap-3 group"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600 bg-rose-50 dark:bg-rose-950 px-2 py-0.5 rounded">
                            {lang === 'uk' ? line.speaker : line.speakerEn}
                          </span>
                          <span className="text-base font-bold font-jp text-stone-900 dark:text-stone-100">
                            {line.jp}
                          </span>
                        </div>
                        <div className="text-xs text-stone-400 font-mono">
                          {line.romaji}
                        </div>
                        <div className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                          🇺🇦 {line.uk}
                        </div>
                      </div>
                      <Volume2 className="w-4 h-4 text-stone-400 group-hover:text-rose-600 transition-colors shrink-0 mt-1" />
                    </div>
                  ))}
                </div>
              </div>

              {/* Scenario B: Greeting & Bowing Illustration */}
              <div className="pt-2">
                <GreetingSceneIllustration lang={lang} />
              </div>

              {/* Dialogue 2: Self Introduction */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100 uppercase tracking-wider">
                  {lang === 'uk' ? 'Діалог 2: Самопрезентація (Джікошьокай)' : 'Dialogue 2: Self-Introduction (Jikoshoukai)'}
                </h3>

                <div className="space-y-2">
                  {[
                    {
                      speaker: 'Співрозмовник',
                      speakerEn: 'Partner',
                      jp: '初めまして！田中です。',
                      romaji: 'Hajimemashite! Tanaka desu.',
                      uk: 'Приємно познайомитись! Я Танака.',
                      en: 'Nice to meet you! I am Tanaka.',
                    },
                    {
                      speaker: 'Ви',
                      speakerEn: 'You',
                      jp: '初めまして！オレグです。ウクライナから来ました。',
                      romaji: 'Hajimemashite! Oleg desu. Ukuraina kara kimashita.',
                      uk: 'Приємно познайомитись! Я Олег. Приїхав з України.',
                      en: 'Nice to meet you! I am Oleg. I came from Ukraine.',
                    },
                    {
                      speaker: 'Ви',
                      speakerEn: 'You',
                      jp: 'よろしくお願いいたします！',
                      romaji: 'Yoroshiku onegai itashimasu!',
                      uk: 'Прошу вашої прихильності (дуже ввічлива фраза для партнерства).',
                      en: 'Please treat me favorably / Nice to work with you!',
                    },
                  ].map((line, idx) => (
                    <div
                      key={idx}
                      onClick={() => handlePlayVoice(line.jp, `dial-2-${idx}`)}
                      className="p-3.5 rounded-xl border border-stone-200 dark:border-stone-800 hover:border-rose-300 dark:hover:border-rose-900/60 bg-stone-50/50 dark:bg-stone-950/50 hover:bg-white dark:hover:bg-stone-900 cursor-pointer transition-all flex items-start justify-between gap-3 group"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600 bg-rose-50 dark:bg-rose-950 px-2 py-0.5 rounded">
                            {lang === 'uk' ? line.speaker : line.speakerEn}
                          </span>
                          <span className="text-base font-bold font-jp text-stone-900 dark:text-stone-100">
                            {line.jp}
                          </span>
                        </div>
                        <div className="text-xs text-stone-400 font-mono">
                          {line.romaji}
                        </div>
                        <div className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                          🇺🇦 {line.uk}
                        </div>
                      </div>
                      <Volume2 className="w-4 h-4 text-stone-400 group-hover:text-rose-600 transition-colors shrink-0 mt-1" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ================= CHAPTER 5 ================= */}
          {activeChapter === 5 && (
            <div className="space-y-6">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wider">
                <span>{lang === 'uk' ? 'Розділ 05' : 'Chapter 05'}</span>
                <span>·</span>
                <span>{lang === 'uk' ? 'Числа та час' : 'Numbers & Counting'}</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-100 font-jp">
                {lang === 'uk' ? 'Числа від 1 до 100: Проста логічна формула' : 'Numbers 1 to 100 & Telling Time'}
              </h2>

              <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
                {lang === 'uk'
                  ? 'Японська система числення — одна з найпростіших у світі! Вам достатньо вивчити цифри від 1 до 10, а далі числа складаються як конструктор LEGO: 11 = 10 + 1 (juu-ichi), 20 = 2 × 10 (ni-juu).'
                  : 'Japanese counting is beautifully logical. Once you know 1 to 10, all numbers up to 99 are built like LEGO blocks: 11 = 10 + 1 (juu-ichi), 20 = 2 x 10 (ni-juu).'}
              </p>

              {/* Numbers 1-10 Grid with Voice */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {[
                  { num: 1, kanji: '一', kana: 'いち', romaji: 'ichi', uk: 'Один' },
                  { num: 2, kanji: '二', kana: 'に', romaji: 'ni', uk: 'Два' },
                  { num: 3, kanji: '三', kana: 'さん', romaji: 'san', uk: 'Три' },
                  { num: 4, kanji: '四', kana: 'よん', romaji: 'yon', uk: 'Чотири' },
                  { num: 5, kanji: '五', kana: 'ご', romaji: 'go', uk: 'П\'ять' },
                  { num: 6, kanji: '六', kana: 'ろく', romaji: 'roku', uk: 'Шість' },
                  { num: 7, kanji: '七', kana: 'なな', romaji: 'nana', uk: 'Сім' },
                  { num: 8, kanji: '八', kana: 'はち', romaji: 'hachi', uk: 'Вісім' },
                  { num: 9, kanji: '九', kana: 'きゅう', romaji: 'kyuu', uk: 'Дев\'ять' },
                  { num: 10, kanji: '十', kana: 'じゅう', romaji: 'juu', uk: 'Десять' },
                ].map(n => (
                  <button
                    key={n.num}
                    onClick={() => handlePlayVoice(n.kana, `num-${n.num}`)}
                    className="p-3 rounded-2xl bg-stone-50 dark:bg-stone-950/70 border border-stone-200 dark:border-stone-800 hover:border-rose-400 transition-all text-center group active:scale-95"
                  >
                    <div className="flex items-center justify-between text-[11px] text-stone-400 font-mono">
                      <span>#{n.num}</span>
                      <Volume2 className="w-3.5 h-3.5 group-hover:text-rose-600 transition-colors" />
                    </div>
                    <div className="text-3xl font-bold font-jp text-stone-900 dark:text-stone-100 my-1 group-hover:scale-105 transition-transform">
                      {n.kanji}
                    </div>
                    <div className="text-xs font-semibold text-rose-600 font-jp">
                      {n.kana}
                    </div>
                    <div className="text-[10px] text-stone-400 font-mono">
                      "{n.romaji}" · {n.uk}
                    </div>
                  </button>
                ))}
              </div>

              {/* Asking for Prices & Telling Time */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-950/60 border border-stone-200 dark:border-stone-800 space-y-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 block">
                    {lang === 'uk' ? 'Як запитати ціну в магазині:' : 'Asking Prices in Stores:'}
                  </span>
                  <div className="flex items-center justify-between p-3 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
                    <div>
                      <div className="font-bold font-jp text-stone-900 dark:text-stone-100 text-sm">
                        これはいくらですか？
                      </div>
                      <div className="text-xs text-stone-400 font-mono">Kore wa ikura desu ka?</div>
                      <div className="text-xs text-stone-600 dark:text-stone-300 mt-0.5">
                        🇺🇦 «Скільки це коштує?»
                      </div>
                    </div>
                    <button
                      onClick={() => handlePlayVoice('これはいくらですか？', 'price-q')}
                      className="p-2 text-stone-400 hover:text-rose-600"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-950/60 border border-stone-200 dark:border-stone-800 space-y-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 block">
                    {lang === 'uk' ? 'Як назвати час (Години + じ):' : 'Telling Time (Number + ji):'}
                  </span>
                  <div className="flex items-center justify-between p-3 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
                    <div>
                      <div className="font-bold font-jp text-stone-900 dark:text-stone-100 text-sm">
                        今、三時（さんじ）です。
                      </div>
                      <div className="text-xs text-stone-400 font-mono">Ima, san-ji desu.</div>
                      <div className="text-xs text-stone-600 dark:text-stone-300 mt-0.5">
                        🇺🇦 «Зараз 3-тя година.»
                      </div>
                    </div>
                    <button
                      onClick={() => handlePlayVoice('今、三時です', 'time-ex')}
                      className="p-2 text-stone-400 hover:text-rose-600"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================= CHAPTER 6 ================= */}
          {activeChapter === 6 && (
            <div className="space-y-6">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wider">
                <span>{lang === 'uk' ? 'Розділ 06' : 'Chapter 06'}</span>
                <span>·</span>
                <span>{lang === 'uk' ? 'Методика навчання' : 'Roadmap & SRS Routine'}</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-100 font-jp">
                {lang === 'uk' ? '15 хвилин на день: Секрет тривалого успіху' : 'The 15-Minute Daily Habit & Spaced Repetition'}
              </h2>

              <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
                {lang === 'uk'
                  ? 'Головна помилка новачків — вчити мову по 3 години раз на тиждень. Мозок забуває 80% матеріалу вже за 48 годин. Наш застосунок використовує алгоритм інтервальних повторень (Spaced Repetition System), щоб повертати картки в ідеальний момент перед тим, як ви їх забудете.'
                  : 'The biggest mistake is binge-studying for hours once a week. The human brain forgets 80% within 48 hours. Our app uses Spaced Repetition to schedule cards at the exact moment of recall.'}
              </p>

              {/* 3 Golden Rules */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-950/70 border border-stone-200 dark:border-stone-800 space-y-2">
                  <div className="w-8 h-8 rounded-lg bg-rose-100 dark:bg-rose-950 text-rose-600 flex items-center justify-center font-bold text-sm">
                    1
                  </div>
                  <h4 className="font-bold text-stone-900 dark:text-stone-100 text-sm">
                    {lang === 'uk' ? 'Регулярність > Тривалість' : 'Consistency > Intensity'}
                  </h4>
                  <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                    15 хвилин щодня створюють стійкі нейронні зв'язки швидше, ніж довгі виснажливі марафони.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-950/70 border border-stone-200 dark:border-stone-800 space-y-2">
                  <div className="w-8 h-8 rounded-lg bg-rose-100 dark:bg-rose-950 text-rose-600 flex items-center justify-center font-bold text-sm">
                    2
                  </div>
                  <h4 className="font-bold text-stone-900 dark:text-stone-100 text-sm">
                    {lang === 'uk' ? 'Завжди повторюйте вголос' : 'Always Speak Aloud'}
                  </h4>
                  <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                    Слухайте аудіо кнопки і промовляйте японські слова вголос. М'язова пам'ять язика прискорює навчання вдвічі.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-950/70 border border-stone-200 dark:border-stone-800 space-y-2">
                  <div className="w-8 h-8 rounded-lg bg-rose-100 dark:bg-rose-950 text-rose-600 flex items-center justify-center font-bold text-sm">
                    3
                  </div>
                  <h4 className="font-bold text-stone-900 dark:text-stone-100 text-sm">
                    {lang === 'uk' ? 'Будьте чесні з кнопкою «Знову»' : 'Be Honest with Ratings'}
                  </h4>
                  <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                    Якщо сумніваєтесь — натискайте «Знову». Картка повернеться в кінці сесії для закріплення.
                  </p>
                </div>
              </div>

              {/* Big CTA to Start Study */}
              <div className="p-6 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900/60 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="space-y-1 text-center sm:text-left">
                  <h4 className="font-bold text-stone-900 dark:text-stone-100 text-base">
                    {lang === 'uk' ? 'Готові до першої сесії у флешкартках?' : 'Ready for your first flashcard study session?'}
                  </h4>
                  <p className="text-xs text-stone-600 dark:text-stone-400">
                    {lang === 'uk' 
                      ? 'Почніть із базових 10 фраз для виживання: Konnichiwa, Arigatou, Sumimasen.'
                      : 'Drill the 10 core survival expressions with 3D flip cards and native speech.'}
                  </p>
                </div>
                <button
                  onClick={() => onOpenDeckStudy('deck-zero-survival')}
                  className="px-6 py-3 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-sm font-semibold shadow-md active:scale-95 transition-all flex items-center gap-2 shrink-0"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>{lang === 'uk' ? 'Почати навчання зараз' : 'Start Study Now'}</span>
                </button>
              </div>
            </div>
          )}

          {/* Chapter Completion Footer */}
          {(() => {
            const isCurrentRead = completedChapters.includes(activeChapter);
            const hasNextChapter = activeChapter < chapters.length;
            return (
              <div className="pt-5 border-t border-stone-200/80 dark:border-stone-800 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onToggleChapterComplete(activeChapter)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-medium border transition-all cursor-pointer ${
                    isCurrentRead
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/15'
                      : 'bg-stone-50 dark:bg-stone-950/60 border-stone-200 dark:border-stone-800 text-stone-700 dark:text-stone-200 hover:border-rose-300 dark:hover:border-rose-800 hover:text-rose-600 dark:hover:text-rose-400'
                  }`}
                >
                  {isCurrentRead ? (
                    <>
                      <span>{lang === 'uk' ? 'Прочитано ✓' : 'Read ✓'}</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>{lang === 'uk' ? 'Позначити як прочитано' : 'Mark as read'}</span>
                    </>
                  )}
                </button>

                {hasNextChapter && (
                  <button
                    type="button"
                    onClick={() => setActiveChapter(activeChapter + 1)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 transition-colors cursor-pointer"
                  >
                    <span>{lang === 'uk' ? 'Наступний розділ' : 'Next chapter'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            );
          })()}
          </div>
        </div>
      </div>
    </div>
  );
};
