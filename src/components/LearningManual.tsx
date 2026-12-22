import React, { useEffect, useState } from 'react';
import {
  Volume2,
  Sparkles,
  Check,
  ArrowRight,
  Compass,
  Play,
  ChevronRight,
  Lock,
} from 'lucide-react';
import { AppLanguage } from '../types';
import { playJapaneseSpeech } from '../utils/audio';
import {
  WritingSystemsIllustration,
  GrammarBlueprintIllustration,
  CafeSceneIllustration,
  GreetingSceneIllustration,
} from './ManualIllustrations';

interface LearningManualProps {
  lang: AppLanguage;
  isPro: boolean;
  onOpenPricing: () => void;
  completedChapters: number[];
  onToggleChapterComplete: (chapterId: number) => void;
  onOpenDeckStudy: (deckId: string) => void;
  onGoToKana: () => void;
}

export const LearningManual: React.FC<LearningManualProps> = ({
  lang,
  isPro,
  onOpenPricing,
  completedChapters,
  onToggleChapterComplete,
  onOpenDeckStudy,
  onGoToKana,
}) => {
  const [activeChapter, setActiveChapter] = useState<number>(1);
  const [, setPlayingAudioId] = useState<string | null>(null);

  useEffect(() => {
    if (!isPro && activeChapter > 1) {
      setActiveChapter(1);
    }
  }, [isPro, activeChapter]);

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
    ocha: {
      jp: 'お茶（おちゃ）を',
      cleanJp: 'お茶を',
      romaji: 'ocha o',
      uk: 'зелений чай',
      en: 'green tea',
    },
    sushi: {
      jp: '寿司（すし）を',
      cleanJp: '寿司を',
      romaji: 'sushi o',
      uk: 'суші',
      en: 'sushi',
    },
    nihongo: {
      jp: '日本語（にほんご）を',
      cleanJp: '日本語を',
      romaji: 'nihongo o',
      uk: 'японську мову',
      en: 'Japanese',
    },
  };

  const verbMap = {
    nomimasu: {
      jp: '飲みます',
      cleanJp: 'のみます',
      romaji: 'nomimasu',
      uk: "п'ю",
      en: 'drink',
    },
    tabemasu: {
      jp: '食べます',
      cleanJp: 'たべます',
      romaji: 'tabemasu',
      uk: 'їм',
      en: 'eat',
    },
    benkyoushimasu: {
      jp: '勉強します',
      cleanJp: 'べんきょうします',
      romaji: 'benkyou shimasu',
      uk: 'вивчаю',
      en: 'study',
    },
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
    <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-10 sm:pt-12 pb-12 space-y-8 animate-in fade-in duration-200">
      {/* Header Banner */}
      <div className="bg-white border border-[#E2E8E4] rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8F3EC] text-[#2D7A4E] border border-[#C5DFD0] text-xs font-semibold tracking-wide">
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                {lang === 'uk' ? 'Покроковий самовчитель з нуля' : 'Step-by-Step Beginner Manual'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#1F2924] font-jp tracking-tight">
              {lang === 'uk'
                ? 'Японська мова з нуля: Повний підручник'
                : 'Japanese From Scratch: Complete Beginner Guide'}
            </h1>
            <p className="text-sm text-[#5C6B63] leading-relaxed">
              {lang === 'uk'
                ? 'Без заплутаної граматики та сухої теорії. Тут зібрано все найважливіше: ілюстрації, схеми побудови речень, живі діалоги та озвучені носіями приклади з українським перекладом.'
                : 'No dry academic jargon. Learn how Japanese actually works with clear illustrations, sentence structure blueprints, real cafe dialogues, and native audio.'}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 shrink-0 w-full md:w-auto">
            <button
              onClick={() => onOpenDeckStudy('deck-zero-survival')}
              className="px-4 py-2.5 bg-[#2D7A4E] hover:bg-[#23613D] text-white rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 shadow-sm flex items-center justify-center gap-2 cursor-pointer"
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
        <div className="lg:col-span-4 space-y-2 bg-white border border-[#E2E8E4] rounded-2xl p-4 shadow-sm lg:sticky lg:top-24">
          <div className="space-y-2.5 pb-3 border-b border-[#E2E8E4]">
            <div className="flex items-center justify-between text-xs font-semibold text-[#5C6B63]">
              <span>{lang === 'uk' ? 'Зміст курсу' : 'Manual Chapters'}</span>
              <span
                className={`tabular-nums ${
                  completedChapters.length === chapters.length
                    ? 'text-[#2D7A4E]'
                    : 'text-[#1F2924]'
                }`}
              >
                {lang === 'uk'
                  ? `Прочитано: ${completedChapters.length} / ${chapters.length}`
                  : `Read: ${completedChapters.length} / ${chapters.length}`}
              </span>
            </div>
            <div className="w-full h-1.5 bg-[#E2E8E4] rounded-full overflow-hidden">
              <div
                className="h-full rounded-full bg-[#2D7A4E] transition-all duration-200"
                style={{
                  width: `${Math.round((completedChapters.length / chapters.length) * 100)}%`,
                }}
              />
            </div>
          </div>

          <div className="space-y-1.5 pt-2">
            {chapters.map((ch) => {
              const isLocked = !isPro && ch.id > 1;
              const isActive = activeChapter === ch.id && !isLocked;
              const isCompleted = completedChapters.includes(ch.id);
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => {
                    if (isLocked) {
                      onOpenPricing();
                      return;
                    }
                    setActiveChapter(ch.id);
                  }}
                  title={
                    isLocked
                      ? lang === 'uk'
                        ? 'Доступно в Komorebi Pro'
                        : 'Available in Komorebi Pro'
                      : undefined
                  }
                  className={`w-full text-left p-3 rounded-xl transition-all duration-200 flex items-start gap-3 cursor-pointer ${
                    isActive
                      ? 'bg-[#E8F3EC] border border-[#C5DFD0] text-[#1F2924] shadow-2xs'
                      : isLocked
                        ? 'hover:bg-[#F4F7F5] text-[#5C6B63]/80 border border-transparent opacity-80'
                        : 'hover:bg-[#F4F7F5] text-[#5C6B63] border border-transparent'
                  }`}
                >
                  <span
                    className={`text-xs font-mono font-bold px-2 py-0.5 rounded-md shrink-0 ${
                      isActive
                        ? 'bg-[#2D7A4E] text-white'
                        : isLocked
                          ? 'bg-[#F4F7F5] text-[#8A9991]'
                          : isCompleted
                            ? 'bg-[#EDF8F1] text-[#2D7A4E]'
                            : 'bg-[#F4F7F5] text-[#5C6B63]'
                    }`}
                  >
                    {ch.num}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-xs font-bold truncate ${
                          isLocked ? 'text-[#5C6B63]' : 'text-[#1F2924]'
                        }`}
                      >
                        {lang === 'uk' ? ch.titleUk : ch.titleEn}
                      </span>
                      {isLocked ? (
                        <Lock className="w-3.5 h-3.5 text-[#92620A] shrink-0" />
                      ) : isCompleted ? (
                        <Check className="w-3.5 h-3.5 text-[#2D7A4E] shrink-0" />
                      ) : null}
                    </div>
                    <div className="text-[11px] text-[#5C6B63] truncate mt-0.5">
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
            className="bg-white border border-[#E2E8E4] rounded-2xl p-6 sm:p-8 shadow-sm space-y-6 animate-in fade-in"
          >
            {/* ================= CHAPTER 1 ================= */}
            {activeChapter === 1 && (
              <div className="space-y-6">
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#2D7A4E] uppercase tracking-wider">
                  <span>{lang === 'uk' ? 'Розділ 01' : 'Chapter 01'}</span>
                  <span>·</span>
                  <span>{lang === 'uk' ? 'Фундамент мови' : 'Language Foundation'}</span>
                </div>

                <h2 className="text-2xl sm:text-3xl font-bold text-[#1F2924] font-jp">
                  {lang === 'uk'
                    ? 'Як влаштоване японське письмо'
                    : 'The Three Japanese Writing Systems'}
                </h2>

                <p className="text-sm text-[#5C6B63] leading-relaxed">
                  {lang === 'uk'
                    ? 'Японська мова не схожа на європейські мови: вона використовує три різні системи письма одночасно в одному реченні! Це може здатися складним, але в кожного знака є своя чітка роль.'
                    : 'Japanese uses three distinct writing scripts in a single sentence! This sounds intimidating at first, but each script serves a clear, logical purpose.'}
                </p>

                {/* Educational Illustration */}
                <WritingSystemsIllustration lang={lang} />

                {/* 3 Writing Scripts Breakdown */}
                <div className="space-y-3">
                  <h3 className="text-sm font-bold text-[#1F2924] uppercase tracking-wider">
                    {lang === 'uk' ? 'Три абетки під мікроскопом:' : 'The 3 Scripts Explained:'}
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Hiragana */}
                    <div className="p-4 rounded-2xl bg-[#F0F7F2] border border-[#C5DFD0] space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#2D7A4E] font-jp text-lg">
                          あ (Хірагана)
                        </span>
                        <span className="text-[10px] font-mono font-bold text-[#2D7A4E] bg-white border border-[#C5DFD0] px-2 py-0.5 rounded-md">
                          46 знаків
                        </span>
                      </div>
                      <p className="text-xs text-[#5C6B63] leading-relaxed">
                        {lang === 'uk'
                          ? "М'які закруглені літери. Позначають звуки складів. Використовуються для закінчень дієслів, часток та базових японських слів."
                          : 'Soft, curved syllables. Used for native grammar endings, particles, and core vocabulary.'}
                      </p>
                      <div className="text-xs font-mono text-[#5C6B63] pt-1.5 border-t border-[#C5DFD0]/70">
                        Приклад: <span className="font-jp font-bold text-[#1F2924]">ありがとう</span> (Дякую)
                      </div>
                    </div>

                    {/* Katakana */}
                    <div className="p-4 rounded-2xl bg-[#EDF7F5] border border-[#BEE2DA] space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#1F695B] font-jp text-lg">
                          ア (Катакана)
                        </span>
                        <span className="text-[10px] font-mono font-bold text-[#2D8A78] bg-white border border-[#BEE2DA] px-2 py-0.5 rounded-md">
                          46 знаків
                        </span>
                      </div>
                      <p className="text-xs text-[#5C6B63] leading-relaxed">
                        {lang === 'uk'
                          ? 'Кутасті геометричні літери з абсолютно тими ж 46 звуками! Служать для слів, запозичених з англійської чи інших мов.'
                          : 'Sharp, angular signs representing the exact same 46 sounds. Reserved for foreign loanwords and names.'}
                      </p>
                      <div className="text-xs font-mono text-[#5C6B63] pt-1.5 border-t border-[#BEE2DA]/70">
                        Приклад: <span className="font-jp font-bold text-[#1F2924]">コーヒー</span> (Кава / Coffee)
                      </div>
                    </div>

                    {/* Kanji */}
                    <div className="p-4 rounded-2xl bg-[#FBF5E6] border border-[#E8D4A4] space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#92620A] font-jp text-lg">
                          木 (Кандзі)
                        </span>
                        <span className="text-[10px] font-mono font-bold text-[#92620A] bg-white border border-[#E8D4A4] px-2 py-0.5 rounded-md">
                          Ієрогліфи
                        </span>
                      </div>
                      <p className="text-xs text-[#5C6B63] leading-relaxed">
                        {lang === 'uk'
                          ? 'Знаки, запозичені з Китаю, що несуть цілісне значення (дерево, сонце, людина). Вони роблять текст компактним і легко читабельним.'
                          : 'Idea-characters representing meaning (tree, fire, person). They allow quick visual parsing of concepts.'}
                      </p>
                      <div className="text-xs font-mono text-[#5C6B63] pt-1.5 border-t border-[#E8D4A4]/70">
                        Приклад: <span className="font-jp font-bold text-[#1F2924]">日本</span> (Японія = Ніхон)
                      </div>
                    </div>
                  </div>
                </div>

                {/* Anatomy of a Real Japanese Sentence */}
                <div className="p-5 rounded-2xl bg-[#F4F7F5] border border-[#E2E8E4] space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#1F2924]">
                      {lang === 'uk' ? 'Анатомія реального речення:' : 'Anatomy of a Real Sentence:'}
                    </span>
                    <button
                      onClick={() => handlePlayVoice('私はカフェでコーヒーを飲みます', 'sent-1')}
                      className="text-xs text-[#2D7A4E] font-semibold flex items-center gap-1 hover:underline cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>{lang === 'uk' ? 'Прослухати речення' : 'Listen Sentence'}</span>
                    </button>
                  </div>

                  <div className="text-lg sm:text-2xl font-bold font-jp text-[#1F2924] tracking-wide flex flex-wrap items-center gap-1.5 py-1">
                    <span className="text-[#92620A] underline decoration-[#E8D4A4]">私</span>
                    <span className="text-[#2D7A4E]">は</span>
                    <span className="text-[#2D8A78] underline decoration-[#BEE2DA]">カフェ</span>
                    <span className="text-[#2D7A4E]">で</span>
                    <span className="text-[#2D8A78] underline decoration-[#BEE2DA]">コーヒー</span>
                    <span className="text-[#2D7A4E]">を</span>
                    <span className="text-[#92620A] underline decoration-[#E8D4A4]">飲</span>
                    <span className="text-[#2D7A4E]">みます。</span>
                  </div>

                  <div className="text-xs text-[#5C6B63] font-mono">
                    Watashi wa kafe de koohii o nomimasu.
                  </div>

                  <div className="text-sm font-semibold text-[#1F2924]">
                    🇺🇦 «Я п&apos;ю каву в кав&apos;ярні.»{' '}
                    <span className="font-normal text-[#5C6B63]">
                      / 🇬🇧 &quot;I drink coffee at a cafe.&quot;
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 text-[11px] text-[#5C6B63]">
                    <div className="flex items-center gap-1.5">
                      <div className="w-2.5 h-2.5 rounded-full bg-[#92620A] shrink-0" />
                      <span>
                        <strong className="text-[#1F2924]">Кандзі:</strong> 私 (я), 飲 (пити)
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="w-2.5 h-2.5 rounded-full bg-[#2D8A78] shrink-0" />
                      <span>
                        <strong className="text-[#1F2924]">Катакана:</strong> カフェ, コーヒー
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="w-2.5 h-2.5 rounded-full bg-[#2D7A4E] shrink-0" />
                      <span>
                        <strong className="text-[#1F2924]">Хірагана:</strong> は, で, を, みます
                      </span>
                    </div>
                  </div>
                </div>

                {/* Action Link to Kana Academy */}
                <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-[#5C6B63]">
                    {lang === 'uk'
                      ? 'Готові вивчити перші знаки?'
                      : 'Ready to master your first letters?'}
                  </span>
                  <button
                    onClick={onGoToKana}
                    className="px-4 py-2 bg-[#2D7A4E] hover:bg-[#23613D] text-white rounded-xl text-xs font-semibold transition-all duration-200 flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>
                      {lang === 'uk' ? 'Відкрити тренажер Кана Академії' : 'Open Kana Academy'}
                    </span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* ================= CHAPTER 2 ================= */}
            {activeChapter === 2 && (
              <div className="space-y-6">
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#2D7A4E] uppercase tracking-wider">
                  <span>{lang === 'uk' ? 'Розділ 02' : 'Chapter 02'}</span>
                  <span>·</span>
                  <span>{lang === 'uk' ? 'Звукова система' : 'Pronunciation & Pitch'}</span>
                </div>

                <h2 className="text-2xl sm:text-3xl font-bold text-[#1F2924] font-jp">
                  {lang === 'uk'
                    ? '5 чистих голосних: Як говорити без акценту'
                    : 'The 5 Pure Vowels: Speaking Natural Japanese'}
                </h2>

                <p className="text-sm text-[#5C6B63] leading-relaxed">
                  {lang === 'uk'
                    ? 'В японській мові немає дифтонгів або розмитих звуків. Є лише 5 простих, стабільних голосних звуків: А, І, У, Е, О. Вони звучать коротко і чисто, подібно до українських голосних!'
                    : 'Japanese pronunciation is surprisingly simple: it has no sliding diphthongs, only 5 pure, crisp vowels: A, I, U, E, O. Click each sound below to hear the native pronunciation.'}
                </p>

                {/* Interactive Vowel Soundboard */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {[
                    { char: 'あ', romaji: 'A', ukApprox: '«А» як у слові мама', sound: 'あ' },
                    { char: 'い', romaji: 'I', ukApprox: '«І» як у слові ліс', sound: 'い' },
                    {
                      char: 'う',
                      romaji: 'U',
                      ukApprox: '«У» розслаблене, без трубочки',
                      sound: 'う',
                    },
                    { char: 'え', romaji: 'E', ukApprox: '«Е» як у слові день', sound: 'え' },
                    { char: 'お', romaji: 'O', ukApprox: '«О» чітке кругле', sound: 'お' },
                  ].map((v) => (
                    <button
                      key={v.romaji}
                      onClick={() => handlePlayVoice(v.sound, `vowel-${v.romaji}`)}
                      className="p-4 rounded-2xl bg-[#F4F7F5] border border-[#E2E8E4] hover:border-[#2D7A4E]/60 hover:bg-white transition-all duration-200 text-center group active:scale-95 flex flex-col items-center justify-between cursor-pointer"
                    >
                      <div className="w-full flex items-center justify-between text-[10px] text-[#5C6B63]">
                        <span className="font-mono font-bold text-[#2D7A4E]">{v.romaji}</span>
                        <Volume2 className="w-3.5 h-3.5 text-[#8C9B93] group-hover:text-[#2D7A4E] transition-colors" />
                      </div>
                      <div className="text-4xl font-bold font-jp text-[#1F2924] my-2 group-hover:text-[#2D7A4E] group-hover:scale-110 transition-all duration-200">
                        {v.char}
                      </div>
                      <div className="text-[11px] text-[#5C6B63] leading-snug">
                        {v.ukApprox}
                      </div>
                    </button>
                  ))}
                </div>

                {/* Long Vowels & Small Tsu Guide */}
                <div className="space-y-4 pt-2">
                  <h3 className="text-sm font-bold text-[#1F2924] uppercase tracking-wider">
                    {lang === 'uk'
                      ? 'Дві секретні особливості вимови:'
                      : 'Two Pronunciation Rules Every Beginner Must Know:'}
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Long Vowels */}
                    <div className="p-4 rounded-2xl bg-[#F4F7F5] border border-[#E2E8E4] space-y-2.5">
                      <div className="font-bold text-sm text-[#1F2924] flex items-center justify-between gap-2">
                        <span>1. Довгі голосні (ちょうおん)</span>
                        <button
                          onClick={() => handlePlayVoice('おばさん、おばあさん', 'ch-long')}
                          className="text-xs text-[#2D7A4E] hover:underline flex items-center gap-1 shrink-0 cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>Слухати різницю</span>
                        </button>
                      </div>
                      <p className="text-xs text-[#5C6B63] leading-relaxed">
                        Довжина звуку змінює значення слова! Якщо тягнути голосну вдвічі довше:
                      </p>
                      <div className="space-y-1.5 text-xs">
                        <div className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-[#E2E8E4]">
                          <span className="font-jp font-bold text-[#1F2924]">おばさん (obasan)</span>
                          <span className="text-[#5C6B63]">= Тітка (коротке «а»)</span>
                        </div>
                        <div className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-[#C5DFD0]">
                          <span className="font-jp font-bold text-[#2D7A4E]">
                            おばあさん (obāsan)
                          </span>
                          <span className="text-[#5C6B63]">= Бабуся (довге «аа»)</span>
                        </div>
                      </div>
                    </div>

                    {/* Small Tsu Pause */}
                    <div className="p-4 rounded-2xl bg-[#F4F7F5] border border-[#E2E8E4] space-y-2.5">
                      <div className="font-bold text-sm text-[#1F2924] flex items-center justify-between gap-2">
                        <span>2. Маленька «цу» (っ · Пауза)</span>
                        <button
                          onClick={() => handlePlayVoice('きて、きって', 'ch-tsu')}
                          className="text-xs text-[#2D7A4E] hover:underline flex items-center gap-1 shrink-0 cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>Слухати різницю</span>
                        </button>
                      </div>
                      <p className="text-xs text-[#5C6B63] leading-relaxed">
                        Маленька <span className="font-jp font-bold text-[#2D7A4E]">っ</span> не
                        вимовляється, а створює секундну паузу (зупинку дихання) перед наступною
                        приголосною:
                      </p>
                      <div className="space-y-1.5 text-xs">
                        <div className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-[#E2E8E4]">
                          <span className="font-jp font-bold text-[#1F2924]">きて (kite)</span>
                          <span className="text-[#5C6B63]">= Прийди / Одягни</span>
                        </div>
                        <div className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-[#C5DFD0]">
                          <span className="font-jp font-bold text-[#2D7A4E]">きって (kitte)</span>
                          <span className="text-[#5C6B63]">= Поштова марка (пауза)</span>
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
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#2D7A4E] uppercase tracking-wider">
                  <span>{lang === 'uk' ? 'Розділ 03' : 'Chapter 03'}</span>
                  <span>·</span>
                  <span>{lang === 'uk' ? 'Конструкція речення' : 'Grammar & SOV Order'}</span>
                </div>

                <h2 className="text-2xl sm:text-3xl font-bold text-[#1F2924] font-jp">
                  {lang === 'uk'
                    ? 'Порядок слів SOV та магія часток'
                    : 'The SOV Blueprint & The 4 Magic Particles'}
                </h2>

                <p className="text-sm text-[#5C6B63] leading-relaxed">
                  {lang === 'uk'
                    ? "В українській або англійській ми кажемо: «Я [дієслово] їм [об'єкт] яблуко». В японській мові дієслово ЗАВЖДИ стоїть наприкінці: «Я яблуко їм». А частки (は, を, に, か) прикріплюються після слів, вказуючи їхню роль."
                    : 'In English we say "I [verb] eat [object] an apple" (SVO). In Japanese, the verb ALWAYS comes at the very end: "I apple eat" (SOV). Tiny postposition particles glue the sentence together.'}
                </p>

                {/* Architectural Grammar Blueprint */}
                <GrammarBlueprintIllustration lang={lang} />

                {/* The 4 Magic Particles */}
                <div className="space-y-3">
                  <h3 className="text-sm font-bold text-[#1F2924] uppercase tracking-wider">
                    {lang === 'uk'
                      ? '4 головні частки для старту:'
                      : 'The 4 Essential Starter Particles:'}
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-4 rounded-xl bg-[#F4F7F5] border border-[#E2E8E4]">
                      <span className="font-jp font-bold text-base text-[#2D7A4E] block mb-0.5">
                        は (читається як «wa»)
                      </span>
                      <span className="font-semibold text-[#1F2924]">Маркер теми:</span>
                      <p className="text-[#5C6B63] mt-0.5">
                        Вказує, про що або про кого йде мова («Щодо мене... わたしは»)
                      </p>
                    </div>

                    <div className="p-4 rounded-xl bg-[#F4F7F5] border border-[#E2E8E4]">
                      <span className="font-jp font-bold text-base text-[#2D8A78] block mb-0.5">
                        を (читається як «o»)
                      </span>
                      <span className="font-semibold text-[#1F2924]">Маркер об&apos;єкта дії:</span>
                      <p className="text-[#5C6B63] mt-0.5">
                        Вказує на предмет, над яким здійснюється дія («п&apos;ю [що?] чай を»)
                      </p>
                    </div>

                    <div className="p-4 rounded-xl bg-[#F4F7F5] border border-[#E2E8E4]">
                      <span className="font-jp font-bold text-base text-[#42A86E] block mb-0.5">
                        か (ka)
                      </span>
                      <span className="font-semibold text-[#1F2924]">Знак питання:</span>
                      <p className="text-[#5C6B63] mt-0.5">
                        Ставиться в кінці речення, перетворюючи його на запитання без зміни порядку
                        слів!
                      </p>
                    </div>

                    <div className="p-4 rounded-xl bg-[#F4F7F5] border border-[#E2E8E4]">
                      <span className="font-jp font-bold text-base text-[#92620A] block mb-0.5">
                        です (desu)
                      </span>
                      <span className="font-semibold text-[#1F2924]">
                        Ввічливе дієслово-зв&apos;язка:
                      </span>
                      <p className="text-[#5C6B63] mt-0.5">
                        Означає «є / бути» у ввічливій формі («Я студент です / Це чай です»)
                      </p>
                    </div>
                  </div>
                </div>

                {/* Interactive Sentence Constructor Simulator */}
                <div className="p-6 rounded-2xl bg-[#F0F7F2] border border-[#C5DFD0] space-y-4">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <Compass className="w-4 h-4 text-[#2D7A4E]" />
                      <span className="text-xs font-bold uppercase tracking-wider text-[#1F2924]">
                        {lang === 'uk'
                          ? 'Інтерактивний конструктор японських речень:'
                          : 'Interactive Sentence Builder:'}
                      </span>
                    </div>
                    <span className="text-[11px] text-[#5C6B63]">Натискайте блоки нижче</span>
                  </div>

                  {/* Live Generated Sentence Display */}
                  <div className="p-4 rounded-xl bg-white border border-[#E2E8E4] shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="text-xl sm:text-2xl font-bold font-jp text-[#1F2924]">
                        {assembledSentenceJp}
                      </div>
                      <div className="text-xs text-[#5C6B63] font-mono">
                        {assembledSentenceRomaji}
                      </div>
                      <div className="text-sm font-semibold text-[#2D7A4E]">
                        🇺🇦 «{assembledSentenceUk}»{' '}
                        <span className="font-normal text-[#5C6B63]">
                          / 🇬🇧 &quot;{assembledSentenceEn}&quot;
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => handlePlayVoice(assembledSentenceJp, 'sim-voice')}
                      className="px-4 py-2 bg-[#2D7A4E] hover:bg-[#23613D] text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shrink-0 shadow-xs transition-all duration-200 cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4" />
                      <span>{lang === 'uk' ? 'Озвучити речення' : 'Hear Sentence'}</span>
                    </button>
                  </div>

                  {/* Building Blocks Pickers */}
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                    {/* Block 1: Subject + wa */}
                    <div className="space-y-1.5">
                      <span className="font-bold text-[#5C6B63] block text-[11px]">
                        1. Підмет (Хто?) + は
                      </span>
                      {(['watashi', 'anata', 'tomodachi'] as const).map((s) => (
                        <button
                          key={s}
                          onClick={() => setSubjectPart(s)}
                          className={`w-full py-2 px-2.5 rounded-xl border text-left font-jp transition-all duration-200 cursor-pointer ${
                            subjectPart === s
                              ? 'bg-[#2D7A4E] text-white border-[#2D7A4E] font-bold shadow-xs'
                              : 'bg-white border-[#E2E8E4] text-[#1F2924] hover:border-[#2D7A4E]/50'
                          }`}
                        >
                          {subjectMap[s].jp} ({subjectMap[s].uk})
                        </button>
                      ))}
                    </div>

                    {/* Block 2: Object + o */}
                    <div className="space-y-1.5">
                      <span className="font-bold text-[#5C6B63] block text-[11px]">
                        2. Об&apos;єкт (Що?) + を
                      </span>
                      {(['ocha', 'sushi', 'nihongo'] as const).map((o) => (
                        <button
                          key={o}
                          onClick={() => setObjectPart(o)}
                          className={`w-full py-2 px-2.5 rounded-xl border text-left font-jp transition-all duration-200 cursor-pointer ${
                            objectPart === o
                              ? 'bg-[#2D8A78] text-white border-[#2D8A78] font-bold shadow-xs'
                              : 'bg-white border-[#E2E8E4] text-[#1F2924] hover:border-[#2D8A78]/50'
                          }`}
                        >
                          {objectMap[o].cleanJp} ({objectMap[o].uk})
                        </button>
                      ))}
                    </div>

                    {/* Block 3: Verb */}
                    <div className="space-y-1.5">
                      <span className="font-bold text-[#5C6B63] block text-[11px]">
                        3. Дієслово (В кінці!)
                      </span>
                      {(['nomimasu', 'tabemasu', 'benkyoushimasu'] as const).map((v) => (
                        <button
                          key={v}
                          onClick={() => setVerbPart(v)}
                          className={`w-full py-2 px-2.5 rounded-xl border text-left font-jp transition-all duration-200 cursor-pointer ${
                            verbPart === v
                              ? 'bg-[#92620A] text-white border-[#92620A] font-bold shadow-xs'
                              : 'bg-white border-[#E2E8E4] text-[#1F2924] hover:border-[#92620A]/50'
                          }`}
                        >
                          {verbMap[v].cleanJp} ({verbMap[v].uk})
                        </button>
                      ))}
                    </div>

                    {/* Block 4: Statement vs Question */}
                    <div className="space-y-1.5">
                      <span className="font-bold text-[#5C6B63] block text-[11px]">
                        4. Тип речення
                      </span>
                      <button
                        onClick={() => setIsQuestion(false)}
                        className={`w-full py-2 px-2.5 rounded-xl border text-left font-jp transition-all duration-200 cursor-pointer ${
                          !isQuestion
                            ? 'bg-[#1F2924] text-white border-[#1F2924] font-bold shadow-xs'
                            : 'bg-white border-[#E2E8E4] text-[#1F2924] hover:border-[#1F2924]/40'
                        }`}
                      >
                        。Розповідне (.)
                      </button>
                      <button
                        onClick={() => setIsQuestion(true)}
                        className={`w-full py-2 px-2.5 rounded-xl border text-left font-jp transition-all duration-200 cursor-pointer ${
                          isQuestion
                            ? 'bg-[#42A86E] text-white border-[#42A86E] font-bold shadow-xs'
                            : 'bg-white border-[#E2E8E4] text-[#1F2924] hover:border-[#42A86E]/50'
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
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#2D7A4E] uppercase tracking-wider">
                  <span>{lang === 'uk' ? 'Розділ 04' : 'Chapter 04'}</span>
                  <span>·</span>
                  <span>{lang === 'uk' ? 'Живі діалоги' : 'Practical Dialogues & Culture'}</span>
                </div>

                <h2 className="text-2xl sm:text-3xl font-bold text-[#1F2924] font-jp">
                  {lang === 'uk'
                    ? 'Розмовні ситуації: Кафе, Знайомство та Етикет'
                    : 'Everyday Dialogues & Cultural Etiquette'}
                </h2>

                <p className="text-sm text-[#5C6B63] leading-relaxed">
                  {lang === 'uk'
                    ? "Ось три найпоширеніші життєві ситуації, в яких ви опинитеся в Японії: замовлення їжі в кав'ярні, знайомство та запитання про ціну. Натискайте на кожну репліку, щоб послухати природну японську інтонацію!"
                    : 'Here are three vital conversational scenarios you will face in Japan: ordering at a cafe, greeting and introducing yourself, and asking for prices.'}
                </p>

                {/* Scenario A: Kyoto Matcha Cafe Illustration */}
                <CafeSceneIllustration lang={lang} />

                {/* Dialogue 1: Ordering at a Cafe */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <h3 className="text-sm font-bold text-[#1F2924] uppercase tracking-wider">
                      {lang === 'uk'
                        ? 'Діалог 1: Як замовити їжу (Універсальна фраза)'
                        : 'Dialogue 1: Ordering Food & Drinks'}
                    </h3>
                    <span className="text-[11px] text-[#5C6B63]">
                      Натисніть рядок для озвучення
                    </span>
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
                        className="p-3.5 rounded-xl border border-[#E2E8E4] hover:border-[#2D7A4E]/50 bg-[#F4F7F5] hover:bg-white cursor-pointer transition-all duration-200 flex items-start justify-between gap-3 group"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-[#2D7A4E] bg-[#E8F3EC] px-2 py-0.5 rounded-md">
                              {lang === 'uk' ? line.speaker : line.speakerEn}
                            </span>
                            <span className="text-base font-bold font-jp text-[#1F2924]">
                              {line.jp}
                            </span>
                          </div>
                          <div className="text-xs text-[#5C6B63] font-mono">{line.romaji}</div>
                          <div className="text-xs font-semibold text-[#1F2924]">
                            🇺🇦 {line.uk}
                          </div>
                        </div>
                        <Volume2 className="w-4 h-4 text-[#8C9B93] group-hover:text-[#2D7A4E] transition-colors shrink-0 mt-1" />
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
                  <h3 className="text-sm font-bold text-[#1F2924] uppercase tracking-wider">
                    {lang === 'uk'
                      ? 'Діалог 2: Самопрезентація (Джікошьокай)'
                      : 'Dialogue 2: Self-Introduction (Jikoshoukai)'}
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
                        className="p-3.5 rounded-xl border border-[#E2E8E4] hover:border-[#2D7A4E]/50 bg-[#F4F7F5] hover:bg-white cursor-pointer transition-all duration-200 flex items-start justify-between gap-3 group"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-[#2D7A4E] bg-[#E8F3EC] px-2 py-0.5 rounded-md">
                              {lang === 'uk' ? line.speaker : line.speakerEn}
                            </span>
                            <span className="text-base font-bold font-jp text-[#1F2924]">
                              {line.jp}
                            </span>
                          </div>
                          <div className="text-xs text-[#5C6B63] font-mono">{line.romaji}</div>
                          <div className="text-xs font-semibold text-[#1F2924]">
                            🇺🇦 {line.uk}
                          </div>
                        </div>
                        <Volume2 className="w-4 h-4 text-[#8C9B93] group-hover:text-[#2D7A4E] transition-colors shrink-0 mt-1" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ================= CHAPTER 5 ================= */}
            {activeChapter === 5 && (
              <div className="space-y-6">
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#2D7A4E] uppercase tracking-wider">
                  <span>{lang === 'uk' ? 'Розділ 05' : 'Chapter 05'}</span>
                  <span>·</span>
                  <span>{lang === 'uk' ? 'Числа та час' : 'Numbers & Counting'}</span>
                </div>

                <h2 className="text-2xl sm:text-3xl font-bold text-[#1F2924] font-jp">
                  {lang === 'uk'
                    ? 'Числа від 1 до 100: Проста логічна формула'
                    : 'Numbers 1 to 100 & Telling Time'}
                </h2>

                <p className="text-sm text-[#5C6B63] leading-relaxed">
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
                    { num: 5, kanji: '五', kana: 'ご', romaji: 'go', uk: "П'ять" },
                    { num: 6, kanji: '六', kana: 'ろく', romaji: 'roku', uk: 'Шість' },
                    { num: 7, kanji: '七', kana: 'なな', romaji: 'nana', uk: 'Сім' },
                    { num: 8, kanji: '八', kana: 'はち', romaji: 'hachi', uk: 'Вісім' },
                    { num: 9, kanji: '九', kana: 'きゅう', romaji: 'kyuu', uk: "Дев'ять" },
                    { num: 10, kanji: '十', kana: 'じゅう', romaji: 'juu', uk: 'Десять' },
                  ].map((n) => (
                    <button
                      key={n.num}
                      onClick={() => handlePlayVoice(n.kana, `num-${n.num}`)}
                      className="p-3 rounded-2xl bg-[#F4F7F5] border border-[#E2E8E4] hover:border-[#2D7A4E]/60 hover:bg-white transition-all duration-200 text-center group active:scale-95 cursor-pointer"
                    >
                      <div className="flex items-center justify-between text-[11px] text-[#5C6B63] font-mono">
                        <span>#{n.num}</span>
                        <Volume2 className="w-3.5 h-3.5 text-[#8C9B93] group-hover:text-[#2D7A4E] transition-colors" />
                      </div>
                      <div className="text-3xl font-bold font-jp text-[#1F2924] my-1 group-hover:text-[#2D7A4E] group-hover:scale-105 transition-all duration-200">
                        {n.kanji}
                      </div>
                      <div className="text-xs font-semibold text-[#2D7A4E] font-jp">
                        {n.kana}
                      </div>
                      <div className="text-[10px] text-[#5C6B63] font-mono">
                        &quot;{n.romaji}&quot; · {n.uk}
                      </div>
                    </button>
                  ))}
                </div>

                {/* Asking for Prices & Telling Time */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  <div className="p-4 rounded-2xl bg-[#F4F7F5] border border-[#E2E8E4] space-y-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#1F2924] block">
                      {lang === 'uk' ? 'Як запитати ціну в магазині:' : 'Asking Prices in Stores:'}
                    </span>
                    <div className="flex items-center justify-between p-3 rounded-xl bg-white border border-[#E2E8E4]">
                      <div>
                        <div className="font-bold font-jp text-[#1F2924] text-sm">
                          これはいくらですか？
                        </div>
                        <div className="text-xs text-[#5C6B63] font-mono">
                          Kore wa ikura desu ka?
                        </div>
                        <div className="text-xs text-[#1F2924] mt-0.5">
                          🇺🇦 «Скільки це коштує?»
                        </div>
                      </div>
                      <button
                        onClick={() => handlePlayVoice('これはいくらですか？', 'price-q')}
                        className="p-2 text-[#5C6B63] hover:text-[#2D7A4E] rounded-lg hover:bg-[#E8F3EC] transition-colors cursor-pointer"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#F4F7F5] border border-[#E2E8E4] space-y-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#1F2924] block">
                      {lang === 'uk'
                        ? 'Як назвати час (Години + じ):'
                        : 'Telling Time (Number + ji):'}
                    </span>
                    <div className="flex items-center justify-between p-3 rounded-xl bg-white border border-[#E2E8E4]">
                      <div>
                        <div className="font-bold font-jp text-[#1F2924] text-sm">
                          今、三時（さんじ）です。
                        </div>
                        <div className="text-xs text-[#5C6B63] font-mono">Ima, san-ji desu.</div>
                        <div className="text-xs text-[#1F2924] mt-0.5">
                          🇺🇦 «Зараз 3-тя година.»
                        </div>
                      </div>
                      <button
                        onClick={() => handlePlayVoice('今、三時です', 'time-ex')}
                        className="p-2 text-[#5C6B63] hover:text-[#2D7A4E] rounded-lg hover:bg-[#E8F3EC] transition-colors cursor-pointer"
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
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#2D7A4E] uppercase tracking-wider">
                  <span>{lang === 'uk' ? 'Розділ 06' : 'Chapter 06'}</span>
                  <span>·</span>
                  <span>{lang === 'uk' ? 'Методика навчання' : 'Roadmap & SRS Routine'}</span>
                </div>

                <h2 className="text-2xl sm:text-3xl font-bold text-[#1F2924] font-jp">
                  {lang === 'uk'
                    ? '15 хвилин на день: Секрет тривалого успіху'
                    : 'The 15-Minute Daily Habit & Spaced Repetition'}
                </h2>

                <p className="text-sm text-[#5C6B63] leading-relaxed">
                  {lang === 'uk'
                    ? 'Головна помилка новачків — вчити мову по 3 години раз на тиждень. Мозок забуває 80% матеріалу вже за 48 годин. Наш застосунок використовує алгоритм інтервальних повторень (Spaced Repetition System), щоб повертати картки в ідеальний момент перед тим, як ви їх забудете.'
                    : 'The biggest mistake is binge-studying for hours once a week. The human brain forgets 80% within 48 hours. Our app uses Spaced Repetition to schedule cards at the exact moment of recall.'}
                </p>

                {/* 3 Golden Rules */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 rounded-2xl bg-[#F4F7F5] border border-[#E2E8E4] space-y-2">
                    <div className="w-8 h-8 rounded-lg bg-[#E8F3EC] text-[#2D7A4E] flex items-center justify-center font-bold text-sm">
                      1
                    </div>
                    <h4 className="font-bold text-[#1F2924] text-sm">
                      {lang === 'uk' ? 'Регулярність > Тривалість' : 'Consistency > Intensity'}
                    </h4>
                    <p className="text-xs text-[#5C6B63] leading-relaxed">
                      15 хвилин щодня створюють стійкі нейронні зв&apos;язки швидше, ніж довгі
                      виснажливі марафони.
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#F4F7F5] border border-[#E2E8E4] space-y-2">
                    <div className="w-8 h-8 rounded-lg bg-[#E8F3EC] text-[#2D7A4E] flex items-center justify-center font-bold text-sm">
                      2
                    </div>
                    <h4 className="font-bold text-[#1F2924] text-sm">
                      {lang === 'uk' ? 'Завжди повторюйте вголос' : 'Always Speak Aloud'}
                    </h4>
                    <p className="text-xs text-[#5C6B63] leading-relaxed">
                      Слухайте аудіо кнопки і промовляйте японські слова вголос. М&apos;язова
                      пам&apos;ять язика прискорює навчання вдвічі.
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#F4F7F5] border border-[#E2E8E4] space-y-2">
                    <div className="w-8 h-8 rounded-lg bg-[#E8F3EC] text-[#2D7A4E] flex items-center justify-center font-bold text-sm">
                      3
                    </div>
                    <h4 className="font-bold text-[#1F2924] text-sm">
                      {lang === 'uk' ? 'Будьте чесні з кнопкою «Знову»' : 'Be Honest with Ratings'}
                    </h4>
                    <p className="text-xs text-[#5C6B63] leading-relaxed">
                      Якщо сумніваєтесь — натискайте «Знову». Картка повернеться в кінці сесії для
                      закріплення.
                    </p>
                  </div>
                </div>

                {/* Big CTA to Start Study */}
                <div className="p-6 rounded-2xl bg-[#F0F7F2] border border-[#C5DFD0] flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="space-y-1 text-center sm:text-left">
                    <h4 className="font-bold text-[#1F2924] text-base">
                      {lang === 'uk'
                        ? 'Готові до першої сесії у флешкартках?'
                        : 'Ready for your first flashcard study session?'}
                    </h4>
                    <p className="text-xs text-[#5C6B63]">
                      {lang === 'uk'
                        ? 'Почніть із базових 10 фраз для виживання: Konnichiwa, Arigatou, Sumimasen.'
                        : 'Drill the 10 core survival expressions with 3D flip cards and native speech.'}
                    </p>
                  </div>
                  <button
                    onClick={() => onOpenDeckStudy('deck-zero-survival')}
                    className="px-6 py-3 bg-[#2D7A4E] hover:bg-[#23613D] text-white rounded-xl text-sm font-semibold shadow-sm active:scale-95 transition-all duration-200 flex items-center gap-2 shrink-0 cursor-pointer"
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
                <div className="pt-5 border-t border-[#E2E8E4] flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onToggleChapterComplete(activeChapter)}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-all duration-200 cursor-pointer ${
                      isCurrentRead
                        ? 'bg-[#EDF8F1] border-[#BFE5CE] text-[#236E44] hover:bg-[#E1F4E8]'
                        : 'bg-[#F4F7F5] border-[#E2E8E4] text-[#1F2924] hover:border-[#2D7A4E]/60 hover:text-[#2D7A4E]'
                    }`}
                  >
                    {isCurrentRead ? (
                      <span>{lang === 'uk' ? 'Прочитано ✓' : 'Read ✓'}</span>
                    ) : (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>{lang === 'uk' ? 'Позначити як прочитано' : 'Mark as read'}</span>
                      </>
                    )}
                  </button>

                  {hasNextChapter && (() => {
                    const isNextLocked = !isPro && activeChapter + 1 > 1;
                    return (
                      <button
                        type="button"
                        onClick={() => {
                          if (isNextLocked) {
                            onOpenPricing();
                            return;
                          }
                          setActiveChapter(activeChapter + 1);
                        }}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C6B63] hover:text-[#2D7A4E] transition-colors cursor-pointer"
                      >
                        {isNextLocked && <Lock className="w-3.5 h-3.5 text-[#92620A]" />}
                        <span>{lang === 'uk' ? 'Наступний розділ' : 'Next chapter'}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    );
                  })()}
                </div>
              );
            })()}
          </div>
        </div>
      </div>
    </div>
  );
};
