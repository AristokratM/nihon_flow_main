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

export function loadCards(): Flashcard[] {
  try {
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

export function getTodayDateString(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
