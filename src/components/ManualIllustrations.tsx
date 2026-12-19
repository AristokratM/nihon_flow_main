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
      accent: 'text-[#2D7A4E]',
      dot: 'bg-[#2D7A4E]',
    },
    {
      char: 'ア',
      nameUk: 'Катакана',
      nameEn: 'Katakana',
      subUk: 'запозичення',
      subEn: 'loanwords',
      accent: 'text-[#2D8A78]',
      dot: 'bg-[#2D8A78]',
    },
    {
      char: '木',
      nameUk: 'Кандзі',
      nameEn: 'Kanji',
      subUk: 'значення',
      subEn: 'ideograms',
      accent: 'text-[#92620A]',
      dot: 'bg-[#92620A]',
    },
  ];

  return (
    <figure className="rounded-2xl overflow-hidden border border-[#E2E8E4] bg-[#F4F7F5]">
      <div className="relative px-6 py-8 sm:px-10 sm:py-10 overflow-hidden">
        {/* Subtle decorative ink ensō */}
        <svg
          className="pointer-events-none absolute -right-10 -top-10 w-56 h-56 text-[#DCE5DF]"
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

        {/* Minimalist hanko seal */}
        <div
          aria-hidden="true"
          className="hidden sm:flex absolute top-5 right-6 w-8 h-8 rounded-md border border-[#2D7A4E]/45 text-[#2D7A4E] bg-white/80 items-center justify-center font-jp text-xs font-semibold select-none"
        >
          書
        </div>

        <div className="relative grid grid-cols-3 gap-4 sm:gap-6">
          {scripts.map((item) => (
            <div
              key={item.char}
              className="flex flex-col items-center text-center py-5 px-3 rounded-xl bg-white border border-[#E2E8E4] shadow-xs"
            >
              {/* Subtle kanji practice crosshair */}
              <div className="relative w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center mb-3">
                <svg
                  className="absolute inset-0 w-full h-full text-[#DCE5DF]"
                  viewBox="0 0 80 80"
                  fill="none"
                  aria-hidden="true"
                >
                  <rect
                    x="1"
                    y="1"
                    width="78"
                    height="78"
                    rx="10"
                    stroke="currentColor"
                    strokeWidth="1"
                  />
                  <line
                    x1="40"
                    y1="6"
                    x2="40"
                    y2="74"
                    stroke="currentColor"
                    strokeWidth="0.75"
                    strokeDasharray="3 3"
                  />
                  <line
                    x1="6"
                    y1="40"
                    x2="74"
                    y2="40"
                    stroke="currentColor"
                    strokeWidth="0.75"
                    strokeDasharray="3 3"
                  />
                </svg>
                <span className={`relative text-4xl sm:text-5xl font-jp font-semibold ${item.accent}`}>
                  {item.char}
                </span>
              </div>

              <div className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#1F2924]">
                <span className={`w-1.5 h-1.5 rounded-full ${item.dot}`} />
                <span>{lang === 'uk' ? item.nameUk : item.nameEn}</span>
              </div>
              <span className="text-[11px] text-[#5C6B63] mt-0.5">
                {lang === 'uk' ? item.subUk : item.subEn}
              </span>
            </div>
          ))}
        </div>
      </div>

      <figcaption className="px-4 py-2.5 bg-white text-[11px] text-[#5C6B63] text-center border-t border-[#E2E8E4]">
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
      border: 'border-[#C5DFD0]',
      particleColor: 'text-[#2D7A4E]',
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
      border: 'border-[#BEE2DA]',
      particleColor: 'text-[#2D8A78]',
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
      border: 'border-[#E8D4A4]',
      particleColor: 'text-[#92620A]',
    },
  ];

  return (
    <figure className="rounded-2xl overflow-hidden border border-[#E2E8E4] bg-[#F4F7F5]">
      <div className="px-5 py-7 sm:px-8 sm:py-9">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-2">
          {blocks.map((block, index) => (
            <React.Fragment key={block.step}>
              <div
                className={`flex-1 p-4 rounded-xl bg-white border ${block.border} text-center space-y-1.5 shadow-xs`}
              >
                <div className="text-[11px] font-medium text-[#5C6B63]">
                  {block.step} · {lang === 'uk' ? block.roleUk : block.roleEn}
                </div>
                <div className="text-xl sm:text-2xl font-jp font-semibold text-[#1F2924]">
                  {block.jp}
                  <span className={block.particleColor}>{block.particle}</span>
                </div>
                <div className="text-[11px] font-mono text-[#5C6B63]">{block.romaji}</div>
                <div className="text-xs text-[#1F2924] font-medium pt-0.5">
                  {lang === 'uk' ? block.meaningUk : block.meaningEn}
                </div>
              </div>

              {index < blocks.length - 1 && (
                <div className="flex items-center justify-center text-[#9AA8A0] shrink-0 py-0.5 sm:py-0">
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

      <figcaption className="px-4 py-2.5 bg-white text-[11px] text-[#5C6B63] text-center border-t border-[#E2E8E4]">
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
    <figure className="rounded-2xl overflow-hidden border border-[#E2E8E4] bg-[#F4F7F5]">
      <div className="px-6 py-7 sm:px-10 sm:py-8 flex flex-col sm:flex-row items-center justify-between gap-6">
        {/* Minimalist SVG Matcha Bowl & Wagashi Motif */}
        <svg
          className="w-40 h-28 sm:w-48 sm:h-32 shrink-0"
          viewBox="0 0 220 140"
          fill="none"
          aria-hidden="true"
        >
          {/* Soft matcha halo backdrop */}
          <circle cx="110" cy="68" r="50" fill="#E8F3EC" />

          {/* Gentle steam lines */}
          <path
            d="M96 42 C92 34 100 28 96 20"
            stroke="#8C9B93"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M110 38 C106 30 114 24 110 16"
            stroke="#8C9B93"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M124 42 C120 34 128 28 124 20"
            stroke="#8C9B93"
            strokeWidth="1.8"
            strokeLinecap="round"
          />

          {/* Matcha chawan bowl */}
          <path
            d="M66 64 H154 C154 94 138 110 110 110 C82 110 66 94 66 64 Z"
            fill="#1F2924"
          />
          {/* Matcha tea surface */}
          <ellipse cx="110" cy="64" rx="44" ry="7" fill="#2D7A4E" />
          {/* Bowl foot */}
          <rect x="93" y="109" width="34" height="6" rx="2" fill="#37473F" />

          {/* Wooden counter line */}
          <line
            x1="28"
            y1="117"
            x2="192"
            y2="117"
            stroke="#C8D4CC"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Small wagashi sweet on plate */}
          <ellipse cx="168" cy="112" rx="16" ry="3.5" fill="#C8D4CC" />
          <circle cx="168" cy="105" r="7" fill="#D94B3D" opacity="0.85" />
        </svg>

        {/* Clean Japanese cafe menu plaque */}
        <div className="flex-1 text-center sm:text-left space-y-2">
          <div className="inline-flex items-center gap-2 text-xs text-[#2D7A4E] font-semibold">
            <span className="font-jp">京都 · 抹茶カフェ</span>
            <span className="text-[#C8D4CC]">·</span>
            <span>{lang === 'uk' ? 'Кав’ярня в Кіото' : 'Kyoto Tea Counter'}</span>
          </div>
          <div className="text-2xl sm:text-3xl font-jp font-bold text-[#1F2924] tracking-wide">
            これをください
          </div>
          <p className="text-xs text-[#5C6B63] font-mono">
            Kore o kudasai — {lang === 'uk' ? '«Дайте це, будь ласка»' : '"This one, please"'}
          </p>
        </div>
      </div>

      <figcaption className="px-4 py-2.5 bg-white text-[11px] text-[#5C6B63] text-center border-t border-[#E2E8E4]">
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
    <figure className="rounded-2xl overflow-hidden border border-[#E2E8E4] bg-[#F4F7F5]">
      <div className="px-5 py-7 sm:px-8 sm:py-8">
        <div className="grid grid-cols-3 gap-3 sm:gap-5">
          {bows.map((b) => (
            <div
              key={b.angle}
              className="flex flex-col items-center text-center p-4 rounded-xl bg-white border border-[#E2E8E4] space-y-2 shadow-xs"
            >
              {/* Minimalist geometric bow angle SVG */}
              <svg className="w-16 h-16" viewBox="0 0 64 64" fill="none" aria-hidden="true">
                {/* Vertical reference line */}
                <line
                  x1="28"
                  y1="10"
                  x2="28"
                  y2="54"
                  stroke="#DCE5DF"
                  strokeWidth="1.25"
                  strokeDasharray="2 3"
                />
                {/* Lower body */}
                <line
                  x1="28"
                  y1="38"
                  x2="28"
                  y2="54"
                  stroke="#1F2924"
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
                    stroke="#2D7A4E"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <circle cx="28" cy="14" r="4.5" fill="#2D7A4E" />
                </g>
              </svg>

              <div className="text-sm font-bold tabular-nums text-[#2D7A4E]">
                {b.angle}
              </div>
              <div className="text-sm font-jp font-semibold text-[#1F2924]">
                {b.jp}
              </div>
              <div className="text-[11px] text-[#5C6B63] leading-tight">
                {lang === 'uk' ? b.descUk : b.descEn}
              </div>
            </div>
          ))}
        </div>
      </div>

      <figcaption className="px-4 py-2.5 bg-white text-[11px] text-[#5C6B63] text-center border-t border-[#E2E8E4]">
        {lang === 'uk'
          ? 'Сценарій 2: Ввічливий уклін (Оджіґі · お辞儀) під час першого знайомства в Японії'
          : 'Scenario 2: The cultural etiquette of polite bowing (Ojigi · お辞儀) during introductions'}
      </figcaption>
    </figure>
  );
};
