import {
  AppLanguage,
  CharacterStudyMap,
  Deck,
  Flashcard,
  KanjiItem,
  MasteryLevel,
  UserStats,
  WritingCharType,
  WritingProgressMap,
} from '../types';
import { INITIAL_CARDS, INITIAL_DECKS, INITIAL_KANJI, INITIAL_USER_STATS } from '../data/initialData';
import { getDeckDifficulty } from './difficulty';

const STORAGE_KEYS = {
  CARDS: 'komorebi_cards_v3',
  DECKS: 'komorebi_decks_v3',
  KANJI: 'komorebi_kanji_v3',
  STATS: 'komorebi_stats_v3',
  THEME: 'komorebi_theme_v3',
  LANG: 'komorebi_lang_v3',
  BOOKMARKED_KANJI: 'komorebi_bookmarked_kanji_v3',
  WRITING_PROGRESS: 'komorebi_writing_progress_v2',
  WRITING_PROGRESS_LEGACY: 'komorebi_writing_progress_v1',
  CHARACTER_STUDY: 'komorebi_character_study_v1',
  MANUAL_PROGRESS: 'nihonflow_manual_progress',
  DAILY_NEW_CARDS: 'komorebi_daily_new_cards_v1',
};

export const FREE_DAILY_NEW_CARDS_LIMIT = 10;

export const MANUAL_CHAPTER_IDS = [1, 2, 3, 4, 5, 6] as const;
export const MANUAL_TOTAL_CHAPTERS = MANUAL_CHAPTER_IDS.length;
const VALID_MANUAL_CHAPTER_SET = new Set<number>(MANUAL_CHAPTER_IDS);

const VALID_CHAR_TYPES = new Set<WritingCharType>(['kanji', 'hiragana', 'katakana']);

export function loadLanguage(): AppLanguage {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.LANG);
    if (saved === 'en' || saved === 'uk') return saved;
    return 'uk'; // Default to Ukrainian as requested
  } catch {
    return 'uk';
  }
}

export function saveLanguage(lang: AppLanguage): void {
  try {
    localStorage.setItem(STORAGE_KEYS.LANG, lang);
  } catch (e) {
    console.error('Error saving language:', e);
  }
}

function isLegacyDemoStats(parsed: Record<string, unknown>): boolean {
  return (
    parsed.lastStudyDate === '2026-11-11' &&
    parsed.totalReviews === 86 &&
    parsed.streakDays === 6 &&
    parsed.cardsStudiedToday === 14
  );
}

function clearLegacyDemoLocalStorageIfUntouched(): void {
  try {
    const rawStats = localStorage.getItem(STORAGE_KEYS.STATS);
    if (!rawStats) return;
    const parsedStats = JSON.parse(rawStats);
    if (parsedStats && typeof parsedStats === 'object' && isLegacyDemoStats(parsedStats)) {
      localStorage.removeItem(STORAGE_KEYS.STATS);
      localStorage.removeItem(STORAGE_KEYS.CARDS);
    }
  } catch {
    // Ignore malformed storage
  }
}

export function loadCards(): Flashcard[] {
  try {
    clearLegacyDemoLocalStorageIfUntouched();
    const raw = localStorage.getItem(STORAGE_KEYS.CARDS);
    if (!raw) return INITIAL_CARDS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return INITIAL_CARDS;

    const standardById = new Map(INITIAL_CARDS.map((c) => [c.id, c]));
    return parsed.map((cached: Flashcard) => {
      const standard = standardById.get(cached.id);
      if (!standard) return cached;
      // Refresh static text & Ukrainian localization from INITIAL_CARDS while preserving all user progress/SRS fields
      return {
        ...standard,
        mastery: cached.mastery ?? 0,
        reviewsCount: cached.reviewsCount ?? 0,
        lastReviewed: cached.lastReviewed,
        nextReviewAt: cached.nextReviewAt,
        intervalDays: cached.intervalDays,
        easeFactor: cached.easeFactor,
      };
    });
  } catch (e) {
    console.error('Error loading cards from storage:', e);
    return INITIAL_CARDS;
  }
}

