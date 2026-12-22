import React, { useState } from 'react';
import { X, Plus, Eye, Lock } from 'lucide-react';
import { AppLanguage, Deck, Flashcard, JLPTLevel, MasteryLevel } from '../types';
import { useTranslation } from '../utils/i18n';
import { generateEntityId } from '../utils/cloudProgress';

interface CardCreatorModalProps {
  decks: Deck[];
  isOpen: boolean;
  isPro: boolean;
  onOpenPricing: () => void;
  onClose: () => void;
  onAddCard: (card: Flashcard, newDeckTitle?: string) => void;
  lang: AppLanguage;
}

export const CardCreatorModal: React.FC<CardCreatorModalProps> = ({
  decks,
  isOpen,
  isPro,
  onOpenPricing,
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
    if (!japanese.trim())
      errs.japanese =
        lang === 'uk' ? 'Введіть японське слово або кандзі' : 'Japanese word or kanji is required';
    if (!reading.trim())
      errs.reading =
        lang === 'uk' ? 'Введіть читання хіраганою' : 'Reading (Hiragana) is required';
    if (!meaningUk.trim() && !meaning.trim()) {
      errs.meaning =
        lang === 'uk'
          ? 'Введіть переклад (українською або англійською)'
          : 'Translation is required';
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

  const inputClass =
    'w-full px-3.5 py-2 rounded-xl border border-[#E2E8E4] bg-[#F4F7F5] text-sm text-[#1F2924] placeholder:text-[#8C9B93] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2D7A4E]/20 focus:border-[#2D7A4E] transition-all duration-200';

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
        <div className="flex items-center justify-between pb-4 border-b border-[#E2E8E4]">
          <div>
            <span className="text-xs font-semibold text-[#2D7A4E] uppercase tracking-wider font-mono">
              {t('creatorBadge')}
            </span>
            <h2 className="text-xl font-bold text-[#1F2924] font-jp mt-0.5">
              {t('creatorTitle')}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[#5C6B63] hover:text-[#1F2924] rounded-lg hover:bg-[#F4F7F5] transition-colors cursor-pointer"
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
                <label className="text-xs font-semibold text-[#1F2924]">
                  {t('fieldTargetDeck')}
                </label>
                <button
                  type="button"
                  onClick={() => {
                    if (!isPro && !createNewDeck) {
                      onClose();
                      onOpenPricing();
                      return;
                    }
                    setCreateNewDeck(!createNewDeck);
                  }}
                  className="inline-flex items-center gap-1 text-xs text-[#2D7A4E] hover:underline font-medium cursor-pointer"
                >
                  {!isPro && !createNewDeck && <Lock className="w-3 h-3 text-[#92620A]" />}
                  <span>{createNewDeck ? t('fieldPickDeckOpt') : t('fieldCreateDeckOpt')}</span>
                </button>
              </div>

              {createNewDeck ? (
                <input
                  type="text"
                  value={newDeckTitle}
                  onChange={(e) => setNewDeckTitle(e.target.value)}
                  placeholder="e.g. Моя нова колода, Улюблені фрази..."
                  className={inputClass}
                />
              ) : (
                <select
                  value={deckId}
                  onChange={(e) => setDeckId(e.target.value)}
                  className={inputClass}
                >
                  {decks.map((d) => (
                    <option key={d.id} value={d.id}>
                      {lang === 'uk' && d.titleUk ? d.titleUk : d.title} ({d.level})
                    </option>
                  ))}
                </select>
              )}
              {errors.newDeck && (
                <p className="text-xs text-[#D94B3D] mt-1">{errors.newDeck}</p>
              )}
            </div>

            {/* Japanese Word & Reading */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#1F2924] mb-1">
                  {t('fieldJpWord')}
                </label>
                <input
                  type="text"
                  value={japanese}
                  onChange={(e) => setJapanese(e.target.value)}
                  placeholder="e.g. 桜 or ありがとう"
                  className={`${inputClass} text-base font-jp`}
                />
                {errors.japanese && (
                  <p className="text-xs text-[#D94B3D] mt-1">{errors.japanese}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1F2924] mb-1">
                  {t('fieldReading')}
                </label>
                <input
                  type="text"
                  value={reading}
                  onChange={(e) => setReading(e.target.value)}
                  placeholder="e.g. さくら or ありがとう"
                  className={`${inputClass} font-jp`}
                />
                {errors.reading && (
                  <p className="text-xs text-[#D94B3D] mt-1">{errors.reading}</p>
                )}
              </div>
            </div>

            {/* Romaji */}
            <div>
              <label className="block text-xs font-semibold text-[#1F2924] mb-1">
                {t('fieldRomaji')}
              </label>
              <input
                type="text"
                value={romaji}
                onChange={(e) => setRomaji(e.target.value)}
                placeholder="e.g. sakura or arigatou"
                className={inputClass}
              />
            </div>

            {/* Meaning UK & EN */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#2D7A4E] mb-1">
                  🇺🇦 {t('fieldMeaningUk')}
                </label>
                <input
                  type="text"
                  value={meaningUk}
                  onChange={(e) => setMeaningUk(e.target.value)}
                  placeholder="наприклад: сакура або дякую"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1F2924] mb-1">
                  🇬🇧 {t('fieldMeaningEn')}
                </label>
                <input
                  type="text"
                  value={meaning}
                  onChange={(e) => setMeaning(e.target.value)}
                  placeholder="e.g. cherry blossom or thank you"
                  className={inputClass}
                />
              </div>
            </div>
            {errors.meaning && (
              <p className="text-xs text-[#D94B3D]">{errors.meaning}</p>
            )}

            {/* Part of Speech & JLPT Level */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#1F2924] mb-1">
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
                  className={inputClass}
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
                <label className="block text-xs font-semibold text-[#1F2924] mb-1">
                  {t('fieldJlpt')}
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['Zero', 'N5', 'N4', 'N3', 'N2', 'N1'] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setJlpt(lvl)}
                      className={`py-2 px-1 text-xs font-semibold rounded-xl border transition-all duration-200 cursor-pointer ${
                        jlpt === lvl
                          ? 'border-[#2D7A4E] bg-[#E8F3EC] text-[#2D7A4E]'
                          : 'border-[#E2E8E4] text-[#5C6B63] hover:bg-[#F4F7F5]'
                      }`}
                    >
                      {lvl === 'Zero' ? (lang === 'uk' ? 'Рівень 0' : 'Level 0') : lvl}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Example Japanese & Translations */}
            <div className="space-y-3 pt-2">
              <div>
                <label className="block text-xs font-semibold text-[#1F2924] mb-1">
                  {t('fieldExampleJp')}
                </label>
                <input
                  type="text"
                  value={exampleJp}
                  onChange={(e) => setExampleJp(e.target.value)}
                  placeholder="e.g. 春に桜が綺麗に咲きます。"
                  className={`${inputClass} font-jp`}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#2D7A4E] mb-1">
                    🇺🇦 {t('fieldExampleUk')}
                  </label>
                  <input
                    type="text"
                    value={exampleUk}
                    onChange={(e) => setExampleUk(e.target.value)}
                    placeholder="Навесні сакура гарно цвіте."
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1F2924] mb-1">
                    🇬🇧 {t('fieldExampleEn')}
                  </label>
                  <input
                    type="text"
                    value={exampleEn}
                    onChange={(e) => setExampleEn(e.target.value)}
                    placeholder="Cherry blossoms bloom in spring."
                    className={inputClass}
                  />
                </div>
              </div>
            </div>

            {/* Notes / Mnemonic */}
            <div>
              <label className="block text-xs font-semibold text-[#1F2924] mb-1">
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
                className={inputClass}
              />
            </div>

            {/* Submit Action */}
            <div className="pt-3">
              <button
                type="submit"
                className="w-full py-2.5 px-4 bg-[#2D7A4E] hover:bg-[#23613D] text-white rounded-xl text-sm font-semibold transition-all duration-200 shadow-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{t('btnSaveCard')}</span>
              </button>
            </div>
          </form>

          {/* Live Preview Column */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="w-full flex items-center justify-between text-xs text-[#5C6B63] mb-2">
              <span className="font-semibold text-[#1F2924] flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-[#2D7A4E]" />
                <span>{t('livePreviewTitle')}</span>
              </span>
              <div className="flex gap-1 bg-[#F4F7F5] border border-[#E2E8E4] p-0.5 rounded-lg">
                <button
                  type="button"
                  onClick={() => setPreviewSide('front')}
                  className={`px-2 py-0.5 text-[11px] rounded-md transition-colors cursor-pointer ${
                    previewSide === 'front'
                      ? 'bg-white font-semibold text-[#2D7A4E] shadow-xs'
                      : 'text-[#5C6B63]'
                  }`}
                >
                  Front
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewSide('back')}
                  className={`px-2 py-0.5 text-[11px] rounded-md transition-colors cursor-pointer ${
                    previewSide === 'back'
                      ? 'bg-white font-semibold text-[#2D7A4E] shadow-xs'
                      : 'text-[#5C6B63]'
                  }`}
                >
                  Back
                </button>
              </div>
            </div>

            {/* Card Mockup */}
            <div className="w-full min-h-[300px] bg-[#F4F7F5] border border-[#E2E8E4] rounded-2xl p-5 shadow-xs flex flex-col justify-between">
              {previewSide === 'front' ? (
                <>
                  <div className="flex items-center justify-between text-xs text-[#5C6B63]">
                    <span className="font-mono text-[#2D7A4E] font-bold">{jlpt}</span>
                    <span>{lang === 'uk' ? partOfSpeechUk : partOfSpeech}</span>
                  </div>

                  <div className="text-center py-6">
                    <div className="text-sm font-jp text-[#5C6B63] mb-1">
                      {reading || 'よみかた (reading)'}
                    </div>
                    <div className="text-4xl font-bold font-jp text-[#1F2924]">
                      {japanese || '日本語'}
                    </div>
                    {romaji && (
                      <div className="text-xs text-[#5C6B63] italic mt-1 font-mono">
                        "{romaji}"
                      </div>
                    )}
                  </div>

                  <div className="text-[11px] text-[#5C6B63] text-center border-t border-[#E2E8E4] pt-2">
                    {t('flipCard')}
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between text-xs text-[#5C6B63] pb-2 border-b border-[#E2E8E4]">
                    <span className="font-bold font-jp text-[#1F2924]">
                      {japanese || '日本語'}
                    </span>
                    <span className="text-[#5C6B63] font-jp">[{reading || 'よみかた'}]</span>
                  </div>

                  <div className="py-3">
                    <span className="text-[10px] uppercase font-bold text-[#2D7A4E] tracking-wider">
                      {t('meaningTitle')}
                    </span>
                    <h4 className="text-lg font-bold text-[#1F2924] capitalize">
                      {meaningUk || meaning || 'Переклад українською'}
                    </h4>
                    {meaning && meaningUk && (
                      <p className="text-xs text-[#5C6B63]">EN: {meaning}</p>
                    )}

                    {(exampleJp || exampleUk || exampleEn) && (
                      <div className="mt-3 p-3 bg-white rounded-xl border border-[#E2E8E4] text-xs space-y-1">
                        <div className="font-jp font-medium text-[#1F2924]">
                          {exampleJp || '例文 (Приклад речення)'}
                        </div>
                        {exampleUk && (
                          <div className="text-[#1F2924]">🇺🇦 "{exampleUk}"</div>
                        )}
                        {exampleEn && (
                          <div className="text-[#5C6B63] italic">🇬🇧 "{exampleEn}"</div>
                        )}
                      </div>
                    )}

                    {(notesUk || notes) && (
                      <div className="mt-2 text-xs text-[#5C6B63] italic">
                        Tip: {notesUk || notes}
                      </div>
                    )}
                  </div>

                  <div className="text-[10px] text-[#5C6B63] text-center">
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
