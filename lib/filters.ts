import type { TranslationKey } from './i18n/types';
import type { ChipCategoryKey } from './types';

export interface ChipGroup {
  key: ChipCategoryKey;
  label: string;
  labelKey: TranslationKey;
  options: string[];
}

export const CHIP_GROUPS: ChipGroup[] = [
  {
    key: 'genre',
    label: 'Genre',
    labelKey: 'filterGroup.genre',
    options: ['Action', 'Sci-Fi', 'Horror', 'Thriller', 'Comedy', 'Crime'],
  },
  {
    key: 'elements',
    label: 'Sub-genre & Elements',
    labelKey: 'filterGroup.elements',
    options: ['Zombies', 'Shooter', 'Time Travel', 'Plot Twist', 'Heist', 'Survival'],
  },
  {
    key: 'mood',
    label: 'Mood',
    labelKey: 'filterGroup.mood',
    options: ['Dark', 'Fast-Paced', 'Mind-Bending', 'Feel-Good'],
  },
  {
    key: 'era',
    label: 'Release Year / Era',
    labelKey: 'filterGroup.era',
    options: ['2026', '2020s', '2010s', 'Classic'],
  },
];

export const CHIP_TRANSLATION_KEYS: Record<string, TranslationKey> = {
  Action: 'chip.Action',
  'Sci-Fi': 'chip.Sci-Fi',
  Horror: 'chip.Horror',
  Thriller: 'chip.Thriller',
  Comedy: 'chip.Comedy',
  Crime: 'chip.Crime',
  Zombies: 'chip.Zombies',
  Shooter: 'chip.Shooter',
  'Time Travel': 'chip.Time Travel',
  'Plot Twist': 'chip.Plot Twist',
  Heist: 'chip.Heist',
  Survival: 'chip.Survival',
  Dark: 'chip.Dark',
  'Fast-Paced': 'chip.Fast-Paced',
  'Mind-Bending': 'chip.Mind-Bending',
  'Feel-Good': 'chip.Feel-Good',
  '2026': 'chip.2026',
  '2020s': 'chip.2020s',
  '2010s': 'chip.2010s',
  Classic: 'chip.Classic',
};

export const EXAMPLE_PROMPT_KEYS: TranslationKey[] = [
  'examplePrompt.0',
  'examplePrompt.1',
  'examplePrompt.2',
  'examplePrompt.3',
  'examplePrompt.4',
];

export const EXAMPLE_PROMPTS: string[] = [
  'action shooter movie with zombies from 2026',
  'mind-bending sci-fi time travel thriller from the 2010s',
  'fast-paced crime heist series with a sharp plot twist',
  'dark survival horror movie with relentless tension',
  'feel-good smart comedy from the 2020s for a late night',
];