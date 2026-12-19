import React from 'react';
import {
  X,
  HelpCircle,
  BookOpen,
  Smartphone,
  Sparkles,
  CheckCircle,
  PenTool,
} from 'lucide-react';
import { AppLanguage } from '../types';

interface KanjiStrokeGuideModalProps {
  lang: AppLanguage;
  onClose: () => void;
}

export const KanjiStrokeGuideModal: React.FC<KanjiStrokeGuideModalProps> = ({
  lang,
  onClose,
}) => {
  const isUk = lang === 'uk';

  const rules = [
    {
      num: 1,
      titleUk: 'Зверху вниз (Top to Bottom)',
      titleEn: 'Top to bottom',
      descUk: 'Верхні елементи завжди пишуться раніше за нижні.',
      descEn: 'Upper strokes are always drawn before lower strokes.',
      exampleKanji: '三',
      exampleLabel: 'Три (ichi, ni, san)',
    },
    {
      num: 2,
      titleUk: 'Зліва направо (Left to Right)',
      titleEn: 'Left to right',
      descUk: 'Ліві частини чи радикали пишуться перед правими.',
      descEn: 'Left radicals or strokes precede right components.',
      exampleKanji: '川',
      exampleLabel: 'Річка (kawa)',
    },
    {
      num: 3,
      titleUk: 'Горизонтальні перед вертикальними',
      titleEn: 'Horizontal before vertical',
      descUk: 'Коли лінії перетинаються, горизонталь майже завжди малюється першою.',
      descEn: 'When strokes intersect, draw the horizontal line first.',
      exampleKanji: '十',
      exampleLabel: 'Десять (juu)',
    },
    {
      num: 4,
      titleUk: 'Центр перед симетричними боковими крилами',
      titleEn: 'Center before symmetric wings',
      descUk:
        'Якщо символ має вертикальну вісь симетрії, спочатку малюється центральний стовбур, потім ліве і праве крило.',
      descEn: 'If a kanji has a center line with symmetric sides, draw center first.',
      exampleKanji: '水',
      exampleLabel: 'Вода (mizu)',
    },
    {
      num: 5,
      titleUk: 'Зовнішня рамка перед внутрішнім вмістом',
      titleEn: 'Outer frame before inner contents',
      descUk:
        'Спершу окреслюється контур або зовнішній «будиночок», а потім малюється те, що всередині нього.',
      descEn: 'Frame the outer box before drawing what lives inside.',
      exampleKanji: '月',
      exampleLabel: 'Місяць (tsuki)',
    },
    {
      num: 6,
      titleUk: 'Нижня замикаюча риска — завжди остання',
      titleEn: 'Closing stroke drawn last',
      descUk:
        'Рамка закривається знизу лише ПІСЛЯ того, як усе всередині повністю намальовано.',
      descEn: 'Close the bottom of the enclosure only after the interior is complete.',
      exampleKanji: '日',
      exampleLabel: 'Сонце / день (hi)',
    },
    {
      num: 7,
      titleUk: 'Пронизуюча риска пишеться наприкінці',
      titleEn: 'Piercing stroke drawn last',
      descUk:
        'Довга вертикаль чи горизонталь, яка перетинає весь ієрогліф наскрізь, завершує малюнок.',
      descEn: 'A long stroke cutting through the entire character is drawn last.',
      exampleKanji: '車',
      exampleLabel: 'Автомобіль / віз (kuruma)',
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1F2924]/45 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="bg-white border border-[#E2E8E4] rounded-2xl w-full max-w-3xl max-h-[92vh] overflow-y-auto shadow-xl p-6 sm:p-8 animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between pb-4 border-b border-[#E2E8E4]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#E8F3EC] border border-[#C5DFD0] flex items-center justify-center text-[#2D7A4E] shrink-0">
              <HelpCircle className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#2D7A4E] font-semibold">
                {isUk ? 'Довідник каліграфії · 筆順と画数' : 'Calligraphy Guide · Hitsujun'}
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-[#1F2924] mt-0.5">
                {isUk
                  ? 'Що означає кількість рисок і навіщо порядок?'
                  : 'What does stroke count mean and why order matters?'}
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-[#5C6B63] hover:text-[#1F2924] rounded-lg hover:bg-[#F4F7F5] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="space-y-6 pt-5 text-sm">
          {/* Key Concept Callout */}
          <div className="p-4 rounded-xl bg-[#F0F7F2] border border-[#C5DFD0] space-y-2">
            <h3 className="font-bold text-[#1F2924] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#2D7A4E]" />
              <span>
                {isUk
                  ? 'Що таке «риска» (画 - каку) в японській мові?'
                  : 'What is a "stroke" (kaku) in Japanese?'}
              </span>
            </h3>
            <p className="text-[#5C6B63] leading-relaxed text-xs sm:text-sm">
              {isUk ? (
                <>
                  <strong className="text-[#1F2924]">Риска (画数 - какусу)</strong> — це одна
                  неперервна лінія від моменту, коли перо чи пензель торкається паперу, до
                  моменту, коли його відривають. Навіть якщо лінія повертає під кутом або має
                  гачок (як верхній правий кут у{' '}
                  <span className="font-bold font-jp text-[#2D7A4E]">日</span> чи{' '}
                  <span className="font-bold font-jp text-[#2D7A4E]">口</span>), вона вважається{' '}
                  <strong className="text-[#1F2924]">однією єдиною рискою</strong>!
                </>
              ) : (
                <>
                  A <strong className="text-[#1F2924]">stroke (kakusu)</strong> is a single
                  continuous line drawn from the moment the pen or brush touches the paper until
                  it is lifted. Even if a line turns a corner or has a hook, as long as the pen
                  is not lifted, it counts as{' '}
                  <strong className="text-[#1F2924]">one stroke</strong>!
                </>
              )}
            </p>
          </div>

          {/* Three Reasons Why It Matters */}
          <div>
            <h3 className="text-xs font-bold text-[#5C6B63] uppercase tracking-wider mb-3">
              {isUk ? 'Чому це важливо для початківця?' : 'Why is this essential for learners?'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-4 rounded-xl bg-[#F4F7F5] border border-[#E2E8E4]">
                <div className="w-8 h-8 rounded-lg bg-[#EDF7F5] text-[#2D8A78] flex items-center justify-center mb-2">
                  <Smartphone className="w-4 h-4" />
                </div>
                <h4 className="font-bold text-[#1F2924] text-xs mb-1">
                  {isUk ? '1. Пошук на смартфоні' : '1. Digital Handwriting'}
                </h4>
                <p className="text-[11px] text-[#5C6B63] leading-relaxed">
                  {isUk
                    ? 'Коли ви малюєте кандзі на екрані телефона, система розпізнає символ за кількістю та черговістю рисок. Якщо порядок порушений — телефон не знайде потрібний знак.'
                    : 'Smartphones use stroke order and count to recognize your handwriting. Drawing strokes wrongly prevents keyboard recognition.'}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#F4F7F5] border border-[#E2E8E4]">
                <div className="w-8 h-8 rounded-lg bg-[#E8F3EC] text-[#2D7A4E] flex items-center justify-center mb-2">
                  <BookOpen className="w-4 h-4" />
                </div>
                <h4 className="font-bold text-[#1F2924] text-xs mb-1">
                  {isUk ? '2. Пошук у словниках' : '2. Dictionary Lookup'}
                </h4>
                <p className="text-[11px] text-[#5C6B63] leading-relaxed">
                  {isUk
                    ? 'Усі японські словники впорядковані за кількістю рисок. Бачите незнайоме кандзі? Порахуйте риски — і знайдете його за кілька секунд!'
                    : 'Kanji dictionaries are ordered by radical and stroke counts. Counting strokes lets you instantly look up unknown kanji.'}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#F4F7F5] border border-[#E2E8E4]">
                <div className="w-8 h-8 rounded-lg bg-[#F5E6C4] text-[#92620A] flex items-center justify-center mb-2">
                  <PenTool className="w-4 h-4" />
                </div>
                <h4 className="font-bold text-[#1F2924] text-xs mb-1">
                  {isUk ? '3. Баланс та естетика' : '3. Visual Balance'}
                </h4>
                <p className="text-[11px] text-[#5C6B63] leading-relaxed">
                  {isUk
                    ? 'Порядок рисок (хіцуджюн) формувався століттями, щоб рука рухалася природно, а ієрогліф завжди виглядав пропорційним і гармонійним.'
                    : 'Stroke order ensures natural hand momentum and makes characters visually balanced, avoiding clumsy proportions.'}
                </p>
              </div>
            </div>
          </div>

          {/* 7 Fundamental Rules */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold text-[#5C6B63] uppercase tracking-wider">
                {isUk
                  ? '7 золотих правил порядку написання (筆順 - Хіцуджюн)'
                  : 'The 7 Golden Rules of Stroke Order (Hitsujun)'}
              </h3>
            </div>

            <div className="space-y-2.5">
              {rules.map((rule) => (
                <div
                  key={rule.num}
                  className="p-3.5 rounded-xl bg-[#F4F7F5] border border-[#E2E8E4] flex items-start gap-3.5 hover:border-[#2D7A4E]/40 transition-colors"
                >
                  <div className="w-6 h-6 rounded-full bg-[#2D7A4E] text-white font-mono font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                    {rule.num}
                  </div>

                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-[#1F2924] text-xs sm:text-sm">
                      {isUk ? rule.titleUk : rule.titleEn}
                    </h4>
                    <p className="text-xs text-[#5C6B63] mt-0.5 leading-relaxed">
                      {isUk ? rule.descUk : rule.descEn}
                    </p>
                  </div>

                  {/* Visual Example Kanji Badge */}
                  <div className="flex flex-col items-center justify-center px-3 py-1.5 rounded-xl bg-white border border-[#E2E8E4] shrink-0">
                    <span className="font-jp text-2xl font-bold text-[#1F2924] leading-none">
                      {rule.exampleKanji}
                    </span>
                    <span className="text-[9px] text-[#5C6B63] font-medium mt-1 whitespace-nowrap">
                      {rule.exampleLabel}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Footer Note */}
          <div className="p-3.5 rounded-xl bg-[#F5E6C4]/65 border border-[#E8D4A4] flex items-center gap-2.5 text-xs text-[#92620A]">
            <CheckCircle className="w-4 h-4 shrink-0 text-[#92620A]" />
            <p>
              {isUk
                ? 'Усі 16 ієрогліфів у нашій бібліотеці мають вбудовану покрокову анімацію рисок! Натисніть на будь-яку картку, щоб спробувати.'
                : 'All 16 kanji in our library have interactive step-by-step stroke animations built in! Click any card to try it.'}
            </p>
          </div>
        </div>

        {/* Modal Close Button */}
        <div className="mt-6 pt-4 border-t border-[#E2E8E4] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-[#2D7A4E] hover:bg-[#23613D] text-white text-xs font-semibold transition-all duration-200 shadow-sm cursor-pointer"
          >
            {isUk ? 'Зрозуміло, дякую!' : 'Got it, thank you!'}
          </button>
        </div>
      </div>
    </div>
  );
};
