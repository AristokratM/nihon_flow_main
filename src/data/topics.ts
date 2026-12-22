import { Deck, Topic } from '../types';
import { getDeckDifficulty } from '../utils/difficulty';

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

const VALID_TOPIC_IDS = new Set(TOPICS.map((t) => t.id));

/**
 * Deterministically resolves a valid topicId for every deck (built-in, legacy, or custom)
 * so that all decks are represented in Topics and total counts always stay in sync.
 */
export function resolveDeckTopicId(deck: Deck): string {
  if (deck.topicId && VALID_TOPIC_IDS.has(deck.topicId)) {
    return deck.topicId;
  }

  for (const topic of TOPICS) {
    if (topic.deckIds.includes(deck.id)) {
      return topic.id;
    }
  }

  const haystack = `${deck.id} ${deck.title} ${deck.titleUk ?? ''} ${deck.titleJp} ${deck.description} ${deck.descriptionUk ?? ''}`.toLowerCase();

  if (/(kanji|кандзі|ієрогліф|漢字|reading|читан)/.test(haystack)) {
    return 'topic-reading-kanji';
  }
  if (/(verb|дієсл|grammar|грамат|travel|подорож|transit|транспорт|動詞|旅行)/.test(haystack)) {
    return 'topic-grammar-context';
  }
  if (/(hiragana|katakana|хіраган|катакан|кана|kana|number|цифр|survival|виживан|zero|рівень 0|level 0)/.test(haystack)) {
    return 'topic-first-steps';
  }

  const difficulty = getDeckDifficulty(deck);
  if (difficulty === 'level_0') return 'topic-first-steps';
  if (difficulty === 'n4' || difficulty === 'n3' || difficulty === 'n2' || difficulty === 'n1') {
    return 'topic-grammar-context';
  }
  return 'topic-daily-conversation';
}

/**
 * Resolves all decks belonging to a topic in recommended study order:
 * first following `topic.deckIds`, then appending any remaining decks mapped to `topic.id`.
 */
export function getDecksForTopic(topic: Topic, allDecks: Deck[]): Deck[] {
  const byId = new Map(allDecks.map((d) => [d.id, d]));
  const ordered: Deck[] = [];
  const seen = new Set<string>();

  for (const id of topic.deckIds) {
    const match = byId.get(id);
    if (match && !seen.has(match.id)) {
      ordered.push(match);
      seen.add(match.id);
    }
  }

  for (const deck of allDecks) {
    if (!seen.has(deck.id) && resolveDeckTopicId(deck) === topic.id) {
      ordered.push(deck);
      seen.add(deck.id);
    }
  }

  return ordered;
}
