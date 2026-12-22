import { Deck, Topic } from '../types';
import { INITIAL_DECKS } from './initialData';

export const OFFICIAL_DECK_IDS = new Set<string>(INITIAL_DECKS.map((d) => d.id));

export const TOPICS: Topic[] = [
  {
    id: 'topic-first-steps',
    titleUk: 'Перші кроки',
    titleEn: 'First Steps',
    descriptionUk: 'Базові фрази виживання, головні голосні хіраґани та рахунок від 1 до 10 з нуля.',
    descriptionEn: 'Essential survival phrases, core hiragana vowels, and numbers 1 to 10 from zero.',
    difficultyRangeUk: 'Рівень 0',
    difficultyRangeEn: 'Level 0',
    primaryDifficulty: 'level_0',
    difficulties: ['level_0'],
    deckIds: ['deck-zero-survival', 'deck-zero-vowels', 'deck-zero-numbers'],
  },
  {
    id: 'topic-daily-conversation',
    titleUk: 'Щоденне спілкування',
    titleEn: 'Everyday Conversation',
    descriptionUk: 'Ввічливі привітання, японський етикет айсацу та базові слова на щодень.',
    descriptionEn: 'Polite greetings, Japanese etiquette (aisatsu), and high-frequency daily words.',
    difficultyRangeUk: 'N5',
    difficultyRangeEn: 'N5',
    primaryDifficulty: 'n5',
    difficulties: ['n5'],
    deckIds: ['deck-expressions', 'deck-n5-core'],
  },
  {
    id: 'topic-reading-kanji',
    titleUk: 'Основи читання та кандзі',
    titleEn: 'Reading & Kanji Foundations',
    descriptionUk: 'Ключові ієрогліфи природи, чисел і напрямків з он- та кун-читаннями.',
    descriptionEn: 'Core nature, number, and direction kanji with dual on’yomi and kun’yomi readings.',
    difficultyRangeUk: 'N5',
    difficultyRangeEn: 'N5',
    primaryDifficulty: 'n5',
    difficulties: ['n5'],
    deckIds: ['deck-n5-kanji'],
  },
  {
    id: 'topic-grammar-context',
    titleUk: 'Граматика в контексті та подорожі',
    titleEn: 'Grammar in Context & Travel',
    descriptionUk: 'Головні дієслова повсякденних дій та практична лексика для поїздок Японією.',
    descriptionEn: 'Essential everyday verbs in context plus practical vocabulary for traveling in Japan.',
    difficultyRangeUk: 'N5–N4',
    difficultyRangeEn: 'N5–N4',
    primaryDifficulty: 'n4',
    difficulties: ['n5', 'n4'],
    deckIds: ['deck-verbs', 'deck-n4-travel'],
  },
];

/**
 * Resolves only official/built-in decks belonging to a curated topic in recommended study order.
 * User-created custom decks are intentionally excluded from curated Topics.
 */
export function getDecksForTopic(topic: Topic, allDecks: Deck[]): Deck[] {
  const officialDecks = allDecks.filter((d) => OFFICIAL_DECK_IDS.has(d.id));
  const byId = new Map(officialDecks.map((d) => [d.id, d]));
  const ordered: Deck[] = [];
  const seen = new Set<string>();

  for (const id of topic.deckIds) {
    const match = byId.get(id);
    if (match && !seen.has(match.id)) {
      ordered.push(match);
      seen.add(match.id);
    }
  }

  for (const deck of officialDecks) {
    if (deck.topicId === topic.id && !seen.has(deck.id)) {
      ordered.push(deck);
      seen.add(deck.id);
    }
  }

  return ordered;
}
