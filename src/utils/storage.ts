import { AppLanguage, Deck, Flashcard, KanjiItem, UserStats } from '../types';
import { INITIAL_CARDS, INITIAL_DECKS, INITIAL_KANJI, INITIAL_USER_STATS } from '../data/initialData';

const STORAGE_KEYS = {
  CARDS: 'komorebi_cards_v3',
  DECKS: 'komorebi_decks_v3',
  KANJI: 'komorebi_kanji_v3',
  STATS: 'komorebi_stats_v3',
  THEME: 'komorebi_theme_v3',
  LANG: 'komorebi_lang_v3',
  BOOKMARKED_KANJI: 'komorebi_bookmarked_kanji_v3',
};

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
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_CARDS;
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
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_DECKS;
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

export function clearLocalProgress(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.CARDS);
    localStorage.removeItem(STORAGE_KEYS.DECKS);
    localStorage.removeItem(STORAGE_KEYS.KANJI);
    localStorage.removeItem(STORAGE_KEYS.STATS);
    localStorage.removeItem(STORAGE_KEYS.BOOKMARKED_KANJI);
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
