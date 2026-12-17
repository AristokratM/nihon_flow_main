import React from 'react';
import { 
  X, 
  HelpCircle, 
  BookOpen, 
  Smartphone, 
  Compass, 
  Sparkles, 
  Layers, 
  CheckCircle,
  ArrowRight,
  PenTool
} from 'lucide-react';
import { AppLanguage } from '../types';

interface KanjiStrokeGuideModalProps {
  lang: AppLanguage;
  onClose: () => void;
}

export const KanjiStrokeGuideModal: React.FC<KanjiStrokeGuideModalProps> = ({ lang, onClose }) => {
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
      descUk: 'Якщо символ має вертикальну вісь симетрії, спочатку малюється центральний стовбур, потім ліве і праве крило.',
      descEn: 'If a kanji has a center line with symmetric sides, draw center first.',
      exampleKanji: '水',
      exampleLabel: 'Вода (mizu)',
    },
    {
      num: 5,
      titleUk: 'Зовнішня рамка перед внутрішнім вмістом',
      titleEn: 'Outer frame before inner contents',
      descUk: 'Спершу окреслюється контур або зовнішній «будиночок», а потім малюється те, що всередині нього.',
      descEn: 'Frame the outer box before drawing what lives inside.',
      exampleKanji: '月',
      exampleLabel: 'Місяць (tsuki)',
    },
    {
      num: 6,
      titleUk: 'Нижня замикаюча риска — завжди остання',
      titleEn: 'Closing stroke drawn last',
      descUk: 'Рамка закривається знизу лише ПІСЛЯ того, як усе всередині повністю намальовано.',
      descEn: 'Close the bottom of the enclosure only after the interior is complete.',
      exampleKanji: '日',
      exampleLabel: 'Сонце / день (hi)',
    },
    {
      num: 7,
      titleUk: 'Пронизуюча риска пишеться наприкінці',
      titleEn: 'Piercing stroke drawn last',
      descUk: 'Довга вертикаль чи горизонталь, яка перетинає весь ієрогліф наскрізь, завершує малюнок.',
      descEn: 'A long stroke cutting through the entire character is drawn last.',
      exampleKanji: '車',
      exampleLabel: 'Автомобіль / віз (kuruma)',
    },
  ];

  return (
    <div 
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div 
        className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl w-full max-w-3xl max-h-[92vh] overflow-y-auto shadow-2xl p-6 sm:p-8 animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between pb-4 border-b border-stone-200 dark:border-stone-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900/50 flex items-center justify-center text-rose-600 dark:text-rose-400 shrink-0">
              <HelpCircle className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-mono uppercase tracking-wider text-rose-600 dark:text-rose-400 font-semibold">
                {isUk ? 'Довідник каліграфії · 筆順と画数' : 'Calligraphy Guide · Hitsujun'}
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-stone-900 dark:text-stone-100 mt-0.5">
                {isUk ? 'Що означає кількість рисок і навіщо порядок?' : 'What does stroke count mean and why order matters?'}
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="space-y-6 pt-5 text-sm">
          {/* Key Concept Callout */}
          <div className="p-4 rounded-xl bg-gradient-to-r from-stone-50 to-rose-50/40 dark:from-stone-950 dark:via-stone-950/90 dark:to-rose-950/40 border border-stone-200/80 dark:border-white/10 space-y-2">
            <h3 className="font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-rose-600 dark:text-rose-400" />
              <span>{isUk ? 'Що таке «риска» (画 - каку) в японській мові?' : 'What is a "stroke" (kaku) in Japanese?'}</span>
            </h3>
            <p className="text-stone-700 dark:text-stone-300 leading-relaxed text-xs sm:text-sm">
              {isUk ? (
                <>
                  <strong className="text-stone-900 dark:text-stone-100">Риска (画数 - какусу)</strong> — це одна неперервна лінія від моменту, коли перо чи пензель торкається паперу, до моменту, коли його відривають. Навіть якщо лінія повертає під кутом або має гачок (як верхній правий кут у <span className="font-bold font-jp text-rose-600 dark:text-rose-400">日</span> чи <span className="font-bold font-jp text-rose-600 dark:text-rose-400">口</span>), вона вважається <strong className="text-stone-900 dark:text-stone-100">однією єдиною рискою</strong>!
                </>
              ) : (
                <>
                  A <strong className="text-stone-900 dark:text-stone-100">stroke (kakusu)</strong> is a single continuous line drawn from the moment the pen or brush touches the paper until it is lifted. Even if a line turns a corner or has a hook, as long as the pen is not lifted, it counts as <strong className="text-stone-900 dark:text-stone-100">one stroke</strong>!
                </>
              )}
            </p>
          </div>

          {/* Three Reasons Why It Matters */}
          <div>
            <h3 className="text-xs font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider mb-3">
              {isUk ? 'Чому це важливо для початківця?' : 'Why is this essential for learners?'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3.5 rounded-xl bg-white dark:bg-white/[0.04] border border-stone-200/80 dark:border-white/10 shadow-2xs">
                <div className="w-8 h-8 rounded-lg bg-sky-100 dark:bg-sky-950/70 text-sky-600 dark:text-sky-400 flex items-center justify-center mb-2">
                  <Smartphone className="w-4 h-4" />
                </div>
                <h4 className="font-bold text-stone-900 dark:text-stone-100 text-xs mb-1">
                  {isUk ? '1. Пошук на смартфоні' : '1. Digital Handwriting'}
                </h4>
                <p className="text-[11px] text-stone-600 dark:text-stone-300 leading-relaxed">
                  {isUk 
                    ? 'Коли ви малюєте кандзі на екрані телефона, система розпізнає символ за кількістю та черговістю рисок. Якщо порядок порушений — телефон не знайде потрібний знак.' 
                    : 'Smartphones use stroke order and count to recognize your handwriting. Drawing strokes wrongly prevents keyboard recognition.'}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-white dark:bg-white/[0.04] border border-stone-200/80 dark:border-white/10 shadow-2xs">
                <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-2">
                  <BookOpen className="w-4 h-4" />
                </div>
                <h4 className="font-bold text-stone-900 dark:text-stone-100 text-xs mb-1">
                  {isUk ? '2. Пошук у словниках' : '2. Dictionary Lookup'}
                </h4>
                <p className="text-[11px] text-stone-600 dark:text-stone-300 leading-relaxed">
                  {isUk 
                    ? 'Усі японські словники впорядковані за кількістю рисок. Бачите незнайоме кандзі? Порахуйте риски — і знайдете його за кілька секунд!' 
                    : 'Kanji dictionaries are ordered by radical and stroke counts. Counting strokes lets you instantly look up unknown kanji.'}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-white dark:bg-white/[0.04] border border-stone-200/80 dark:border-white/10 shadow-2xs">
                <div className="w-8 h-8 rounded-lg bg-rose-100 dark:bg-rose-950/70 text-rose-600 dark:text-rose-400 flex items-center justify-center mb-2">
                  <PenTool className="w-4 h-4" />
                </div>
                <h4 className="font-bold text-stone-900 dark:text-stone-100 text-xs mb-1">
                  {isUk ? '3. Баланс та естетика' : '3. Visual Balance'}
                </h4>
                <p className="text-[11px] text-stone-600 dark:text-stone-300 leading-relaxed">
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
              <h3 className="text-xs font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider">
                {isUk ? '7 золотих правил порядку написання (筆順 - Хіцуджюн)' : 'The 7 Golden Rules of Stroke Order (Hitsujun)'}
              </h3>
            </div>

            <div className="space-y-2.5">
              {rules.map((rule) => (
                <div 
                  key={rule.num}
                  className="p-3 rounded-xl bg-stone-50/70 dark:bg-stone-950/70 border border-stone-200/70 dark:border-white/10 flex items-start gap-3.5 hover:border-rose-300 dark:hover:border-rose-500/40 transition-colors"
                >
                  <div className="w-6 h-6 rounded-full bg-rose-600 text-white font-mono font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                    {rule.num}
                  </div>

                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-stone-900 dark:text-stone-100 text-xs sm:text-sm">
                      {isUk ? rule.titleUk : rule.titleEn}
                    </h4>
                    <p className="text-xs text-stone-600 dark:text-stone-300 mt-0.5 leading-relaxed">
                      {isUk ? rule.descUk : rule.descEn}
                    </p>
                  </div>

                  {/* Visual Example Kanji Badge */}
                  <div className="flex flex-col items-center justify-center px-3 py-1.5 rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-white/10 shrink-0">
                    <span className="font-jp text-2xl font-bold text-stone-900 dark:text-stone-100 leading-none">
                      {rule.exampleKanji}
                    </span>
                    <span className="text-[9px] text-stone-500 dark:text-stone-400 font-medium mt-1 whitespace-nowrap">
                      {rule.exampleLabel}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Footer Note */}
          <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200/60 dark:border-amber-900/40 flex items-center gap-2.5 text-xs text-amber-800 dark:text-amber-300">
            <CheckCircle className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <p>
              {isUk 
                ? 'Усі 16 ієрогліфів у нашій бібліотеці мають вбудовану покрокову анімацію рисок! Натисніть на будь-яку картку, щоб спробувати.' 
                : 'All 16 kanji in our library have interactive step-by-step stroke animations built in! Click any card to try it.'}
            </p>
          </div>
        </div>

        {/* Modal Close Button */}
        <div className="mt-6 pt-4 border-t border-stone-200 dark:border-stone-800 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 text-xs font-bold hover:bg-stone-800 dark:hover:bg-white transition-colors shadow-xs"
          >
            {isUk ? 'Зрозуміло, дякую!' : 'Got it, thank you!'}
          </button>
        </div>
      </div>
    </div>
  );
};
