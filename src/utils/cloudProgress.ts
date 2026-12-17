import { supabase } from '../lib/supabase';
import {
  AppLanguage,
  CharacterStudyMap,
  Deck,
  Flashcard,
  JLPTLevel,
  MasteryLevel,
  UserStats,
  WritingProgressMap,
} from '../types';
import { INITIAL_CARDS, INITIAL_DECKS, INITIAL_USER_STATS } from '../data/initialData';

export const STANDARD_DECK_IDS = new Set<string>(INITIAL_DECKS.map((d) => d.id));
export const STANDARD_CARD_IDS = new Set<string>(INITIAL_CARDS.map((c) => c.id));

const STANDARD_CHAR_TO_CARD_ID = new Map<string, string>();
for (const card of INITIAL_CARDS) {
  if (card.japanese.length === 1 && !STANDARD_CHAR_TO_CARD_ID.has(card.japanese)) {
    STANDARD_CHAR_TO_CARD_ID.set(card.japanese, card.id);
  }
}

export function getKanjiCardId(character: string): string {
  return STANDARD_CHAR_TO_CARD_ID.get(character) ?? `kanji-${character}`;
}

export function getKanaCardId(kana: string): string {
  return STANDARD_CHAR_TO_CARD_ID.get(kana) ?? `kana-${kana}`;
}

export function masteryToPercent(level?: MasteryLevel): number {
  switch (level) {
    case 1:
      return 33;
    case 2:
      return 67;
    case 3:
      return 100;
    default:
      return 0;
  }
}

const VALID_LEVELS = new Set<JLPTLevel>(['Zero', 'N5', 'N4', 'N3']);
const VALID_COLORS = new Set<Deck['colorScheme']>([
  'indigo',
  'rose',
  'emerald',
  'amber',
  'slate',
  'sky',
]);

export interface ProfileData {
  lang: AppLanguage;
  darkMode: boolean;
  userStats: UserStats;
}

export interface CardProgressRow {
  cardId: string;
  mastery: MasteryLevel;
  reviewsCount: number;
  writingMastery: MasteryLevel;
  writingReviewsCount: number;
  updatedAt?: string;
}

export interface LoadedCloudState {
  profileExists: boolean;
  profile: ProfileData | null;
  decks: Deck[];
  cards: Flashcard[];
  writingProgress: WritingProgressMap;
  characterStudyProgress: CharacterStudyMap;
  error: string | null;
}

export function generateEntityId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  // Fallback RFC4122 v4-compatible UUID generator
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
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

function sanitizeMastery(value: unknown): MasteryLevel {
  if (value === 0 || value === 1 || value === 2 || value === 3) return value;
  return 0;
}

function sanitizeNumber(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : fallback;
}

function sanitizeLevel(value: unknown): JLPTLevel {
  if (typeof value === 'string' && VALID_LEVELS.has(value as JLPTLevel)) {
    return value as JLPTLevel;
  }
  return 'N5';
}

function sanitizeColorScheme(value: unknown): Deck['colorScheme'] {
  if (typeof value === 'string' && VALID_COLORS.has(value as Deck['colorScheme'])) {
    return value as Deck['colorScheme'];
  }
  return 'indigo';
}

function sanitizeStudyDate(value: unknown): string {
  if (typeof value !== 'string' || !value.trim()) return '';
  return value.trim().slice(0, 10);
}

export function mergeWithStandardData(
  customDecks: Deck[],
  customCards: Flashcard[],
  progressRows: CardProgressRow[]
): { decks: Deck[]; cards: Flashcard[] } {
  const progressMap = new Map<string, CardProgressRow>();
  for (const row of progressRows) {
    progressMap.set(row.cardId, row);
  }

  // Combine standard decks from app code with user's custom decks (avoiding duplicate IDs)
  const uniqueCustomDecks = customDecks.filter((d) => !STANDARD_DECK_IDS.has(d.id));
  const mergedDecks: Deck[] = [...INITIAL_DECKS, ...uniqueCustomDecks];

  const deckLevelMap = new Map<string, JLPTLevel>();
  for (const d of mergedDecks) {
    deckLevelMap.set(d.id, d.level);
  }

  // Combine standard cards from app code with user's custom cards and overlay user_card_progress
  const uniqueCustomCards = customCards
    .filter((c) => !STANDARD_CARD_IDS.has(c.id))
    .map((c) => ({
      ...c,
      jlpt: deckLevelMap.get(c.deckId) ?? c.jlpt,
    }));

  const mergedCards: Flashcard[] = [...uniqueCustomCards, ...INITIAL_CARDS].map((card) => {
    const progress = progressMap.get(card.id);
    if (!progress) {
      return {
        ...card,
        mastery: 0,
        reviewsCount: 0,
        writingMastery: 0,
        writingReviewsCount: 0,
        lastReviewed: undefined,
      };
    }
    return {
      ...card,
      mastery: progress.mastery,
      reviewsCount: progress.reviewsCount,
      writingMastery: progress.writingMastery,
      writingReviewsCount: progress.writingReviewsCount,
      lastReviewed: progress.updatedAt,
    };
  });

  return { decks: mergedDecks, cards: mergedCards };
}

