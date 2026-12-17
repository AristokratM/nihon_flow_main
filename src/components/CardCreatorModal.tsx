import React, { useState } from 'react';
import { X, Plus, Eye, Volume2, Sparkles, Check } from 'lucide-react';
import { AppLanguage, Deck, Flashcard, JLPTLevel, MasteryLevel } from '../types';
import { playJapaneseSpeech } from '../utils/audio';
import { useTranslation } from '../utils/i18n';
import { generateEntityId } from '../utils/cloudProgress';

interface CardCreatorModalProps {
  decks: Deck[];
  isOpen: boolean;
  onClose: () => void;
  onAddCard: (card: Flashcard, newDeckTitle?: string) => void;
  lang: AppLanguage;
}

export const CardCreatorModal: React.FC<CardCreatorModalProps> = ({
  decks,
  isOpen,
  onClose,
  onAddCard,
  lang,
}) => {
  const { t } = useTranslation(lang);
  const [deckId, setDeckId] = useState<string>(decks[0]?.id || 'deck-zero-survival');
  const [createNewDeck, setCreateNewDeck] = useState(false);
  const [newDeckTitle, setNewDeckTitle] = useState('');

  const [japanese, setJapanese] = useState('');
  const [reading, setReading] = useState('');
  const [romaji, setRomaji] = useState('');
  const [meaningUk, setMeaningUk] = useState('');
  const [meaning, setMeaning] = useState('');
  const [partOfSpeech, setPartOfSpeech] = useState('Noun (名詞)');
  const [partOfSpeechUk, setPartOfSpeechUk] = useState('Іменник');
  const [jlpt, setJlpt] = useState<JLPTLevel>('Zero');
  const [exampleJp, setExampleJp] = useState('');
  const [exampleFurigana, setExampleFurigana] = useState('');
  const [exampleUk, setExampleUk] = useState('');
  const [exampleEn, setExampleEn] = useState('');
  const [notes, setNotes] = useState('');
  const [notesUk, setNotesUk] = useState('');

  const [previewSide, setPreviewSide] = useState<'front' | 'back'>('front');
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  if (!isOpen) return null;

  const validate = () => {
    const errs: { [key: string]: string } = {};
    if (!japanese.trim()) errs.japanese = lang === 'uk' ? 'Введіть японське слово або кандзі' : 'Japanese word or kanji is required';
    if (!reading.trim()) errs.reading = lang === 'uk' ? 'Введіть читання хіраганою' : 'Reading (Hiragana) is required';
    if (!meaningUk.trim() && !meaning.trim()) {
      errs.meaning = lang === 'uk' ? 'Введіть переклад (українською або англійською)' : 'Translation is required';
    }
    if (createNewDeck && !newDeckTitle.trim()) {
      errs.newDeck = lang === 'uk' ? 'Вкажіть назву нової колоди' : 'Deck title is required';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const primaryMeaning = meaningUk.trim() || meaning.trim();
    const primaryEnMeaning = meaning.trim() || meaningUk.trim();

    const newCard: Flashcard = {
      id: generateEntityId(),
      deckId: createNewDeck ? generateEntityId() : deckId,
      japanese: japanese.trim(),
      reading: reading.trim(),
      romaji: romaji.trim() || reading.trim(),
      meaning: primaryEnMeaning,
      meaningUk: primaryMeaning,
      partOfSpeech: partOfSpeech.trim(),
      partOfSpeechUk: partOfSpeechUk.trim(),
      jlpt,
      exampleJp: exampleJp.trim() || `${japanese.trim()}です。`,
      exampleFurigana: exampleFurigana.trim() || `${reading.trim()} です。`,
      exampleUk: exampleUk.trim() || `Це ${primaryMeaning}.`,
      exampleEn: exampleEn.trim() || `This is ${primaryEnMeaning}.`,
      notes: notes.trim(),
      notesUk: notesUk.trim() || notes.trim(),
      mastery: 0 as MasteryLevel,
      reviewsCount: 0,
    };

    onAddCard(newCard, createNewDeck ? newDeckTitle.trim() : undefined);
    onClose();
  };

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
        <div className="flex items-center justify-between pb-4 border-b border-stone-200 dark:border-stone-800">
          <div>
            <span className="text-xs font-semibold text-rose-600 dark:text-rose-400 uppercase tracking-wider font-mono">
              {t('creatorBadge')}
            </span>
            <h2 className="text-xl font-bold text-stone-900 dark:text-stone-100 font-jp mt-0.5">
              {t('creatorTitle')}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6">
          {/* Form Column */}
          <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-4">
            {/* Target Deck */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                  {t('fieldTargetDeck')}
                </label>
                <button
                  type="button"
                  onClick={() => setCreateNewDeck(!createNewDeck)}
                  className="text-xs text-rose-600 dark:text-rose-400 hover:underline font-medium"
                >
                  {createNewDeck ? t('fieldPickDeckOpt') : t('fieldCreateDeckOpt')}
                </button>
              </div>

              {createNewDeck ? (
                <input
                  type="text"
                  value={newDeckTitle}
                  onChange={(e) => setNewDeckTitle(e.target.value)}
                  placeholder="e.g. Моя нова колода, Улюблені фрази..."
                  className="w-full px-3.5 py-2 rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500"
                />
              ) : (
                <select
                  value={deckId}
                  onChange={(e) => setDeckId(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500"
                >
                  {decks.map(d => (
                    <option key={d.id} value={d.id}>
                      {lang === 'uk' && d.titleUk ? d.titleUk : d.title} ({d.level})
                    </option>
                  ))}
                </select>
              )}
              {errors.newDeck && (
                <p className="text-xs text-rose-600 mt-1">{errors.newDeck}</p>
              )}
            </div>

            {/* Japanese Word & Reading */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                  {t('fieldJpWord')}
                </label>
                <input
                  type="text"
                  value={japanese}
                  onChange={(e) => setJapanese(e.target.value)}
                  placeholder="e.g. 桜 or ありがとう"
                  className="w-full px-3.5 py-2 rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 text-base font-jp text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500"
                />
                {errors.japanese && (
                  <p className="text-xs text-rose-600 mt-1">{errors.japanese}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                  {t('fieldReading')}
                </label>
                <input
                  type="text"
                  value={reading}
                  onChange={(e) => setReading(e.target.value)}
                  placeholder="e.g. さくら or ありがとう"
                  className="w-full px-3.5 py-2 rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 text-sm font-jp text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500"
                />
                {errors.reading && (
                  <p className="text-xs text-rose-600 mt-1">{errors.reading}</p>
                )}
              </div>
            </div>

            {/* Romaji */}
            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                {t('fieldRomaji')}
              </label>
              <input
                type="text"
                value={romaji}
                onChange={(e) => setRomaji(e.target.value)}
                placeholder="e.g. sakura or arigatou"
                className="w-full px-3.5 py-2 rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500"
              />
            </div>

            {/* Meaning UK & EN */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-rose-600 dark:text-rose-400 mb-1">
                  🇺🇦 {t('fieldMeaningUk')}
                </label>
                <input
                  type="text"
                  value={meaningUk}
                  onChange={(e) => setMeaningUk(e.target.value)}
                  placeholder="наприклад: сакура або дякую"
                  className="w-full px-3.5 py-2 rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                  🇬🇧 {t('fieldMeaningEn')}
                </label>
                <input
                  type="text"
                  value={meaning}
                  onChange={(e) => setMeaning(e.target.value)}
                  placeholder="e.g. cherry blossom or thank you"
                  className="w-full px-3.5 py-2 rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500"
                />
              </div>
            </div>
            {errors.meaning && (
              <p className="text-xs text-rose-600">{errors.meaning}</p>
            )}

            {/* Part of Speech & JLPT Level */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                  {t('fieldPartOfSpeech')}
                </label>
                <select
                  value={partOfSpeech}
                  onChange={(e) => {
                    setPartOfSpeech(e.target.value);
                    const selected = e.target.value;
                    if (selected.includes('Noun')) setPartOfSpeechUk('Іменник');
                    else if (selected.includes('Verb')) setPartOfSpeechUk('Дієслово');
                    else if (selected.includes('Adjective')) setPartOfSpeechUk('Прикметник');
                    else if (selected.includes('Expression')) setPartOfSpeechUk('Вираз');
                    else setPartOfSpeechUk('Слово');
                  }}
                  className="w-full px-3.5 py-2 rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500"
                >
                  <option value="Noun (名詞)">{t('posNoun')}</option>
                  <option value="Ichidan Verb (一段動詞)">{t('posIchidan')}</option>
                  <option value="Godan Verb (五段動詞)">{t('posGodan')}</option>
                  <option value="Suru Verb (サ変動詞)">{t('posSuru')}</option>
                  <option value="I-Adjective (い形容詞)">{t('posIAdj')}</option>
                  <option value="Na-Adjective (な形容詞)">{t('posNaAdj')}</option>
                  <option value="Expression (慣用句)">{t('posExpr')}</option>
                  <option value="Adverb (副詞)">{t('posAdverb')}</option>
                  <option value="Kanji / Radical (漢字)">{t('posKanji')}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                  {t('fieldJlpt')}
                </label>
                <div className="flex items-center gap-1.5">
                  {(['Zero', 'N5', 'N4', 'N3'] as const).map(lvl => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setJlpt(lvl)}
                      className={`flex-1 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                        jlpt === lvl
                          ? 'border-rose-600 bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300 dark:border-rose-500 font-bold'
                          : 'border-stone-200 dark:border-stone-800 text-stone-600 dark:text-stone-400 hover:bg-stone-50'
                      }`}
                    >
                      {lvl === 'Zero' ? 'Zero' : lvl}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Example Japanese & Translations */}
            <div className="space-y-3 pt-2">
              <div>
                <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                  {t('fieldExampleJp')}
                </label>
                <input
                  type="text"
                  value={exampleJp}
                  onChange={(e) => setExampleJp(e.target.value)}
                  placeholder="e.g. 春に桜が綺麗に咲きます。"
                  className="w-full px-3.5 py-2 rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 text-sm font-jp text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-rose-600 dark:text-rose-400 mb-1">
                    🇺🇦 {t('fieldExampleUk')}
                  </label>
                  <input
                    type="text"
                    value={exampleUk}
                    onChange={(e) => setExampleUk(e.target.value)}
                    placeholder="Навесні сакура гарно цвіте."
                    className="w-full px-3.5 py-2 rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                    🇬🇧 {t('fieldExampleEn')}
                  </label>
                  <input
                    type="text"
                    value={exampleEn}
                    onChange={(e) => setExampleEn(e.target.value)}
                    placeholder="Cherry blossoms bloom in spring."
                    className="w-full px-3.5 py-2 rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500"
                  />
                </div>
              </div>
            </div>

            {/* Notes / Mnemonic */}
            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                {t('fieldNotes')}
              </label>
              <textarea
                value={notesUk || notes}
                onChange={(e) => {
                  setNotesUk(e.target.value);
                  setNotes(e.target.value);
                }}
                placeholder="Підказка для легкого запам'ятовування..."
                rows={2}
                className="w-full px-3.5 py-2 rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500"
              />
            </div>

            {/* Submit Action */}
            <div className="pt-3">
              <button
                type="submit"
                className="w-full py-2.5 px-4 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-sm font-semibold transition-colors shadow-sm flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span>{t('btnSaveCard')}</span>
              </button>
            </div>
          </form>

          {/* Live Preview Column */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="w-full flex items-center justify-between text-xs text-stone-500 mb-2">
              <span className="font-semibold text-stone-700 dark:text-stone-300 flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-rose-600" />
                <span>{t('livePreviewTitle')}</span>
              </span>
              <div className="flex gap-1 bg-stone-100 dark:bg-stone-800 p-0.5 rounded-md">
                <button
                  type="button"
                  onClick={() => setPreviewSide('front')}
                  className={`px-2 py-0.5 text-[11px] rounded ${
                    previewSide === 'front' ? 'bg-white dark:bg-stone-700 font-semibold text-stone-900 dark:text-stone-100 shadow-xs' : 'text-stone-500'
                  }`}
                >
                  Front
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewSide('back')}
                  className={`px-2 py-0.5 text-[11px] rounded ${
                    previewSide === 'back' ? 'bg-white dark:bg-stone-700 font-semibold text-stone-900 dark:text-stone-100 shadow-xs' : 'text-stone-500'
                  }`}
                >
                  Back
                </button>
              </div>
            </div>

            {/* Card Mockup */}
            <div className="w-full min-h-[300px] bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
              {previewSide === 'front' ? (
                <>
                  <div className="flex items-center justify-between text-xs text-stone-500">
                    <span className="font-mono text-rose-600 font-bold">{jlpt}</span>
                    <span>{lang === 'uk' ? partOfSpeechUk : partOfSpeech}</span>
                  </div>

                  <div className="text-center py-6">
                    <div className="text-sm font-jp text-stone-500 mb-1">
                      {reading || 'よみかた (reading)'}
                    </div>
                    <div className="text-4xl font-bold font-jp text-stone-900 dark:text-stone-100">
                      {japanese || '日本語'}
                    </div>
                    {romaji && (
                      <div className="text-xs text-stone-400 italic mt-1 font-mono">
                        "{romaji}"
                      </div>
                    )}
                  </div>

                  <div className="text-[11px] text-stone-400 text-center border-t border-stone-200 dark:border-stone-800 pt-2">
                    {t('flipCard')}
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between text-xs text-stone-500 pb-2 border-b border-stone-200 dark:border-stone-800">
                    <span className="font-bold font-jp text-stone-900 dark:text-stone-100">
                      {japanese || '日本語'}
                    </span>
                    <span className="text-stone-400 font-jp">[{reading || 'よみかた'}]</span>
                  </div>

                  <div className="py-3">
                    <span className="text-[10px] uppercase font-bold text-rose-600 tracking-wider">
                      {t('meaningTitle')}
                    </span>
                    <h4 className="text-lg font-bold text-stone-900 dark:text-stone-100 capitalize">
                      {meaningUk || meaning || 'Переклад українською'}
                    </h4>
                    {meaning && meaningUk && (
                      <p className="text-xs text-stone-400">EN: {meaning}</p>
                    )}

                    {(exampleJp || exampleUk || exampleEn) && (
                      <div className="mt-3 p-3 bg-white dark:bg-stone-900 rounded-lg border border-stone-200 dark:border-stone-800 text-xs space-y-1">
                        <div className="font-jp font-medium text-stone-900 dark:text-stone-100">
                          {exampleJp || '例文 (Приклад речення)'}
                        </div>
                        {exampleUk && (
                          <div className="text-stone-700 dark:text-stone-300">
                            🇺🇦 "{exampleUk}"
                          </div>
                        )}
                        {exampleEn && (
                          <div className="text-stone-500 italic">
                            🇬🇧 "{exampleEn}"
                          </div>
                        )}
                      </div>
                    )}

                    {(notesUk || notes) && (
                      <div className="mt-2 text-xs text-stone-500 italic">
                        Tip: {notesUk || notes}
                      </div>
                    )}
                  </div>

                  <div className="text-[10px] text-stone-400 text-center">
                    {t('ratePrompt')}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
