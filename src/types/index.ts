export type JLPTLevel = 'Zero' | 'N5' | 'N4' | 'N3' | 'N2' | 'N1';

export type DeckDifficulty = 'level_0' | 'n5' | 'n4' | 'n3' | 'n2' | 'n1';

export type MasteryLevel = 0 | 1 | 2 | 3; 
// 0: New, 1: Learning, 2: Reviewing, 3: Mastered

export type AppLanguage = 'uk' | 'en';

export type NavigationTab = 'dashboard' | 'topics' | 'manual' | 'kana' | 'decks' | 'kanji' | 'cards';

export interface Flashcard {
  id: string;
  deckId: string;
  japanese: string;
  reading: string; // Hiragana or Katakana furigana
  romaji: string;
  meaning: string;
  meaningUk?: string;
  partOfSpeech: string;
  partOfSpeechUk?: string;
  jlpt: JLPTLevel;
  exampleJp: string;
  exampleFurigana?: string;
  exampleEn: string;
  exampleUk?: string;
  notes?: string;
  notesUk?: string;
  mastery: MasteryLevel;
  reviewsCount: number;
  lastReviewed?: string; // ISO date
  nextReviewAt?: string; // ISO timestamptz (SRS next review timestamp)
  intervalDays?: number; // SM-2 interval in days (default 0)
  easeFactor?: number; // SM-2 ease factor (default 2.5, min 1.3)
}

export type SrsRating = 'again' | 'good' | 'easy';

export interface SrsScheduleUpdate {
  intervalDays: number;
  easeFactor: number;
  nextReviewAt: string;
}

export type WritingCharType = 'kanji' | 'hiragana' | 'katakana';

export interface WritingProgressEntry {
  character: string;
  charType: WritingCharType;
  mastery: MasteryLevel;
  reviewsCount: number;
  updatedAt?: string;
}

export type WritingProgressMap = Record<string, WritingProgressEntry>;

export interface CharacterStudyEntry {
  mastery: MasteryLevel;
  reviewsCount: number;
  updatedAt?: string;
}

export type CharacterStudyMap = Record<string, CharacterStudyEntry>;

export interface Deck {
  id: string;
  title: string;
  titleUk?: string;
  titleJp: string;
  description: string;
  descriptionUk?: string;
  level: JLPTLevel;
  difficulty?: DeckDifficulty;
  topicId?: string;
  iconName: string;
  colorScheme: 'indigo' | 'rose' | 'emerald' | 'amber' | 'slate' | 'sky';
  cardIds?: string[];
  isBeginnerRecommended?: boolean;
}

export interface Topic {
  id: string;
  titleUk: string;
  titleEn: string;
  descriptionUk: string;
  descriptionEn: string;
  difficultyRangeUk: string;
  difficultyRangeEn: string;
  primaryDifficulty: DeckDifficulty;
  difficulties: DeckDifficulty[];
  deckIds: string[];
}

export interface KanjiCompound {
  word: string;
  reading: string;
  meaning: string;
  meaningUk?: string;
}

export interface StrokeStep {
  step: number;
  path: string; // SVG path data (viewBox 0 0 100 100)
  directionUk: string;
  directionEn: string;
  startPoint: [number, number]; // [x, y] coordinates for stroke order badge
}

export interface KanjiItem {
  character: string;
  meaning: string;
  meaningUk?: string;
  onyomi: string[];
  kunyomi: string[];
  strokes: number;
  jlpt: 'N5' | 'N4';
  radicals: string;
  mnemonic: string;
  mnemonicUk?: string;
  grade: number;
  commonCompounds: KanjiCompound[];
  strokeSteps?: StrokeStep[];
}

export interface KanaItem {
  kana: string;
  romaji: string;
  type: 'hiragana' | 'katakana';
  row: string;
  mnemonic: string;
  mnemonicUk?: string;
  soundExample: string;
  soundExampleUk?: string;
  exampleWord?: {
    jp: string;
    reading: string;
    romaji: string;
    meaning: string;
    meaningUk?: string;
  };
}

export interface UserStats {
  streakDays: number;
  cardsStudiedToday: number;
  totalReviews: number;
  lastStudyDate: string; // YYYY-MM-DD
  dailyGoal: number;
  kanaLearnedCount?: number;
}