export function saveCards(cards: Flashcard[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.CARDS, JSON.stringify(cards));
  } catch (e) {
    console.error('Error saving cards to storage:', e);
  }
}

export function loadDecks(): Deck[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.DECKS);
    if (!raw) return INITIAL_DECKS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return INITIAL_DECKS;

    const standardById = new Map(INITIAL_DECKS.map((d) => [d.id, d]));
    return parsed.map((cached: Deck) => {
      const standard = standardById.get(cached.id);
      if (standard) {
        return {
          ...cached,
          ...standard,
          difficulty: getDeckDifficulty(standard),
        };
      }
      const { topicId: _ignoredTopicId, ...customRest } = cached;
      return {
        ...customRest,
        difficulty: getDeckDifficulty(customRest),
      };
    });
  } catch (e) {
    console.error('Error loading decks from storage:', e);
    return INITIAL_DECKS;
  }
}

export function saveDecks(decks: Deck[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.DECKS, JSON.stringify(decks));
  } catch (e) {
    console.error('Error saving decks to storage:', e);
  }
}

export function loadKanjiList(): KanjiItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.KANJI);
    if (!raw) return INITIAL_KANJI;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_KANJI;
  } catch (e) {
    console.error('Error loading kanji from storage:', e);
    return INITIAL_KANJI;
  }
}

export function loadUserStats(): UserStats {
  try {
    clearLegacyDemoLocalStorageIfUntouched();
    const raw = localStorage.getItem(STORAGE_KEYS.STATS);
    if (!raw) return INITIAL_USER_STATS;
    const parsed = JSON.parse(raw);
    return { ...INITIAL_USER_STATS, ...parsed };
  } catch (e) {
    console.error('Error loading stats from storage:', e);
    return INITIAL_USER_STATS;
  }
}

export function saveUserStats(stats: UserStats): void {
  try {
    localStorage.setItem(STORAGE_KEYS.STATS, JSON.stringify(stats));
  } catch (e) {
    console.error('Error saving stats to storage:', e);
  }
}

export function loadWritingProgress(): WritingProgressMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.WRITING_PROGRESS);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const clean: WritingProgressMap = {};
    for (const [key, entry] of Object.entries(parsed as Record<string, unknown>)) {
      if (!entry || typeof entry !== 'object') continue;
      const e = entry as Record<string, unknown>;
      const character = typeof e.character === 'string' && e.character.trim() ? e.character.trim() : '';
      const charType =
        typeof e.charType === 'string' && VALID_CHAR_TYPES.has(e.charType as WritingCharType)
          ? (e.charType as WritingCharType)
          : null;
      if (!character || !charType) continue;

      const m = e.mastery;
      const mastery: MasteryLevel = m === 0 || m === 1 || m === 2 || m === 3 ? m : 0;
      const reviewsCount =
        typeof e.reviewsCount === 'number' && Number.isFinite(e.reviewsCount) && e.reviewsCount >= 0
          ? Math.floor(e.reviewsCount)
          : 0;
      if (mastery > 0 || reviewsCount > 0) {
        clean[key] = {
          character,
          charType,
          mastery,
          reviewsCount,
          updatedAt: typeof e.updatedAt === 'string' ? e.updatedAt : undefined,
        };
      }
    }
    return clean;
  } catch (e) {
    console.error('Error loading writing progress from storage:', e);
    return {};
  }
}

export function saveWritingProgress(progress: WritingProgressMap): void {
  try {
    localStorage.setItem(STORAGE_KEYS.WRITING_PROGRESS, JSON.stringify(progress));
  } catch (e) {
    console.error('Error saving writing progress to storage:', e);
  }
}

