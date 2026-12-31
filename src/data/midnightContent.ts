/**
 * Content and geometry configuration for The Midnight Chapter.
 * Isolated from Chapters I-IV so approved content remains untouched.
 */

export interface PuzzleStarNode {
  id: string;
  orderIndex: number; // 0..4 required sequence
  x: number; // SVG viewBox 0..320
  y: number; // SVG viewBox 0..240
  radius: number;
  label: string;
}

export interface HiddenMessageStar {
  id: string;
  indexTag: string;
  title: string;
  message: string;
  revealVariant: 'unfurl' | 'drift' | 'gleam' | 'horizon' | 'bloom';
  xPct: number; // positioned cleanly inside the constellation box
  yPct: number;
}

export const SECRET_STAR_INVITATION = {
  lead: 'Psst... Hey you! 🌟',
  lines: [
    'Yes, you. The one looking at this screen.',
    "There's a tiny little secret waiting here. And I promise, it's worth one little click.",
  ],
  cta: "Go on... tap the star. Don't leave it lonely! ♡",
};

export const SECRET_DISCOVERY_CONTENT = {
  eyebrow: 'Beyond the Four Chapters',
  line1: 'Oh... you found it.',
  line2: "I was wondering when you'd notice.",
  ctaLabel: 'ENTER THE UNKNOWN',
  returnLabel: 'Stay under the main sky',
};

export const MIDNIGHT_ENTRANCE_CONTENT = {
  statement: 'SOME THINGS ARE BETTER DISCOVERED THAN EXPLAINED.',
  subtext: "Welcome to the part I didn't tell you about.",
  continueLabel: 'Step deeper',
};

export const BLACK_ROSE_CONTENT = {
  eyebrow: 'The Midnight Chapter',
  title: 'A Quiet Bloom',
  lead: "Some things don't need to be loud to be beautiful. Some people don't even realise how much light they bring into the lives around them.",
  followUp: 'And you happen to be one of those people.',
};

export const CONSTELLATION_PUZZLE_CONTENT = {
  eyebrow: 'Part II · Silent Alignment',
  title: 'Five Stars in Sequence',
  instruction:
    'Follow the quietest shimmer across the dark chart to awaken this constellation.',
  wrongHint: 'Not that star yet — follow the quietest shimmer.',
  resetLabel: 'Reset alignment',
  completionMessage:
    'Perhaps the best things in life are not always planned. Sometimes, they simply find their way to us.',
  // Custom non-zodiac asymmetric veil arc across a 320x240 chart
  stars: [
    { id: 'cs-0', orderIndex: 0, x: 56, y: 174, radius: 5.5, label: 'Lower west star' },
    { id: 'cs-1', orderIndex: 1, x: 108, y: 92, radius: 5, label: 'Upper west star' },
    { id: 'cs-2', orderIndex: 2, x: 172, y: 132, radius: 6, label: 'Heart star' },
    { id: 'cs-3', orderIndex: 3, x: 234, y: 66, radius: 5.2, label: 'High east star' },
    { id: 'cs-4', orderIndex: 4, x: 274, y: 158, radius: 5.6, label: 'Eastern horizon star' },
  ] satisfies PuzzleStarNode[],
  // Dim background guide stars for depth without spoiling solution
  ambientDots: [
    { x: 34, y: 58, r: 1.1 },
    { x: 84, y: 42, r: 0.9 },
    { x: 146, y: 52, r: 1.2 },
    { x: 204, y: 186, r: 1.1 },
    { x: 288, y: 88, r: 1.0 },
    { x: 136, y: 202, r: 0.9 },
  ],
};

export const HIDDEN_MESSAGES_CONTENT = {
  eyebrow: 'Part III · Five Scattered Truths',
  title: 'Touch Each Star',
  subtitle: 'Five quiet thoughts waiting across the midnight field.',
  allLitNote: 'All five stars awakened — the constellation is whole.',
  stars: [
    {
      id: 'hm-1',
      indexTag: 'STAR 01',
      title: 'A RARE KIND OF LOYALTY',
      message:
        'Never change the beautiful way you stand by the people who matter to you. That quality is rarer than you probably realise.',
      revealVariant: 'unfurl',
      xPct: 20,
      yPct: 24,
    },
    {
      id: 'hm-2',
      indexTag: 'STAR 02',
      title: 'THE LITTLE THINGS',
      message:
        'The way you care, the little things you notice, the concern you show without making a big deal of it. Those things matter.',
      revealVariant: 'drift',
      xPct: 76,
      yPct: 20,
    },
    {
      id: 'hm-3',
      indexTag: 'STAR 03',
      title: 'YOUR LITTLE WORLD',
      message:
        'Your expressions, your silly moments, your wonderfully adorable behaviour. Please never become less of yourself.',
      revealVariant: 'gleam',
      xPct: 48,
      yPct: 49,
    },
    {
      id: 'hm-4',
      indexTag: 'STAR 04',
      title: 'THAT SMILE',
      message:
        'I hope 2027 gives you countless reasons to smile. And I hope none of those smiles are ever forced.',
      revealVariant: 'horizon',
      xPct: 24,
      yPct: 77,
    },
    {
      id: 'hm-5',
      indexTag: 'STAR 05',
      title: 'AN UNEXPECTED GIFT',
      message:
        'Some people make ordinary days feel a little less ordinary. You have that effect.',
      revealVariant: 'bloom',
      xPct: 78,
      yPct: 74,
    },
  ] satisfies HiddenMessageStar[],
};

export const MIDNIGHT_SKY_CONTENT = {
  eyebrow: 'Part IV · Beneath the Obsidian Sky',
  title: 'The Quiet Infinite',
  caption:
    'Touch anywhere in the sky to send champagne gold and silver stardust drifting through the dark.',
};

export const MIDNIGHT_LETTER_CONTENT = {
  eyebrow: 'Part V · Kept for Midnight',
  title: 'In Plain Sight',
  salutation: 'Hey you,',
  paragraphs: [
    "If you've made it this far, I guess you really do know how to find the little things hidden in plain sight.",
    'I wanted to leave you with something a little different this time.',
    'I hope the coming year surprises you in the most beautiful ways. I hope you find happiness in unexpected places, meet reasons to laugh on difficult days, and experience the kind of kindness that never makes you question whether you deserve it.',
    'Never underestimate how lovely it is to simply be yourself.',
    'And if life ever gets a little too ordinary, I hope you remember that somewhere out there, someone genuinely wishes to see you happy.',
    'Keep shining in your own little way.',
    "Somewhere between all these stars, there's a little wish that will always be yours.",
    'Happy New Year, Hey you.',
  ],
  signature: '— Pagla Aritya',
};

export const MIDNIGHT_FINALE_CONTENT = {
  triggerLabel: 'ONE LAST WISH',
  triggerHint: 'Touch when you are ready.',
  headline: 'MAY YOUR WORLD ALWAYS HAVE LIGHT.',
  quote: '"Even on the darkest nights."',
  wishLine: 'Happy 2027, Hey you.',
  closingWarmth: 'With warmth, always.',
  signature: 'Pagla Aritya',
  replayChapterLabel: 'Replay Midnight Chapter',
  returnUniverseLabel: 'Return to main universe',
};
