import { supabase } from '../lib/supabase';
import { AppLanguage, Deck, Flashcard, UserStats } from '../types';
import { INITIAL_USER_STATS } from '../data/initialData';

export interface UserProgressPayload {
  cards: Flashcard[];
  decks: Deck[];
  userStats: UserStats;
  lang: AppLanguage;
  darkMode: boolean;
}

export interface LoadProgressResult {
  exists: boolean;
  data: Partial<UserProgressPayload> | null;
  error: string | null;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isValidFlashcard(item: unknown): item is Flashcard {
  return (
    isPlainObject(item) &&
    typeof item.id === 'string' &&
    typeof item.deckId === 'string' &&
    typeof item.japanese === 'string' &&
    typeof item.meaning === 'string'
  );
}

function isValidDeck(item: unknown): item is Deck {
  return (
    isPlainObject(item) &&
    typeof item.id === 'string' &&
    typeof item.title === 'string'
  );
}

function sanitizeUserStats(raw: unknown): UserStats | undefined {
  if (!isPlainObject(raw)) return undefined;
  return {
    ...INITIAL_USER_STATS,
    streakDays:
      typeof raw.streakDays === 'number' && Number.isFinite(raw.streakDays)
        ? raw.streakDays
        : INITIAL_USER_STATS.streakDays,
    cardsStudiedToday:
      typeof raw.cardsStudiedToday === 'number' && Number.isFinite(raw.cardsStudiedToday)
        ? raw.cardsStudiedToday
        : INITIAL_USER_STATS.cardsStudiedToday,
    totalReviews:
      typeof raw.totalReviews === 'number' && Number.isFinite(raw.totalReviews)
        ? raw.totalReviews
        : INITIAL_USER_STATS.totalReviews,
    lastStudyDate:
      typeof raw.lastStudyDate === 'string'
        ? raw.lastStudyDate
        : INITIAL_USER_STATS.lastStudyDate,
    dailyGoal:
      typeof raw.dailyGoal === 'number' && Number.isFinite(raw.dailyGoal)
        ? raw.dailyGoal
        : INITIAL_USER_STATS.dailyGoal,
    kanaLearnedCount:
      typeof raw.kanaLearnedCount === 'number' && Number.isFinite(raw.kanaLearnedCount)
        ? raw.kanaLearnedCount
        : INITIAL_USER_STATS.kanaLearnedCount,
  };
}

export function validateProgressPayload(raw: unknown): Partial<UserProgressPayload> | null {
  if (!isPlainObject(raw)) return null;

  const validated: Partial<UserProgressPayload> = {};

  if (Array.isArray(raw.cards)) {
    const validCards = raw.cards.filter(isValidFlashcard);
    if (validCards.length > 0) {
      validated.cards = validCards;
    }
  }

  if (Array.isArray(raw.decks)) {
    const validDecks = raw.decks.filter(isValidDeck);
    if (validDecks.length > 0) {
      validated.decks = validDecks;
    }
  }

  const stats = sanitizeUserStats(raw.userStats);
  if (stats) {
    validated.userStats = stats;
  }

  if (raw.lang === 'uk' || raw.lang === 'en') {
    validated.lang = raw.lang;
  }

  if (typeof raw.darkMode === 'boolean') {
    validated.darkMode = raw.darkMode;
  }

  return Object.keys(validated).length > 0 ? validated : null;
}

export function getSafeAvatarUrl(url: unknown): string | null {
  if (typeof url !== 'string' || !url.trim()) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export async function loadUserProgress(userId: string): Promise<LoadProgressResult> {
  if (!supabase || !userId) {
    return { exists: false, data: null, error: null };
  }

  try {
    const { data, error } = await supabase
      .from('user_progress')
      .select('data, updated_at')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) {
      console.error('Failed to load cloud user progress:', error.message);
      return { exists: false, data: null, error: 'Failed to load cloud progress' };
    }

    if (!data) {
      return { exists: false, data: null, error: null };
    }

    return {
      exists: true,
      data: validateProgressPayload(data.data),
      error: null,
    };
  } catch (err) {
    console.error('Unexpected error loading cloud user progress:', err);
    return { exists: false, data: null, error: 'Failed to load cloud progress' };
  }
}

export async function saveUserProgress(
  userId: string,
  payload: UserProgressPayload
): Promise<{ error: string | null }> {
  if (!supabase || !userId) {
    return { error: null };
  }

  try {
    const { error } = await supabase
      .from('user_progress')
      .upsert(
        {
          user_id: userId,
          data: payload,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id' }
      );

    if (error) {
      console.error('Failed to save cloud user progress:', error.message);
      return { error: 'Failed to save cloud progress' };
    }

    return { error: null };
  } catch (err) {
    console.error('Unexpected error saving cloud user progress:', err);
    return { error: 'Failed to save cloud progress' };
  }
}
