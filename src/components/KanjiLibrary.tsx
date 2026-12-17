import React, { useState, useRef, useEffect } from 'react';
import { 
  Search, 
  Volume2, 
  PenTool, 
  Eraser, 
  X, 
  ExternalLink, 
  Layers, 
  Sparkles,
  BookOpen,
  CheckCircle,
  HelpCircle,
  PlayCircle
} from 'lucide-react';
import { AppLanguage, KanjiItem, JLPTLevel } from '../types';
import { playJapaneseSpeech } from '../utils/audio';
import { useTranslation } from '../utils/i18n';
import { KanjiStrokePlayer } from './KanjiStrokePlayer';
import { KanjiStrokeGuideModal } from './KanjiStrokeGuideModal';

interface KanjiLibraryProps {
  kanjiList: KanjiItem[];
  lang: AppLanguage;
}

export const KanjiLibrary: React.FC<KanjiLibraryProps> = ({ kanjiList, lang }) => {
  const { t } = useTranslation(lang);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedJlpt, setSelectedJlpt] = useState<string>('all');
  const [selectedKanji, setSelectedKanji] = useState<KanjiItem | null>(null);
  const [showGuideModal, setShowGuideModal] = useState<boolean>(false);

  // Filter kanji with support for Ukrainian meanings
  const filteredKanji = kanjiList.filter(k => {
    const matchesJlpt = selectedJlpt === 'all' || k.jlpt === selectedJlpt;
    const query = searchQuery.toLowerCase().trim();
    if (!query) return matchesJlpt;

    const matchesChar = k.character.includes(query);
    const matchesMeaning = k.meaning.toLowerCase().includes(query);
    const matchesMeaningUk = k.meaningUk ? k.meaningUk.toLowerCase().includes(query) : false;
    const matchesOn = k.onyomi.some(o => o.toLowerCase().includes(query));
    const matchesKun = k.kunyomi.some(ku => ku.toLowerCase().includes(query));
    const matchesRadical = k.radicals.toLowerCase().includes(query);

    return matchesJlpt && (matchesChar || matchesMeaning || matchesMeaningUk || matchesOn || matchesKun || matchesRadical);
  });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 animate-in fade-in duration-200">
      {/* Header section */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
        <div>
          <span className="text-xs font-semibold text-rose-600 dark:text-rose-400 uppercase tracking-wider font-mono">
            {t('kanjiBadge')}
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-100 mt-1 font-jp">
            {t('kanjiTitle')}
          </h1>
          <p className="text-sm text-stone-600 dark:text-stone-400 mt-1 max-w-2xl">
            {t('kanjiDesc')}
          </p>
        </div>

        {/* Level filter tabs & Educational Stroke Count Button */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Guide Explainer Button */}
          <button
            type="button"
            onClick={() => setShowGuideModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-200/80 dark:border-rose-900/60 hover:bg-rose-100 dark:hover:bg-rose-900/50 transition-colors shadow-2xs cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
            <span>{lang === 'uk' ? 'Що означає кількість рисок?' : 'What does stroke count mean?'}</span>
          </button>

          {/* Level filter tabs */}
          <div className="flex items-center gap-1 p-1 bg-stone-200/70 dark:bg-stone-900 rounded-lg shrink-0">
            {(['all', 'N5', 'N4'] as const).map(level => (
              <button
                key={level}
                onClick={() => setSelectedJlpt(level)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  selectedJlpt === level
                    ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-xs font-semibold'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
                }`}
              >
                {level === 'all' ? (lang === 'uk' ? 'Усі Кандзі' : 'All Kanji') : `JLPT ${level}`}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative mb-6">
        <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={t('kanjiSearchPlaceholder')}
          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-sm text-stone-900 dark:text-stone-100 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500 transition-all shadow-xs"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 text-xs"
          >
            Clear
          </button>
        )}
      </div>

      {/* Kanji Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
        {filteredKanji.map((kanji) => {
          const displayMeaning = lang === 'uk' && kanji.meaningUk 
            ? kanji.meaningUk 
            : kanji.meaning;
          const subMeaning = lang === 'uk' && kanji.meaningUk ? kanji.meaning : null;

          return (
            <div
              key={kanji.character}
              onClick={() => setSelectedKanji(kanji)}
              className="group cursor-pointer bg-white dark:bg-stone-900 hover:bg-stone-50 dark:hover:bg-stone-850 border border-stone-200 dark:border-stone-800 hover:border-rose-300 dark:hover:border-rose-900/60 rounded-xl p-4 transition-all duration-200 hover:-translate-y-0.5 shadow-xs hover:shadow flex flex-col items-center text-center select-none"
            >
              {/* Top Tag & Stroke */}
              <div className="w-full flex items-center justify-between text-[11px] text-stone-400 dark:text-stone-500 mb-2">
                <span className="font-mono text-rose-600 dark:text-rose-400 font-semibold">{kanji.jlpt}</span>
                <span 
                  className="hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer font-medium"
                  title={lang === 'uk' ? 'Кількість неперервних ліній (какусу). Натисніть для перегляду анімації' : 'Stroke count (kakusu). Click to view stroke order'}
                >
                  {kanji.strokes} {t('strokes')}
                </span>
              </div>

              {/* Kanji Character */}
              <div className="text-4xl sm:text-5xl font-bold font-jp text-stone-900 dark:text-stone-100 group-hover:scale-105 transition-transform my-1">
                {kanji.character}
              </div>

              {/* Meaning */}
              <div className="text-xs font-semibold text-stone-800 dark:text-stone-200 truncate w-full mt-1">
                {displayMeaning}
              </div>

              {subMeaning && (
                <div className="text-[10px] text-stone-400 truncate w-full">
                  EN: {subMeaning}
                </div>
              )}

              {/* Main Reading */}
              <div className="text-[11px] text-stone-500 dark:text-stone-400 font-jp truncate w-full mt-0.5">
                {kanji.kunyomi[0] || kanji.onyomi[0]}
              </div>

              <div className="mt-3 pt-2 w-full border-t border-stone-100 dark:border-stone-800/80 flex items-center justify-center gap-1.5 text-[11px] text-stone-500 group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors">
                <PlayCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                <span className="font-medium">{lang === 'uk' ? 'Порядок рисок' : 'Stroke order'}</span>
              </div>
            </div>
          );
        })}
      </div>

      {filteredKanji.length === 0 && (
        <div className="py-16 text-center text-stone-500 dark:text-stone-400">
          <p>No kanji found matching "{searchQuery}".</p>
          <button
            onClick={() => { setSearchQuery(''); setSelectedJlpt('all'); }}
            className="mt-2 text-sm text-rose-600 dark:text-rose-400 hover:underline"
          >
            Reset Filters
          </button>
        </div>
      )}

      {/* Kanji Detail Modal with Animated Stroke Player & Canvas Practice */}
      {selectedKanji && (
        <KanjiDetailModal
          kanji={selectedKanji}
          lang={lang}
          onOpenGuide={() => setShowGuideModal(true)}
          onClose={() => setSelectedKanji(null)}
        />
      )}

      {/* Educational Stroke Order & Count Guide Modal */}
      {showGuideModal && (
        <KanjiStrokeGuideModal
          lang={lang}
          onClose={() => setShowGuideModal(false)}
        />
      )}
    </div>
  );
};

// Kanji Detail Modal with interactive Stroke Player & Canvas Drawing Pad
interface KanjiDetailModalProps {
  kanji: KanjiItem;
  lang: AppLanguage;
  onOpenGuide: () => void;
  onClose: () => void;
}

const KanjiDetailModal: React.FC<KanjiDetailModalProps> = ({ 
  kanji, 
  lang, 
  onOpenGuide, 
  onClose 
}) => {
  const { t } = useTranslation(lang);
  const [activeTab, setActiveTab] = useState<'player' | 'canvas'>('player');

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);
  const [showGuideChar, setShowGuideChar] = useState(true);

  // Initialize Canvas Grid
  const drawGrid = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    ctx.clearRect(0, 0, width, height);

    // Crosshair guidelines (traditional Japanese square grid)
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);

    // Center vertical
    ctx.beginPath();
    ctx.moveTo(width / 2, 0);
    ctx.lineTo(width / 2, height);
    ctx.stroke();

    // Center horizontal
    ctx.beginPath();
    ctx.moveTo(0, height / 2);
    ctx.lineTo(width, height / 2);
    ctx.stroke();

    ctx.setLineDash([]);
  };

  useEffect(() => {
    if (activeTab !== 'canvas') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set high resolution for canvas
    const size = 240;
    canvas.width = size * 2;
    canvas.height = size * 2;
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;
    ctx.scale(2, 2);

    drawGrid(ctx, size, size);
    setHasDrawn(false);
  }, [kanji, activeTab]);

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawGrid(ctx, 240, 240);
    setHasDrawn(false);
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    setIsDrawing(true);
    setHasDrawn(true);

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    const x = clientX - rect.left;
    const y = clientY - rect.top;

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#e11d48'; // Rose ink color
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    const x = clientX - rect.left;
    const y = clientY - rect.top;

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const mainMeaning = lang === 'uk' && kanji.meaningUk ? kanji.meaningUk : kanji.meaning;
  const secondaryMeaning = lang === 'uk' && kanji.meaningUk ? kanji.meaning : null;

  return (
    <div 
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div 
        className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto shadow-2xl p-6 sm:p-8 animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar with close button & Stroke Count Explainer trigger */}
        <div className="flex items-center justify-between pb-4 border-b border-stone-200 dark:border-stone-800">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold text-rose-600 dark:text-rose-400">
              {kanji.jlpt}
            </span>
            <span className="text-stone-300 dark:text-stone-700">·</span>
            <span className="text-xs text-stone-500 dark:text-stone-400">
              {t('kanjiGrade')} {kanji.grade}
            </span>
            <span className="text-stone-300 dark:text-stone-700">·</span>
            {/* Interactive Stroke Count badge with Help modal trigger */}
            <button
              type="button"
              onClick={onOpenGuide}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-stone-100 hover:bg-rose-50 dark:bg-stone-800 dark:hover:bg-rose-950/60 text-xs text-stone-600 dark:text-stone-300 hover:text-rose-700 dark:hover:text-rose-300 font-medium transition-colors"
              title={lang === 'uk' ? 'Що означає кількість рисок? Натисніть для пояснення' : 'What does stroke count mean? Click to learn'}
            >
              <span>{kanji.strokes} {t('strokes')}</span>
              <HelpCircle className="w-3 h-3 text-rose-600 dark:text-rose-400" />
            </button>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Two-Column Layout: Kanji Info & Practice / Player View */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6">
          {/* Column 1: Character & Readings */}
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="text-6xl sm:text-7xl font-bold font-jp text-stone-900 dark:text-stone-100">
                {kanji.character}
              </div>
              <div>
                <h3 className="text-xl font-bold text-stone-900 dark:text-stone-100 leading-snug">
                  {mainMeaning}
                </h3>
                {secondaryMeaning && (
                  <p className="text-xs text-stone-500 dark:text-stone-400 font-sans">
                    EN: {secondaryMeaning}
                  </p>
                )}
                <div className="flex items-center gap-1.5 mt-1 text-xs text-stone-500 dark:text-stone-400">
                  <span>Radical (Ключ):</span>
                  <span className="font-jp font-semibold text-stone-800 dark:text-stone-200">
                    {kanji.radicals}
                  </span>
                </div>
              </div>
            </div>

            {/* Audio Pronunciation */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => playJapaneseSpeech(kanji.kunyomi[0] || kanji.character)}
                className="px-3 py-1.5 rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 hover:bg-stone-100 dark:hover:bg-stone-750 text-xs font-medium text-stone-700 dark:text-stone-300 flex items-center gap-1.5 transition-colors"
              >
                <Volume2 className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                <span>{t('kanjiHearChar')}</span>
              </button>
            </div>

            {/* Readings Box */}
            <div className="bg-stone-50 dark:bg-stone-950/60 p-3.5 rounded-xl border border-stone-200/80 dark:border-stone-800 text-xs space-y-2">
              <div>
                <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-0.5">
                  {t('kanjiOnyomi')}
                </span>
                <span className="font-jp text-stone-900 dark:text-stone-100 font-medium">
                  {kanji.onyomi.join(', ') || '—'}
                </span>
              </div>
              <div className="pt-1.5 border-t border-stone-200/60 dark:border-stone-800/80">
                <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-0.5">
                  {t('kanjiKunyomi')}
                </span>
                <span className="font-jp text-stone-900 dark:text-stone-100 font-medium">
                  {kanji.kunyomi.join(', ') || '—'}
                </span>
              </div>
            </div>

            {/* Mnemonic Hook */}
            {(kanji.mnemonicUk || kanji.mnemonic) && (
              <div className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed bg-rose-50/60 dark:bg-rose-950/30 p-3 rounded-xl border border-rose-100 dark:border-rose-900/40">
                <span className="font-semibold text-rose-700 dark:text-rose-400 block mb-0.5">
                  {t('visualHook')}
                </span>
                {lang === 'uk' && kanji.mnemonicUk ? kanji.mnemonicUk : kanji.mnemonic}
              </div>
            )}
          </div>

          {/* Column 2: Interactive Stroke Player & Canvas Practice */}
          <div className="flex flex-col items-center">
            {/* View Mode Switcher: Animated Stroke Order vs Practice Canvas */}
            <div className="flex items-center gap-1 p-1 bg-stone-100 dark:bg-stone-800 rounded-xl mb-3 w-full">
              <button
                type="button"
                onClick={() => setActiveTab('player')}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                  activeTab === 'player'
                    ? 'bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-xs'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
                }`}
              >
                <PlayCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                <span>{lang === 'uk' ? 'Анімація рисок' : 'Stroke Order'}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('canvas')}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                  activeTab === 'canvas'
                    ? 'bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-xs'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
                }`}
              >
                <PenTool className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                <span>{lang === 'uk' ? 'Малювання' : 'Practice Pad'}</span>
              </button>
            </div>

            {/* TAB 1: Animated Stroke Player */}
            {activeTab === 'player' && (
              <KanjiStrokePlayer
                character={kanji.character}
                strokesCount={kanji.strokes}
                steps={kanji.strokeSteps || []}
                lang={lang}
              />
            )}

            {/* TAB 2: Freehand Drawing Canvas */}
            {activeTab === 'canvas' && (
              <div className="flex flex-col items-center w-full">
                <div className="w-full flex items-center justify-between text-xs text-stone-500 mb-2">
                  <span className="font-semibold text-stone-700 dark:text-stone-300 flex items-center gap-1">
                    <PenTool className="w-3.5 h-3.5 text-rose-600" />
                    <span>{t('kanjiDrawPad')}</span>
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowGuideChar(!showGuideChar)}
                      className={`text-[11px] px-2 py-0.5 rounded transition-colors ${
                        showGuideChar 
                          ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300 font-medium' 
                          : 'text-stone-500 hover:text-stone-700 dark:hover:text-stone-300'
                      }`}
                    >
                      {showGuideChar ? t('kanjiGuideOn') : t('kanjiGuideOff')}
                    </button>
                    <button
                      type="button"
                      onClick={clearCanvas}
                      className="text-[11px] text-stone-500 hover:text-rose-600 dark:hover:text-rose-400 flex items-center gap-1"
                    >
                      <Eraser className="w-3 h-3" />
                      <span>{t('kanjiClear')}</span>
                    </button>
                  </div>
                </div>

                {/* Canvas Box with faint background guide */}
                <div className="relative w-[240px] h-[240px] rounded-xl border-2 border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-950 overflow-hidden shadow-inner touch-none flex items-center justify-center">
                  {showGuideChar && (
                    <div 
                      className="absolute inset-0 flex items-center justify-center font-jp text-[140px] text-stone-200 dark:text-stone-800/80 pointer-events-none select-none font-bold"
                      style={{ opacity: 0.6 }}
                    >
                      {kanji.character}
                    </div>
                  )}
                  <canvas
                    ref={canvasRef}
                    onMouseDown={startDrawing}
                    onMouseMove={draw}
                    onMouseUp={stopDrawing}
                    onMouseLeave={stopDrawing}
                    onTouchStart={startDrawing}
                    onTouchMove={draw}
                    onTouchEnd={stopDrawing}
                    className="relative z-10 cursor-crosshair"
                  />
                </div>
                <p className="text-[11px] text-stone-400 dark:text-stone-500 mt-2 text-center">
                  {t('kanjiDrawTip')}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Common Compounds Section */}
        {kanji.commonCompounds.length > 0 && (
          <div className="mt-6 pt-5 border-t border-stone-200 dark:border-stone-800">
            <span className="text-xs font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider block mb-3">
              {t('kanjiCompoundsTitle')}
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {kanji.commonCompounds.map((compound) => {
                const compMeaning = lang === 'uk' && compound.meaningUk ? compound.meaningUk : compound.meaning;
                const compSub = lang === 'uk' && compound.meaningUk ? compound.meaning : null;

                return (
                  <div
                    key={compound.word}
                    className="flex items-center justify-between p-2.5 rounded-lg bg-stone-50 dark:bg-stone-950/60 border border-stone-200/70 dark:border-stone-800/80 text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm font-jp text-stone-900 dark:text-stone-100">
                          {compound.word}
                        </span>
                        <span className="text-stone-500 font-jp">
                          {compound.reading}
                        </span>
                      </div>
                      <div className="text-stone-700 dark:text-stone-300 font-medium mt-0.5">
                        {compMeaning}
                      </div>
                      {compSub && (
                        <div className="text-[10px] text-stone-400">
                          EN: {compSub}
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => playJapaneseSpeech(compound.reading)}
                      className="p-1.5 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200"
                      title="Pronounce compound"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
