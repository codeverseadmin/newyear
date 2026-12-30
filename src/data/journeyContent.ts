/**
 * Central content configuration for A Little Universe (V2).
 *
 * Replace the temporary layout-preview copy and add real photo paths
 * under `public/photos/` here without modifying any UI components.
 */

export type ChapterId = 1 | 2 | 3 | 4;

export interface ChapterMeta {
  id: ChapterId;
  roman: string;
  title: string;
  theme: 'dark' | 'twilight' | 'light';
}

export interface PoemStanza {
  id: string;
  lines: string[];
}

export type PhotoLayoutVariant =
  | 'editorial-portrait'
  | 'split-left'
  | 'split-right'
  | 'wide-horizon';

export interface PhotoStoryEntry {
  id: string;
  plate: string;
  layout: PhotoLayoutVariant;
  aspectRatio: '3 / 4' | '4 / 3' | '4 / 5' | '16 / 10';
  /** Place final images in `public/photos/` and set e.g. `/photos/photo-01.jpg`. */
  src?: string;
  alt: string;
  placeholderNote: string;
  caption?: string;
  heading: string;
  description: string;
}

export const CHAPTERS: ChapterMeta[] = [
  { id: 1, roman: 'I', title: 'The Beginning', theme: 'dark' },
  { id: 2, roman: 'II', title: 'Between the Lines', theme: 'twilight' },
  { id: 3, roman: 'III', title: 'Little Things', theme: 'light' },
  { id: 4, roman: 'IV', title: 'A New Chapter', theme: 'dark' },
];

export const OPENING_CONTENT = {
  greeting: 'Hey you.',
  subtitle: 'I saved a little moment for you.',
  ctaLabel: 'Enter your little universe',
  countdownEyebrow: '1 January 2027 · 12:00 AM IST',
  countdownHeading: 'Something beautiful is just around the corner.',
  midnightYear: '2027',
  midnightLine: 'And just like that, another chapter begins...',
  midnightContinueLabel: 'Continue to Chapter II',
  secretStarWhisper: 'Some wishes are a little more personal. ✨',
};

/**
 * TEMPORARY LAYOUT-PREVIEW CONTENT — Chapter II (Between the Lines)
 * Replace `stanzas` and `note` when the final poem is ready.
 */
export const POEM_CONTENT = {
  chapterLabel: 'Chapter II',
  title: 'Between the Lines',
  isPreviewPlaceholder: true,
  prelude: 'Space reserved for the verses to come.',
  stanzas: [
    {
      id: 'stanza-1',
      lines: [
        'First stanza line, calm and measured,',
        'holding a quiet breath on screen,',
        'night air resting behind serif type,',
        'unhurried, clear, and gentle.',
      ],
    },
    {
      id: 'stanza-2',
      lines: [
        'Second stanza balances light and pause,',
        'giving each line room to settle,',
        'so when the real words arrive here,',
        'the page is already waiting.',
      ],
    },
    {
      id: 'stanza-3',
      lines: [
        'Final stanza closes in stillness,',
        'before turning softly to memory.',
      ],
    },
  ] satisfies PoemStanza[],
  closingNote: 'Tap anywhere in the sky to send up a quiet spark.',
};

/**
 * TEMPORARY LAYOUT-PREVIEW CONTENT — Chapter III (Little Things)
 * Add final photographs inside `public/photos/` and update `src`,
 * `caption`, `heading`, and `description` for each plate.
 */
export const PHOTO_STORIES: PhotoStoryEntry[] = [
  {
    id: 'plate-01',
    plate: '01',
    layout: 'editorial-portrait',
    aspectRatio: '3 / 4',
    alt: 'Editorial portrait photograph placeholder',
    placeholderNote: 'Portrait composition · 3 : 4 · public/photos/',
    caption: 'Optional short caption — time, place, or quiet detail.',
    heading: 'First frame, vertical poise',
    description:
      'Layout preview for an opening photograph. Generous margins let a vertical portrait lead naturally into a short paragraph below without grid clutter.',
  },
  {
    id: 'plate-02',
    plate: '02',
    layout: 'split-left',
    aspectRatio: '4 / 3',
    alt: 'Horizontal photograph placeholder paired with text',
    placeholderNote: 'Landscape composition · 4 : 3 · public/photos/',
    caption: 'Optional caption beneath a 4:3 frame.',
    heading: 'Side-by-side storytelling',
    description:
      'Designed to pair a horizontal photograph with companion writing beside it on wider screens, while stacking smoothly into a single unhurried column on phones.',
  },
  {
    id: 'plate-03',
    plate: '03',
    layout: 'split-right',
    aspectRatio: '4 / 5',
    alt: 'Editorial 4:5 photograph placeholder',
    placeholderNote: 'Editorial portrait · 4 : 5 · public/photos/',
    heading: 'Alternating rhythm',
    description:
      'Shifting visual alignment keeps the chapter feeling like pages turned in a quiet print monograph rather than cards stacked in a feed.',
  },
  {
    id: 'plate-04',
    plate: '04',
    layout: 'wide-horizon',
    aspectRatio: '16 / 10',
    alt: 'Wide horizon photograph placeholder',
    placeholderNote: 'Wide frame · 16 : 10 · public/photos/',
    caption: 'Optional closing plate note.',
    heading: 'A wider breath before the night returns',
    description:
      'Reserved for a wider frame closing out the chapter, transitioning gently from warm ivory stationery back into the midnight sky.',
  },
];

export const LITTLE_THINGS_HEADER = {
  chapterLabel: 'Chapter III',
  title: 'Little Things',
  subtitle: 'Moments held quietly, waiting to be placed here.',
};

/**
 * TEMPORARY LAYOUT-PREVIEW CONTENT — Chapter IV (A New Chapter)
 * Replace `lead`, `headline`, `lines`, and `closingWish` with the final message.
 */
export const FINAL_CHAPTER_CONTENT = {
  chapterLabel: 'Chapter IV',
  title: 'A New Chapter',
  lead: 'One last quiet place...',
  headline: 'Space reserved for your closing New Year words.',
  bodyLines: [
    'This closing chapter returns to the midnight sky, keeping room for the final message you want to leave here when the writing is ready.',
  ],
  closingWish: 'Happy New Year, Hey you. ✨',
  signature: '— Aritya',
  touchHint: 'Touch anywhere in the universe to light up the sky.',
  replayLabel: 'Replay the journey',
};
