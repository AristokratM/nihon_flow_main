import React from 'react';
import { AppLanguage } from '../types';

interface IllustrationProps {
  lang: AppLanguage;
}

/**
 * Chapter 1: Minimalist Japanese calligraphy & 3 writing systems visual block
 */
export const WritingSystemsIllustration: React.FC<IllustrationProps> = ({ lang }) => {
  const scripts = [
    {
      char: 'あ',
      nameUk: 'Хірагана',
      nameEn: 'Hiragana',
      subUk: 'м’які склади',
      subEn: 'curved syllables',
      accent: 'text-rose-600 dark:text-rose-400',
      dot: 'bg-rose-500',
    },
    {
      char: 'ア',
      nameUk: 'Катакана',
      nameEn: 'Katakana',
      subUk: 'запозичення',
      subEn: 'loanwords',
      accent: 'text-sky-600 dark:text-sky-400',
      dot: 'bg-sky-500',
    },
    {
      char: '木',
      nameUk: 'Кандзі',
      nameEn: 'Kanji',
      subUk: 'значення',
      subEn: 'ideograms',
      accent: 'text-amber-600 dark:text-amber-400',
      dot: 'bg-amber-500',
    },
  ];

  return (
    <figure className="rounded-2xl overflow-hidden border border-stone-200/80 dark:border-stone-800 bg-stone-50/80 dark:bg-stone-950/60">
      <div className="relative px-6 py-8 sm:px-10 sm:py-10 overflow-hidden">
        {/* Subtle decorative ink ensō & vertical calligraphy guide lines */}
        <svg
          className="pointer-events-none absolute -right-10 -top-10 w-56 h-56 text-stone-200/70 dark:text-stone-800/60"
          viewBox="0 0 200 200"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M148 52 C176 80 174 128 142 154 C110 180 60 176 38 142 C16 108 24 60 58 38 C86 20 124 22 146 42"
            stroke="currentColor"
            strokeWidth="12"
            strokeLinecap="round"
          />
        </svg>

        {/* Minimalist red hanko seal */}
        <div
          aria-hidden="true"
          className="hidden sm:flex absolute top-5 right-6 w-8 h-8 rounded-md border border-rose-500/60 text-rose-600/80 dark:text-rose-400/80 items-center justify-center font-jp text-xs font-semibold select-none"
        >
          書
        </div>

        <div className="relative grid grid-cols-3 gap-4 sm:gap-6">
          {scripts.map((item) => (
            <div
              key={item.char}
              className="flex flex-col items-center text-center py-5 px-3 rounded-xl bg-white/90 dark:bg-stone-900/80 border border-stone-200/70 dark:border-stone-800/80"
            >
              {/* Subtle kanji practice crosshair */}
              <div className="relative w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center mb-3">
                <svg
                  className="absolute inset-0 w-full h-full text-stone-200/80 dark:text-stone-800"
                  viewBox="0 0 80 80"
                  fill="none"
                  aria-hidden="true"
                >
                  <rect x="1" y="1" width="78" height="78" rx="10" stroke="currentColor" strokeWidth="1" />
                  <line x1="40" y1="6" x2="40" y2="74" stroke="currentColor" strokeWidth="0.75" strokeDasharray="3 3" />
                  <line x1="6" y1="40" x2="74" y2="40" stroke="currentColor" strokeWidth="0.75" strokeDasharray="3 3" />
                </svg>
                <span className={`relative text-4xl sm:text-5xl font-jp font-semibold ${item.accent}`}>
                  {item.char}
                </span>
              </div>

              <div className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-stone-800 dark:text-stone-100">
                <span className={`w-1.5 h-1.5 rounded-full ${item.dot}`} />
                <span>{lang === 'uk' ? item.nameUk : item.nameEn}</span>
              </div>
              <span className="text-[11px] text-stone-400 dark:text-stone-500 mt-0.5">
                {lang === 'uk' ? item.subUk : item.subEn}
              </span>
            </div>
          ))}
        </div>
      </div>

      <figcaption className="px-4 py-2.5 bg-white/60 dark:bg-stone-900/50 text-[11px] text-stone-500 dark:text-stone-400 text-center border-t border-stone-200/70 dark:border-stone-800/80">
        {lang === 'uk'
          ? 'Три системи японського письма: Хірагана (あ), Катакана (ア) та Кандзі (木)'
          : 'The three Japanese scripts side by side: Hiragana (あ), Katakana (ア), and Kanji (木)'}
      </figcaption>
    </figure>
  );
};

/**
 * Chapter 3: Clean architectural SOV sentence order SVG diagram
 */
