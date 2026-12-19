import { AppLanguage, Deck, Flashcard, SrsRating, SrsScheduleUpdate } from '../types';

export const DEFAULT_EASE_FACTOR = 2.5;
export const MIN_EASE_FACTOR = 1.3;
export const SRS_DAILY_REVIEW_DECK_ID = '__srs_due_today__';
export const DIFFICULT_WORDS_DECK_ID = '__srs_difficult_words__';

const MINUTE_MS = 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export interface SrsCalculationResult extends SrsScheduleUpdate {
  labelUk: string;
  labelEn: string;
}

export function sanitizeIntervalDays(value: unknown, fallback = 0): number {
  if (typeof value === 'number' && Number.isFinite(value) && value >= 0) {
    return Math.round(value);
  }
  return fallback;
}

export function sanitizeEaseFactor(value: unknown, fallback = DEFAULT_EASE_FACTOR): number {
  if (typeof value === 'number' && Number.isFinite(value) && value >= MIN_EASE_FACTOR) {
    return Number(value.toFixed(2));
  }
  return fallback;
}

export function formatIntervalLabel(days: number, lang: AppLanguage): string {
  const safeDays = Math.max(1, Math.round(days));
  if (lang === 'uk') {
    return `${safeDays} дн`;
  }
  return `${safeDays}d`;
}

/**
 * Simplified SM-2 Spaced Repetition calculation:
 * - 'again' («Ще раз / Важко»): interval_days = 1, ease_factor = max(1.3, ef - 0.2), next_review_at = now + 10 min
 * - 'good' («Добре»): 0 -> 1d, 1 -> 3d, else Math.round(interval_days * ease_factor); next_review_at = now + interval_days
 * - 'easy' («Легко / Чудово»): 0 -> 4d, else Math.round(interval_days * ease_factor * 1.3), ease_factor += 0.15; next_review_at = now + interval_days
 */
export function calculateNextSrs(
  card: Pick<Flashcard, 'intervalDays' | 'easeFactor'>,
  rating: SrsRating,
  now: Date = new Date()
): SrsCalculationResult {
  const currentInterval = sanitizeIntervalDays(card.intervalDays, 0);
  const currentEase = sanitizeEaseFactor(card.easeFactor, DEFAULT_EASE_FACTOR);

  if (rating === 'again') {
    const intervalDays = 1;
    const easeFactor = Math.max(MIN_EASE_FACTOR, Number((currentEase - 0.2).toFixed(2)));
    const nextReviewAt = new Date(now.getTime() + 10 * MINUTE_MS).toISOString();
    return {
      intervalDays,
      easeFactor,
      nextReviewAt,
      labelUk: '10 хв',
      labelEn: '10 min',
    };
  }

  if (rating === 'good') {
    let intervalDays: number;
    if (currentInterval === 0) {
      intervalDays = 1;
    } else if (currentInterval === 1) {
      intervalDays = 3;
    } else {
      intervalDays = Math.max(1, Math.round(currentInterval * currentEase));
    }
    const easeFactor = Number(currentEase.toFixed(2));
    const nextReviewAt = new Date(now.getTime() + intervalDays * DAY_MS).toISOString();
    return {
      intervalDays,
      easeFactor,
      nextReviewAt,
      labelUk: formatIntervalLabel(intervalDays, 'uk'),
      labelEn: formatIntervalLabel(intervalDays, 'en'),
    };
  }

  // 'easy'
  const intervalDays =
    currentInterval === 0
      ? 4
      : Math.max(2, Math.round(currentInterval * currentEase * 1.3));
  const easeFactor = Number((currentEase + 0.15).toFixed(2));
  const nextReviewAt = new Date(now.getTime() + intervalDays * DAY_MS).toISOString();
  return {
    intervalDays,
    easeFactor,
    nextReviewAt,
    labelUk: formatIntervalLabel(intervalDays, 'uk'),
    labelEn: formatIntervalLabel(intervalDays, 'en'),
  };
}

/**
 * A card is due for SRS review ONLY if the user has already studied it (`reviewsCount > 0`)
 * AND its scheduled `nextReviewAt` timestamp is at or before `now`.
 * New (unstudied) cards are excluded from the daily SRS review queue.
 */