export async function loadAllCloudData(userId: string): Promise<LoadedCloudState> {
  if (!supabase || !userId) {
    return {
      profileExists: false,
      profile: null,
      decks: INITIAL_DECKS,
      cards: INITIAL_CARDS,
      writingProgress: {},
      characterStudyProgress: {},
      error: null,
    };
  }

  try {
    const [profileRes, progressRes, decksRes, cardsRes] = await Promise.all([
      supabase
        .from('profiles')
        .select(
          'id, lang, dark_mode, daily_goal, streak_days, total_reviews, cards_studied_today, last_study_date'
        )
        .eq('id', userId)
        .maybeSingle(),
      supabase
        .from('user_card_progress')
        .select('card_id, mastery, reviews_count, writing_mastery, writing_reviews_count, updated_at')
        .eq('user_id', userId),
      supabase
        .from('custom_decks')
        .select('id, level, title, title_jp, description, icon_name, color_scheme')
        .eq('user_id', userId),
      supabase
        .from('custom_cards')
        .select('id, deck_id, japanese, reading, romaji, meaning, notes, example_jp, example_en')
        .eq('user_id', userId),
    ]);

    const firstError =
      profileRes.error || progressRes.error || decksRes.error || cardsRes.error;
    if (firstError) {
      console.error('Failed to load Supabase data:', firstError.message);
      return {
        profileExists: false,
        profile: null,
        decks: INITIAL_DECKS,
        cards: INITIAL_CARDS,
        writingProgress: {},
        characterStudyProgress: {},
        error: 'Failed to load cloud data',
      };
    }

    const profileRow = profileRes.data;
    const profile: ProfileData | null = profileRow
      ? {
          lang: profileRow.lang === 'en' ? 'en' : 'uk',
          darkMode: Boolean(profileRow.dark_mode),
          userStats: {
            ...INITIAL_USER_STATS,
            dailyGoal: sanitizeNumber(profileRow.daily_goal, INITIAL_USER_STATS.dailyGoal),
            streakDays: sanitizeNumber(profileRow.streak_days, 0),
            totalReviews: sanitizeNumber(profileRow.total_reviews, 0),
            cardsStudiedToday: sanitizeNumber(profileRow.cards_studied_today, 0),
            lastStudyDate: sanitizeStudyDate(profileRow.last_study_date),
          },
        }
      : null;

    const progressRows: CardProgressRow[] = Array.isArray(progressRes.data)
      ? progressRes.data
          .filter((r) => Boolean(r && typeof r.card_id === 'string'))
          .map((r) => ({
            cardId: String(r.card_id),
            mastery: sanitizeMastery(r.mastery),
            reviewsCount: sanitizeNumber(r.reviews_count, 0),
            writingMastery: sanitizeMastery(r.writing_mastery),
            writingReviewsCount: sanitizeNumber(r.writing_reviews_count, 0),
            updatedAt: typeof r.updated_at === 'string' ? r.updated_at : undefined,
          }))
      : [];

    const writingProgress: WritingProgressMap = {};
    const characterStudyProgress: CharacterStudyMap = {};
    for (const row of progressRows) {
      if (row.writingMastery > 0 || row.writingReviewsCount > 0) {
        writingProgress[row.cardId] = {
          writingMastery: row.writingMastery,
          writingReviewsCount: row.writingReviewsCount,
          updatedAt: row.updatedAt,
        };
      }
      if (row.mastery > 0 || row.reviewsCount > 0) {
        characterStudyProgress[row.cardId] = {
          mastery: row.mastery,
          reviewsCount: row.reviewsCount,
          updatedAt: row.updatedAt,
        };
      }
    }

    const customDecks: Deck[] = Array.isArray(decksRes.data)
      ? decksRes.data
          .filter((d) => Boolean(d && typeof d.id === 'string' && typeof d.title === 'string'))
          .map((d) => {
            const title = String(d.title);
            const description = typeof d.description === 'string' ? d.description : '';
            return {
              id: String(d.id),
              title,
              titleUk: title,
              titleJp: typeof d.title_jp === 'string' && d.title_jp ? d.title_jp : title,
              description,
              descriptionUk: description,
              level: sanitizeLevel(d.level),
              iconName: typeof d.icon_name === 'string' && d.icon_name ? d.icon_name : 'BookOpen',
              colorScheme: sanitizeColorScheme(d.color_scheme),
            };
          })
      : [];

    const customCards: Flashcard[] = Array.isArray(cardsRes.data)
      ? cardsRes.data
          .filter((c) =>
            Boolean(
              c &&
                typeof c.id === 'string' &&
                typeof c.deck_id === 'string' &&
                typeof c.japanese === 'string'
            )
          )
          .map((c) => {
            const meaning = typeof c.meaning === 'string' ? c.meaning : '';
            const reading = typeof c.reading === 'string' ? c.reading : '';
            const exampleEn = typeof c.example_en === 'string' ? c.example_en : '';
            const notes = typeof c.notes === 'string' ? c.notes : '';
            return {
              id: c.id as string,
              deckId: c.deck_id as string,
              japanese: c.japanese as string,
              reading,
              romaji: typeof c.romaji === 'string' && c.romaji ? c.romaji : reading,
              meaning,
              meaningUk: meaning,
              partOfSpeech: 'Noun',
              partOfSpeechUk: 'Іменник',
              jlpt: 'N5',
              exampleJp: typeof c.example_jp === 'string' ? c.example_jp : '',
              exampleEn,
              exampleUk: exampleEn,
              notes,
              notesUk: notes,
              mastery: 0,
              reviewsCount: 0,
              writingMastery: 0,
              writingReviewsCount: 0,
            };
          })
      : [];

    const { decks, cards } = mergeWithStandardData(customDecks, customCards, progressRows);

    return {
      profileExists: Boolean(profileRow),
      profile,
      decks,
      cards,
      writingProgress,
      characterStudyProgress,
      error: null,
    };
  } catch (err) {
    console.error('Unexpected error loading Supabase data:', err);
    return {
      profileExists: false,
      profile: null,
      decks: INITIAL_DECKS,
      cards: INITIAL_CARDS,
      writingProgress: {},
      characterStudyProgress: {},
      error: 'Failed to load cloud data',
    };
  }
}