export const GrammarBlueprintIllustration: React.FC<IllustrationProps> = ({ lang }) => {
  const blocks = [
    {
      step: '01',
      roleUk: 'Підмет (S)',
      roleEn: 'Subject (S)',
      jp: 'わたし',
      particle: 'は',
      romaji: 'watashi wa',
      meaningUk: 'Я',
      meaningEn: 'I',
      border: 'border-rose-200/90 dark:border-rose-900/60',
      particleColor: 'text-rose-600 dark:text-rose-400',
    },
    {
      step: '02',
      roleUk: 'Об’єкт (O)',
      roleEn: 'Object (O)',
      jp: 'りんご',
      particle: 'を',
      romaji: 'ringo o',
      meaningUk: 'яблуко',
      meaningEn: 'apple',
      border: 'border-sky-200/90 dark:border-sky-900/60',
      particleColor: 'text-sky-600 dark:text-sky-400',
    },
    {
      step: '03',
      roleUk: 'Дієслово (V)',
      roleEn: 'Verb (V)',
      jp: 'たべます',
      particle: '。',
      romaji: 'tabemasu',
      meaningUk: 'їм (завжди в кінці)',
      meaningEn: 'eat (always last)',
      border: 'border-amber-200/90 dark:border-amber-900/60',
      particleColor: 'text-amber-600 dark:text-amber-400',
    },
  ];

  return (
    <figure className="rounded-2xl overflow-hidden border border-stone-200/80 dark:border-stone-800 bg-stone-50/80 dark:bg-stone-950/60">
      <div className="px-5 py-7 sm:px-8 sm:py-9">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-2">
          {blocks.map((block, index) => (
            <React.Fragment key={block.step}>
              <div
                className={`flex-1 p-4 rounded-xl bg-white dark:bg-stone-900/90 border ${block.border} text-center space-y-1.5`}
              >
                <div className="text-[11px] font-medium text-stone-400 dark:text-stone-500">
                  {block.step} · {lang === 'uk' ? block.roleUk : block.roleEn}
                </div>
                <div className="text-xl sm:text-2xl font-jp font-semibold text-stone-900 dark:text-stone-100">
                  {block.jp}
                  <span className={block.particleColor}>{block.particle}</span>
                </div>
                <div className="text-[11px] font-mono text-stone-400">{block.romaji}</div>
                <div className="text-xs text-stone-600 dark:text-stone-300 font-medium pt-0.5">
                  {lang === 'uk' ? block.meaningUk : block.meaningEn}
                </div>
              </div>

              {index < blocks.length - 1 && (
                <div className="flex items-center justify-center text-stone-300 dark:text-stone-700 shrink-0 py-0.5 sm:py-0">
                  <svg
                    className="w-5 h-5 rotate-90 sm:rotate-0"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M5 12h14m0 0-5-5m5 5-5 5"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      <figcaption className="px-4 py-2.5 bg-white/60 dark:bg-stone-900/50 text-[11px] text-stone-500 dark:text-stone-400 text-center border-t border-stone-200/70 dark:border-stone-800/80">
        {lang === 'uk'
          ? 'Схема SOV: 1. Підмет (わたしは) → 2. Об’єкт (りんごを) → 3. Дієслово завжди в кінці (たべます)'
          : 'SOV Blueprint: 1. Subject (watashi wa) → 2. Object (ringo o) → 3. Verb strictly at the end (tabemasu)'}
      </figcaption>
    </figure>
  );
};

/**
 * Chapter 4 (Scenario 1): Minimalist Kyoto Matcha Cafe SVG illustration
 */
export const CafeSceneIllustration: React.FC<IllustrationProps> = ({ lang }) => {
  return (
    <figure className="rounded-2xl overflow-hidden border border-stone-200/80 dark:border-stone-800 bg-stone-50/80 dark:bg-stone-950/60">
      <div className="px-6 py-7 sm:px-10 sm:py-8 flex flex-col sm:flex-row items-center justify-between gap-6">
        {/* Minimalist SVG Matcha Bowl & Noren Motif */}
        <svg
          className="w-40 h-28 sm:w-48 sm:h-32 shrink-0"
          viewBox="0 0 220 140"
          fill="none"
          aria-hidden="true"
        >
          {/* Soft sun/moon circle backdrop */}
          <circle cx="110" cy="68" r="50" className="fill-emerald-100/70 dark:fill-emerald-950/50" />

          {/* Gentle steam lines */}
          <path
            d="M96 42 C92 34 100 28 96 20"
            className="stroke-stone-400 dark:stroke-stone-500"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M110 38 C106 30 114 24 110 16"
            className="stroke-stone-400 dark:stroke-stone-500"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M124 42 C120 34 128 28 124 20"
            className="stroke-stone-400 dark:stroke-stone-500"
            strokeWidth="1.8"
            strokeLinecap="round"
          />

          {/* Matcha chawan bowl */}
          <path
            d="M66 64 H154 C154 94 138 110 110 110 C82 110 66 94 66 64 Z"
            className="fill-stone-800 dark:fill-stone-200"
          />
          {/* Matcha tea surface */}
          <ellipse cx="110" cy="64" rx="44" ry="7" className="fill-emerald-600 dark:fill-emerald-500" />
          {/* Bowl foot */}
          <rect x="93" y="109" width="34" height="6" rx="2" className="fill-stone-700 dark:fill-stone-400" />

          {/* Wooden counter line */}
          <line
            x1="28"
            y1="117"
            x2="192"
            y2="117"
            className="stroke-stone-300 dark:stroke-stone-700"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Small wagashi sweet on plate */}
          <ellipse cx="168" cy="112" rx="16" ry="3.5" className="fill-stone-300 dark:fill-stone-700" />
          <circle cx="168" cy="105" r="7" className="fill-rose-400/90 dark:fill-rose-500/80" />
        </svg>

        {/* Clean Japanese cafe menu plaque */}
        <div className="flex-1 text-center sm:text-left space-y-2">
          <div className="inline-flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400 font-medium">
            <span className="font-jp">京都 · 抹茶カフェ</span>
            <span className="text-stone-300 dark:text-stone-700">·</span>
            <span>{lang === 'uk' ? 'Кав’ярня в Кіото' : 'Kyoto Tea Counter'}</span>
          </div>
          <div className="text-2xl sm:text-3xl font-jp font-semibold text-stone-900 dark:text-stone-100 tracking-wide">
            これをください
          </div>
          <p className="text-xs text-stone-500 dark:text-stone-400 font-mono">
            Kore o kudasai — {lang === 'uk' ? '«Дайте це, будь ласка»' : '"This one, please"'}
          </p>
        </div>
      </div>

      <figcaption className="px-4 py-2.5 bg-white/60 dark:bg-stone-900/50 text-[11px] text-stone-500 dark:text-stone-400 text-center border-t border-stone-200/70 dark:border-stone-800/80">
        {lang === 'uk'
          ? 'Сценарій 1: Замовлення матча-лате та десерту ваґаші в затишній кіотській кав’ярні'
          : 'Scenario 1: Ordering matcha and traditional wagashi sweets at a cozy Kyoto counter'}
      </figcaption>
    </figure>
  );
};

/**
 * Chapter 4 (Scenario 2): Minimalist Ojigi (Polite Bowing Etiquette) SVG illustration
 */
export const GreetingSceneIllustration: React.FC<IllustrationProps> = ({ lang }) => {
  const bows = [
    {
      angle: '15°',
      jp: '会釈',
      reading: 'Eshaku',
      descUk: 'Легке вітання',
      descEn: 'Casual greeting',
      rotation: 15,
    },
    {
      angle: '30°',
      jp: '敬礼',
      reading: 'Keirei',
      descUk: 'Знайомство / повага',
      descEn: 'Polite introduction',
      rotation: 30,
    },
    {
      angle: '45°',
      jp: '最敬礼',
      reading: 'Saikeirei',
      descUk: 'Глибока подяка',
      descEn: 'Deep gratitude',
      rotation: 45,
    },
  ];

  return (
    <figure className="rounded-2xl overflow-hidden border border-stone-200/80 dark:border-stone-800 bg-stone-50/80 dark:bg-stone-950/60">
      <div className="px-5 py-7 sm:px-8 sm:py-8">
        <div className="grid grid-cols-3 gap-3 sm:gap-5">
          {bows.map((b) => (
            <div
              key={b.angle}
              className="flex flex-col items-center text-center p-4 rounded-xl bg-white/90 dark:bg-stone-900/80 border border-stone-200/70 dark:border-stone-800/80 space-y-2"
            >
              {/* Minimalist geometric bow angle SVG */}
              <svg className="w-16 h-16" viewBox="0 0 64 64" fill="none" aria-hidden="true">
                {/* Vertical reference line */}
                <line
                  x1="28"
                  y1="10"
                  x2="28"
                  y2="54"
                  className="stroke-stone-200 dark:stroke-stone-800"
                  strokeWidth="1.25"
                  strokeDasharray="2 3"
                />
                {/* Lower body */}
                <line
                  x1="28"
                  y1="38"
                  x2="28"
                  y2="54"
                  className="stroke-stone-700 dark:stroke-stone-300"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                {/* Upper body + head rotated by bow angle */}
                <g transform={`rotate(${b.rotation} 28 38)`}>
                  <line
                    x1="28"
                    y1="38"
                    x2="28"
                    y2="21"
                    className="stroke-rose-600 dark:stroke-rose-400"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <circle cx="28" cy="14" r="4.5" className="fill-rose-600 dark:fill-rose-400" />
                </g>
              </svg>

              <div className="text-sm font-semibold tabular-nums text-rose-600 dark:text-rose-400">
                {b.angle}
              </div>
              <div className="text-sm font-jp font-semibold text-stone-900 dark:text-stone-100">
                {b.jp}
              </div>
              <div className="text-[11px] text-stone-500 dark:text-stone-400 leading-tight">
                {lang === 'uk' ? b.descUk : b.descEn}
              </div>
            </div>
          ))}
        </div>
      </div>

      <figcaption className="px-4 py-2.5 bg-white/60 dark:bg-stone-900/50 text-[11px] text-stone-500 dark:text-stone-400 text-center border-t border-stone-200/70 dark:border-stone-800/80">
        {lang === 'uk'
          ? 'Сценарій 2: Ввічливий уклін (Оджіґі · お辞儀) під час першого знайомства в Японії'
          : 'Scenario 2: The cultural etiquette of polite bowing (Ojigi · お辞儀) during introductions'}
      </figcaption>
    </figure>
  );
};