export function isCardDueForReview(card: Flashcard, nowMs: number = Date.now()): boolean {
  if ((card.reviewsCount ?? 0) <= 0) {
    return false;
  }
  if (!card.nextReviewAt) {
    return true;
  }
  const scheduledMs = Date.parse(card.nextReviewAt);
  if (Number.isNaN(scheduledMs)) {
    return true;
  }
  return scheduledMs <= nowMs;
}

/**
 * Returns the ordered SRS review queue of previously studied cards due now,
 * sorted with the earliest `nextReviewAt` (most overdue) first.
 */
export function getDueCards(cards: Flashcard[], nowMs: number = Date.now()): Flashcard[] {
  return cards
    .filter((card) => isCardDueForReview(card, nowMs))
    .sort((a, b) => {
      const aMs = a.nextReviewAt ? Date.parse(a.nextReviewAt) : 0;
      const bMs = b.nextReviewAt ? Date.parse(b.nextReviewAt) : 0;
      return (Number.isNaN(aMs) ? 0 : aMs) - (Number.isNaN(bMs) ? 0 : bMs);
    });
}

export function createSrsDailyDeck(): Deck {
  return {
    id: SRS_DAILY_REVIEW_DECK_ID,
    title: "Today's SRS Review",
    titleUk: 'Повторення на сьогодні',
    titleJp: '今日の復習',
    description: 'Cards scheduled for spaced repetition review today.',
    descriptionUk: 'Картки з черги інтервального повторення на сьогодні.',
    level: 'N5',
    iconName: 'Sparkles',
    colorScheme: 'rose',
  };
}

/**
 * A card belongs to the "Difficult Words" virtual deck ONLY if:
 * 1. The user has already studied it (`reviewsCount > 0`) — never-studied cards are excluded.
 * 2. Its `easeFactor < 2.3`, OR it sits at the lowest mastery after pressing "Again"
 *    (`mastery <= 0`, or `mastery <= 1` with `easeFactor <= 2.3` or `reviewsCount >= 2`).
 */
export function isCardDifficult(card: Flashcard): boolean {
  const reviewsCount = card.reviewsCount ?? 0;
  if (reviewsCount <= 0) {
    return false;
  }

  const ease = sanitizeEaseFactor(card.easeFactor, DEFAULT_EASE_FACTOR);
  if (ease < 2.3) {
    return true;
  }
  if (card.mastery <= 0) {
    return true;
  }
  if (card.mastery <= 1 && (ease <= 2.3 || reviewsCount >= 2)) {
    return true;
  }
  return false;
}

/**
 * Returns studied difficult cards ordered hardest first
 * (lowest ease_factor, then lowest mastery, then highest reviews_count).
 */
export function getDifficultCards(cards: Flashcard[]): Flashcard[] {
  return cards
    .filter((card) => isCardDifficult(card))
    .sort((a, b) => {
      const aEase = sanitizeEaseFactor(a.easeFactor, DEFAULT_EASE_FACTOR);
      const bEase = sanitizeEaseFactor(b.easeFactor, DEFAULT_EASE_FACTOR);
      if (aEase !== bEase) return aEase - bEase;
      if (a.mastery !== b.mastery) return a.mastery - b.mastery;
      return (b.reviewsCount ?? 0) - (a.reviewsCount ?? 0);
    });
}

/**
 * Returns the ordered IDs of all studied difficult cards for mistake review.
 */
export function getDifficultCardIds(cards: Flashcard[]): string[] {
  return getDifficultCards(cards).map((card) => card.id);
}

export function createDifficultWordsDeck(): Deck {
  return {
    id: DIFFICULT_WORDS_DECK_ID,
    title: 'Difficult Words',
    titleUk: 'Складні слова',
    titleJp: '苦手な単語',
    description: 'Studied cards with low ease factor or recent misses for focused review.',
    descriptionUk: 'Вивчені слова з низькою легкістю або після натискання «Знову» для роботи над помилками.',
    level: 'N5',
    iconName: 'RotateCcw',
    colorScheme: 'amber',
  };
}

export function formatUkCardsCount(count: number): string {
  const mod100 = count % 100;
  const mod10 = count % 10;
  if (mod100 >= 11 && mod100 <= 14) return `${count} карток`;
  if (mod10 === 1) return `${count} картка`;
  if (mod10 >= 2 && mod10 <= 4) return `${count} картки`;
  return `${count} карток`;
}