export async function upsertProfile(
  userId: string,
  profile: ProfileData
): Promise<{ error: string | null }> {
  if (!supabase || !userId) return { error: null };

  try {
    const { error } = await supabase.from('profiles').upsert(
      {
        id: userId,
        lang: profile.lang,
        dark_mode: profile.darkMode,
        daily_goal: profile.userStats.dailyGoal,
        streak_days: profile.userStats.streakDays,
        total_reviews: profile.userStats.totalReviews,
        cards_studied_today: profile.userStats.cardsStudiedToday,
        last_study_date: profile.userStats.lastStudyDate || null,
      },
      { onConflict: 'id' }
    );

    if (error) {
      console.error('Failed to upsert profile:', error.message);
      return { error: 'Failed to save profile' };
    }
    return { error: null };
  } catch (err) {
    console.error('Unexpected error upserting profile:', err);
    return { error: 'Failed to save profile' };
  }
}

export async function upsertCardProgress(
  userId: string,
  cardId: string,
  mastery: MasteryLevel,
  reviewsCount: number
): Promise<{ error: string | null }> {
  if (!supabase || !userId || !cardId) return { error: null };

  try {
    // Only sends mastery & reviews_count so existing writing_mastery/writing_reviews_count are never overwritten
    const { error } = await supabase.from('user_card_progress').upsert(
      {
        user_id: userId,
        card_id: cardId,
        mastery,
        reviews_count: reviewsCount,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,card_id' }
    );

    if (error) {
      console.error('Failed to upsert card progress:', error.message);
      return { error: 'Failed to save card progress' };
    }
    return { error: null };
  } catch (err) {
    console.error('Unexpected error upserting card progress:', err);
    return { error: 'Failed to save card progress' };
  }
}

export async function upsertWritingProgress(
  userId: string,
  cardId: string,
  writingMastery: MasteryLevel,
  writingReviewsCount: number
): Promise<{ error: string | null }> {
  if (!supabase || !userId || !cardId) return { error: null };

  try {
    // Only sends writing_mastery & writing_reviews_count so existing mastery/reviews_count are never overwritten
    const { error } = await supabase.from('user_card_progress').upsert(
      {
        user_id: userId,
        card_id: cardId,
        writing_mastery: writingMastery,
        writing_reviews_count: writingReviewsCount,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,card_id' }
    );

    if (error) {
      console.error('Failed to upsert writing progress:', error.message);
      return { error: 'Failed to save writing progress' };
    }
    return { error: null };
  } catch (err) {
    console.error('Unexpected error upserting writing progress:', err);
    return { error: 'Failed to save writing progress' };
  }
}

export async function upsertCustomDeck(
  userId: string,
  deck: Deck
): Promise<{ error: string | null }> {
  if (!supabase || !userId || STANDARD_DECK_IDS.has(deck.id)) return { error: null };

  try {
    const { error } = await supabase.from('custom_decks').upsert(
      {
        id: deck.id,
        user_id: userId,
        level: deck.level,
        title: deck.titleUk || deck.title,
        title_jp: deck.titleJp || deck.title,
        description: deck.descriptionUk || deck.description || '',
        icon_name: deck.iconName || 'BookOpen',
        color_scheme: deck.colorScheme || 'indigo',
      },
      { onConflict: 'id' }
    );

    if (error) {
      console.error('Failed to save custom deck:', error.message);
      return { error: 'Failed to save custom deck' };
    }
    return { error: null };
  } catch (err) {
    console.error('Unexpected error saving custom deck:', err);
    return { error: 'Failed to save custom deck' };
  }
}

export async function upsertCustomCard(
  userId: string,
  card: Flashcard
): Promise<{ error: string | null }> {
  if (!supabase || !userId || STANDARD_CARD_IDS.has(card.id)) return { error: null };

  try {
    const { error } = await supabase.from('custom_cards').upsert(
      {
        id: card.id,
        user_id: userId,
        deck_id: card.deckId,
        japanese: card.japanese,
        reading: card.reading,
        romaji: card.romaji || card.reading,
        meaning: card.meaningUk || card.meaning,
        notes: card.notesUk || card.notes || '',
        example_jp: card.exampleJp || '',
        example_en: card.exampleUk || card.exampleEn || '',
      },
      { onConflict: 'id' }
    );

    if (error) {
      console.error('Failed to save custom card:', error.message);
      return { error: 'Failed to save custom card' };
    }
    return { error: null };
  } catch (err) {
    console.error('Unexpected error saving custom card:', err);
    return { error: 'Failed to save custom card' };
  }
}

export async function deleteCustomCard(
  userId: string,
  cardId: string
): Promise<{ error: string | null }> {
  if (!supabase || !userId || !cardId) return { error: null };

  try {
    const tasks: PromiseLike<{ error: { message: string } | null }>[] = [
      supabase
        .from('user_card_progress')
        .delete()
        .eq('user_id', userId)
        .eq('card_id', cardId),
    ];

    if (!STANDARD_CARD_IDS.has(cardId)) {
      tasks.push(
        supabase
          .from('custom_cards')
          .delete()
          .eq('user_id', userId)
          .eq('id', cardId)
      );
    }

    const results = await Promise.all(tasks);
    const failed = results.find((r) => r.error);
    if (failed?.error) {
      console.error('Failed to delete custom card:', failed.error.message);
      return { error: 'Failed to delete card' };
    }
    return { error: null };
  } catch (err) {
    console.error('Unexpected error deleting custom card:', err);
    return { error: 'Failed to delete card' };
  }
}

export async function seedInitialLocalDataToCloud(
  userId: string,
  localState: {
    profile: ProfileData;
    decks: Deck[];
    cards: Flashcard[];
    writingProgress?: WritingProgressMap;
    characterStudyProgress?: CharacterStudyMap;
  }
): Promise<void> {
  if (!supabase || !userId) return;

  await upsertProfile(userId, localState.profile);

  // Only upload user-created custom decks first (in case of FK from custom_cards.deck_id)
  const customDecks = localState.decks.filter((d) => !STANDARD_DECK_IDS.has(d.id));
  if (customDecks.length > 0) {
    const { error } = await supabase.from('custom_decks').upsert(
      customDecks.map((deck) => ({
        id: deck.id,
        user_id: userId,
        level: deck.level,
        title: deck.titleUk || deck.title,
        title_jp: deck.titleJp || deck.title,
        description: deck.descriptionUk || deck.description || '',
        icon_name: deck.iconName || 'BookOpen',
        color_scheme: deck.colorScheme || 'indigo',
      })),
      { onConflict: 'id' }
    );
    if (error) {
      console.error('Failed to seed custom decks:', error.message);
    }
  }

  // Only upload user-created custom cards
  const customCards = localState.cards.filter((c) => !STANDARD_CARD_IDS.has(c.id));
  if (customCards.length > 0) {
    const { error } = await supabase.from('custom_cards').upsert(
      customCards.map((card) => ({
        id: card.id,
        user_id: userId,
        deck_id: card.deckId,
        japanese: card.japanese,
        reading: card.reading,
        romaji: card.romaji || card.reading,
        meaning: card.meaningUk || card.meaning,
        notes: card.notesUk || card.notes || '',
        example_jp: card.exampleJp || '',
        example_en: card.exampleUk || card.exampleEn || '',
      })),
      { onConflict: 'id' }
    );
    if (error) {
      console.error('Failed to seed custom cards:', error.message);
    }
  }

  // Merge flashcard study progress, character study progress, and writing progress into unified rows
  const now = new Date().toISOString();
  const combinedMap = new Map<
    string,
    {
      user_id: string;
      card_id: string;
      mastery: MasteryLevel;
      reviews_count: number;
      writing_mastery: MasteryLevel;
      writing_reviews_count: number;
      updated_at: string;
    }
  >();

  for (const card of localState.cards) {
    const wEntry = localState.writingProgress?.[card.id];
    const wm = wEntry?.writingMastery ?? card.writingMastery ?? 0;
    const wc = wEntry?.writingReviewsCount ?? card.writingReviewsCount ?? 0;
    if (card.mastery > 0 || card.reviewsCount > 0 || wm > 0 || wc > 0) {
      combinedMap.set(card.id, {
        user_id: userId,
        card_id: card.id,
        mastery: card.mastery,
        reviews_count: card.reviewsCount,
        writing_mastery: wm,
        writing_reviews_count: wc,
        updated_at: card.lastReviewed || wEntry?.updatedAt || now,
      });
    }
  }

  if (localState.characterStudyProgress) {
    for (const [cardId, entry] of Object.entries(localState.characterStudyProgress)) {
      if (entry.mastery === 0 && entry.reviewsCount === 0) continue;
      const existing = combinedMap.get(cardId);
      if (existing) {
        existing.mastery = Math.max(existing.mastery, entry.mastery) as MasteryLevel;
        existing.reviews_count = Math.max(existing.reviews_count, entry.reviewsCount);
      } else {
        const wEntry = localState.writingProgress?.[cardId];
        combinedMap.set(cardId, {
          user_id: userId,
          card_id: cardId,
          mastery: entry.mastery,
          reviews_count: entry.reviewsCount,
          writing_mastery: wEntry?.writingMastery ?? 0,
          writing_reviews_count: wEntry?.writingReviewsCount ?? 0,
          updated_at: entry.updatedAt || wEntry?.updatedAt || now,
        });
      }
    }
  }

  if (localState.writingProgress) {
    for (const [cardId, entry] of Object.entries(localState.writingProgress)) {
      if (entry.writingMastery === 0 && entry.writingReviewsCount === 0) continue;
      const existing = combinedMap.get(cardId);
      if (existing) {
        existing.writing_mastery = Math.max(existing.writing_mastery, entry.writingMastery) as MasteryLevel;
        existing.writing_reviews_count = Math.max(existing.writing_reviews_count, entry.writingReviewsCount);
      } else {
        combinedMap.set(cardId, {
          user_id: userId,
          card_id: cardId,
          mastery: 0,
          reviews_count: 0,
          writing_mastery: entry.writingMastery,
          writing_reviews_count: entry.writingReviewsCount,
          updated_at: entry.updatedAt || now,
        });
      }
    }
  }

  const rowsToSeed = Array.from(combinedMap.values());
  if (rowsToSeed.length > 0) {
    const { error } = await supabase
      .from('user_card_progress')
      .upsert(rowsToSeed, { onConflict: 'user_id,card_id' });
    if (error) {
      console.error('Failed to seed card progress:', error.message);
    }
  }
}
