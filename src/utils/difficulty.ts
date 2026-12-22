import { AppLanguage, Deck, DeckDifficulty, JLPTLevel } from '../types';

export const DECK_DIFFICULTIES: readonly DeckDifficulty[] = [
  'level_0',
  'n5',
  'n4',
  'n3',
  'n2',
  'n1',
] as const;

export function jlptLevelToDifficulty(level: JLPTLevel): DeckDifficulty {
  switch (level) {
    case 'Zero':
      return 'level_0';
    case 'N5':
      return 'n5';
    case 'N4':
      return 'n4';
    case 'N3':
      return 'n3';
    case 'N2':
      return 'n2';
    case 'N1':
      return 'n1';
    default:
      return 'n5';
  }
}

export function getDeckDifficulty(deck: Pick<Deck, 'difficulty' | 'level'>): DeckDifficulty {
  if (deck.difficulty) return deck.difficulty;
  return jlptLevelToDifficulty(deck.level);
}

export function getDifficultyLabel(difficulty: DeckDifficulty, lang: AppLanguage): string {
  switch (difficulty) {
    case 'level_0':
      return lang === 'uk' ? 'Рівень 0' : 'Level 0';
    case 'n5':
      return 'N5';
    case 'n4':
      return 'N4';
    case 'n3':
      return 'N3';
    case 'n2':
      return 'N2';
    case 'n1':
      return 'N1';
  }
}

export function getDifficultyBadgeClasses(difficulty: DeckDifficulty): string {
  switch (difficulty) {
    case 'level_0':
      return 'bg-[#F5E6C4]/80 text-[#92620A] border-[#E8D4A4]';
    case 'n5':
      return 'bg-[#E8F3EC] text-[#2D7A4E] border-[#C5DFD0]';
    case 'n4':
      return 'bg-[#EDF7F5] text-[#1F695B] border-[#BEE2DA]';
    case 'n3':
      return 'bg-[#EEF2F7] text-[#3B5578] border-[#D2DCE8]';
    case 'n2':
      return 'bg-[#F5EFF6] text-[#6B4A75] border-[#DFCFE3]';
    case 'n1':
      return 'bg-[#ECEFED] text-[#2F3733] border-[#D1D8D4]';
  }
}