export function loadCharacterStudyProgress(): CharacterStudyMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CHARACTER_STUDY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const clean: CharacterStudyMap = {};
    for (const [cardId, entry] of Object.entries(parsed as Record<string, unknown>)) {
      if (!entry || typeof entry !== 'object') continue;
      const e = entry as Record<string, unknown>;
      const m = e.mastery;
      const mastery: MasteryLevel = m === 0 || m === 1 || m === 2 || m === 3 ? m : 0;
      const reviewsCount =
        typeof e.reviewsCount === 'number' && Number.isFinite(e.reviewsCount) && e.reviewsCount >= 0
          ? Math.floor(e.reviewsCount)
          : 0;
      if (mastery > 0 || reviewsCount > 0) {
        clean[cardId] = {
          mastery,
          reviewsCount,
          updatedAt: typeof e.updatedAt === 'string' ? e.updatedAt : undefined,
        };
      }
    }
    return clean;
  } catch (e) {
    console.error('Error loading character study progress from storage:', e);
    return {};
  }
}

export function saveCharacterStudyProgress(progress: CharacterStudyMap): void {
  try {
    localStorage.setItem(STORAGE_KEYS.CHARACTER_STUDY, JSON.stringify(progress));
  } catch (e) {
    console.error('Error saving character study progress to storage:', e);
  }
}

export function loadManualProgress(): number[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.MANUAL_PROGRESS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const unique = new Set<number>();
    for (const item of parsed) {
      const id = typeof item === 'number' ? item : Number(item);
      if (Number.isInteger(id) && VALID_MANUAL_CHAPTER_SET.has(id)) {
        unique.add(id);
      }
    }
    return Array.from(unique).sort((a, b) => a - b);
  } catch (e) {
    console.error('Error loading manual progress from storage:', e);
    return [];
  }
}

export function saveManualProgress(chapterIds: number[]): void {
  try {
    const clean = Array.from(
      new Set(chapterIds.filter((id) => Number.isInteger(id) && VALID_MANUAL_CHAPTER_SET.has(id)))
    ).sort((a, b) => a - b);
    localStorage.setItem(STORAGE_KEYS.MANUAL_PROGRESS, JSON.stringify(clean));
  } catch (e) {
    console.error('Error saving manual progress to storage:', e);
  }
}

export function loadDailyNewCardsCount(): number {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.DAILY_NEW_CARDS);
    if (!raw) return 0;
    const parsed = JSON.parse(raw) as { date?: unknown; count?: unknown };
    if (parsed && parsed.date === getTodayDateString() && typeof parsed.count === 'number' && Number.isFinite(parsed.count)) {
      return Math.max(0, Math.floor(parsed.count));
    }
    return 0;
  } catch {
    return 0;
  }
}

export function saveDailyNewCardsCount(count: number): void {
  try {
    const safeCount = Math.max(0, Math.floor(count));
    localStorage.setItem(
      STORAGE_KEYS.DAILY_NEW_CARDS,
      JSON.stringify({ date: getTodayDateString(), count: safeCount })
    );
  } catch (e) {
    console.error('Error saving daily new cards count:', e);
  }
}

export function clearLocalProgress(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.CARDS);
    localStorage.removeItem(STORAGE_KEYS.DECKS);
    localStorage.removeItem(STORAGE_KEYS.KANJI);
    localStorage.removeItem(STORAGE_KEYS.STATS);
    localStorage.removeItem(STORAGE_KEYS.BOOKMARKED_KANJI);
    localStorage.removeItem(STORAGE_KEYS.WRITING_PROGRESS);
    localStorage.removeItem(STORAGE_KEYS.WRITING_PROGRESS_LEGACY);
    localStorage.removeItem(STORAGE_KEYS.CHARACTER_STUDY);
    localStorage.removeItem(STORAGE_KEYS.DAILY_NEW_CARDS);
  } catch (e) {
    console.error('Error clearing local progress:', e);
  }
}

function formatLocalDate(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function getTodayDateString(): string {
  return formatLocalDate(new Date());
}

export function getYesterdayDateString(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return formatLocalDate(d);
}

export function getEffectiveUserStats(stats: UserStats): UserStats {
  const today = getTodayDateString();
  const yesterday = getYesterdayDateString();
  const studiedToday = stats.lastStudyDate === today;
  const streakActive = studiedToday || stats.lastStudyDate === yesterday;

  return {
    ...stats,
    cardsStudiedToday: studiedToday ? stats.cardsStudiedToday : 0,
    streakDays: streakActive ? stats.streakDays : 0,
  };
}
