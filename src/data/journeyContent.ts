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
  | 'feature-centerpiece'
  | 'wide-horizon';

export interface PhotoStoryEntry {
  id: string;
  plate: string;
  layout: PhotoLayoutVariant;
  aspectRatio: '3 / 4' | '9 / 16' | '4 / 3' | '4 / 5' | '16 / 10';
  src?: string;
  alt: string;
  placeholderNote?: string;
  dateLabel?: string;
  caption?: string;
  heading: string;
  paragraphs: string[];
}

export interface NoticedQuality {
  id: string;
  indexLabel: string;
  title: string;
  treatment: 'ruled' | 'indented' | 'poetic';
  paragraphs: string[];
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
 * Chapter II — Between the Lines (Approved Final Poem)
 */
export const POEM_CONTENT: {
  chapterLabel: string;
  title: string;
  prelude?: string;
  stanzas: PoemStanza[];
  satisfiedConstellationNote: string;
  closingNote: string;
} = {
  chapterLabel: 'Chapter II',
  title: 'Between the Lines',
  stanzas: [
    {
      id: 'stanza-01',
      lines: [
        'Some people enter our lives quietly,',
        'and before we even realise it,',
        'they become a reason',
        'for some of our ordinary days to feel extraordinary.',
      ],
    },
    {
      id: 'stanza-02',
      lines: [
        "You probably don't know this,",
        'but somewhere between our conversations,',
        'the random laughter,',
        'and all those little moments,',
        'you made a difference I never quite knew how to explain.',
      ],
    },
    {
      id: 'stanza-03',
      lines: [
        'There were days when the world felt a little too heavy,',
        "when smiling didn't come as easily as it should.",
        'And then, somehow, you happened.',
      ],
    },
    {
      id: 'stanza-04',
      lines: [
        'Not with promises,',
        'not with magic,',
        'but simply by being you.',
      ],
    },
    {
      id: 'stanza-05',
      lines: [
        'And the sadness that once occupied so much space',
        'slowly began to feel a little less lonely.',
      ],
    },
    {
      id: 'stanza-06',
      lines: [
        'I wonder if you know',
        'how beautiful it is to see you smile.',
        'How lovely it is when you laugh without holding back,',
        'when you forget, even for a moment,',
        'everything that once made you unhappy.',
      ],
    },
    {
      id: 'stanza-07',
      lines: [
        'And speaking of happiness,',
        'I hope you know that you were never meant',
        'to spend your life questioning your worth.',
      ],
    },
    {
      id: 'stanza-08',
      lines: [
        'Seven years may have held a thousand memories,',
        'but they do not get to decide',
        'what the rest of your story looks like.',
      ],
    },
    {
      id: 'stanza-09',
      lines: [
        'What happened to you was never a reflection',
        'of how deserving you are of love.',
      ],
    },
    {
      id: 'stanza-10',
      lines: [
        'You deserved honesty,',
        'even when you were giving everything.',
      ],
    },
    {
      id: 'stanza-11',
      lines: [
        'You deserved loyalty,',
        'even when someone failed to understand its meaning.',
      ],
    },
    {
      id: 'stanza-12',
      lines: [
        'You deserved to be chosen,',
        'without having to beg someone to stay.',
      ],
    },
    {
      id: 'stanza-13',
      lines: [
        'So, dear you,',
        'let 2027 be the beginning of something gentler.',
        'Leave behind the guilt that was never yours to carry.',
        "Don't be afraid to smile again,",
        'to dream again,',
        'to trust happiness when it finds its way back to you.',
      ],
    },
    {
      id: 'stanza-14',
      lines: [
        'You deserve to be treated like a princess,',
        'not just on special occasions,',
        'but in the smallest, most ordinary moments.',
      ],
    },
    {
      id: 'stanza-15',
      lines: [
        'You deserve thoughtful gestures,',
        'reassuring words,',
        'someone who remembers the little things,',
        'and a kind of care that never makes you feel',
        "like you're asking for too much.",
      ],
    },
    {
      id: 'stanza-16',
      lines: [
        'And if life ever gives me the opportunity,',
        "I'd love to be someone who adds those little things",
        'to your world.',
      ],
    },
    {
      id: 'stanza-17',
      lines: [
        'To celebrate your smallest victories,',
        'to make ordinary days a little more beautiful,',
        'to remind you how special you are',
        'even on the days you forget.',
      ],
    },
    {
      id: 'stanza-18',
      lines: [
        "I cannot rewrite the chapters you've already lived,",
        'but I hope the chapters ahead',
        'give you so many reasons to smile',
        'that the past slowly loses its hold on you.',
      ],
    },
    {
      id: 'stanza-19',
      lines: [
        'I hope you never have to dim your happiness',
        'to keep someone else around.',
        'I hope you receive all the little things',
        'you once wished for but never got.',
        'And if I can contribute even a little',
        'to making those wishes come true,',
        'that would mean more to me than you know.',
      ],
    },
    {
      id: 'stanza-20',
      lines: [
        'Perhaps there are some feelings',
        'that are too precious to fit into ordinary words.',
        'Some affections that grow quietly,',
        'in the spaces between conversations,',
        'in the concern behind a simple question,',
        'and in the happiness of seeing someone happy.',
        'Maybe this is one of those things.',
      ],
    },
    {
      id: 'stanza-21',
      lines: [
        "But if there's one promise",
        'I want these words to carry into 2027,',
        "it's this:",
      ],
    },
    {
      id: 'stanza-22',
      lines: [
        'May you never forget how deserving you are',
        'of a beautiful life,',
        'a peaceful heart,',
        "and a happiness that doesn't come with conditions.",
      ],
    },
    {
      id: 'stanza-23',
      lines: [
        'And whenever you look back at this year,',
        'I hope you find a thousand reasons',
        'to be grateful that you kept moving forward.',
      ],
    },
    {
      id: 'stanza-24',
      lines: [
        'Because the world is a little more beautiful',
        'with you smiling in it.',
      ],
    },
    {
      id: 'stanza-25',
      lines: [
        "And I'm really glad",
        'I get to know that version of you.',
      ],
    },
  ],
  satisfiedConstellationNote: 'Even quiet lines have their own orbit.',
  closingNote: 'Tap anywhere in the sky to send up a quiet spark.',
};

/**
 * Chapter III — Little Things (Approved Photographs & Personal Storytelling)
 */
export const LITTLE_THINGS_HEADER = {
  chapterLabel: 'Chapter III',
  title: 'Little Things',
  subtitle: 'Four moments already kept, and space waiting for more.',
};

export const PHOTO_STORIES: PhotoStoryEntry[] = [
  {
    id: 'plate-01',
    plate: '01',
    layout: 'editorial-portrait',
    aspectRatio: '3 / 4',
    src: '/photos/last-day-at-school.jpg',
    alt: 'Our last day at school together on the school grounds',
    heading: 'The Days That Started It All',
    paragraphs: [
      'Before all the years, all the changes, and all the stories that followed, there was this place.',
      'A place that holds so many memories of growing up.',
      'Some chapters may end, but the memories we make there stay with us.',
    ],
  },
  {
    id: 'plate-02',
    plate: '02',
    layout: 'split-right',
    aspectRatio: '3 / 4',
    src: '/photos/birthday-2023.jpg',
    alt: 'Her birthday celebration in 2023',
    dateLabel: '2023',
    heading: 'A Day Worth Remembering',
    paragraphs: [
      'One more little memory from an earlier chapter.',
      'A birthday, a celebration, and a moment that deserves its own place in this little collection.',
    ],
  },
  {
    id: 'plate-03',
    plate: '03',
    layout: 'feature-centerpiece',
    aspectRatio: '9 / 16',
    src: '/photos/christmas-reunion-2026-12-25.jpg',
    alt: 'Christmas reunion back at our school on 25 December 2026 under warm evening lights',
    dateLabel: '25 December 2026',
    heading: 'Three Years Later',
    paragraphs: [
      'Funny how life brings people back to familiar places.',
      'We returned to the very school where so many of our memories began.',
      'Three years had passed since we last met.',
      'And there we were, making another memory in a place that already held so many.',
      'Some moments are worth waiting for.',
    ],
  },
  {
    id: 'plate-04',
    plate: '04',
    layout: 'split-left',
    aspectRatio: '9 / 16',
    src: '/photos/happy-outing.jpg',
    alt: 'A relaxed happy day out together',
    heading: 'Just Another Happy Day',
    paragraphs: [
      'Not every beautiful memory needs a special occasion.',
      "Sometimes it's just a place, a little adventure, a lot of laughter, and someone who makes the day better.",
      'And somehow, those become the memories we want to keep.',
    ],
  },
];

export const UNFINISHED_ALBUM_CONTENT = {
  eyebrow: 'A Little Wish for 2027',
  heading: 'An Unfinished Album',
  leadParagraphs: [
    'Four photographs.',
    'Four little pieces of time that I wanted to keep somewhere special.',
  ],
  emphasisPrefix: 'But honestly, ',
  emphasisHighlight:
    "I hope this page doesn't stay limited to just these four.",
  bodyParagraphs: [
    "I hope that by this time next year, there will be so many more photographs together that we'll struggle to find space for all of them.",
    'More random outings, more celebrations, more silly moments, more unplanned adventures, and more days worth remembering.',
    'I want this little page to keep growing.',
    "And when we look back at it someday, I hope we'll find an entire year filled with reasons to smile.",
    "So here's to 2027.",
    "Let's make this album a little difficult to fit everything into.",
  ],
  futureFrames: [
    { id: 'slot-05', label: '05', caption: 'Still unwritten · 2027' },
    { id: 'slot-06', label: '06', caption: 'Another ordinary day' },
    { id: 'slot-07', label: '07', caption: 'Room to keep growing' },
  ],
};

export const NOTICED_QUALITIES_CONTENT = {
  eyebrow: 'Between Words & Moments',
  title: 'The Little Things I Notice',
  qualities: [
    {
      id: 'loyalty',
      indexLabel: '01',
      title: 'Her Loyalty',
      treatment: 'ruled',
      paragraphs: [
        'There is something genuinely beautiful about the way you stay true to the people who matter to you. Your loyalty is one of those qualities that deserves to be appreciated more often than it probably is.',
      ],
    },
    {
      id: 'care',
      indexLabel: '02',
      title: 'Her Care',
      treatment: 'indented',
      paragraphs: [
        "You have this way of making people feel that they matter. Sometimes it's in the smallest gestures, the simplest questions, or the little ways you show concern. I notice those things. And I hope you never lose that beautiful part of yourself.",
      ],
    },
    {
      id: 'cuteness',
      indexLabel: '03',
      title: 'Your Cuteness',
      treatment: 'poetic',
      paragraphs: [
        "And then there's your cuteness.",
        "The little expressions, the way you sometimes behave, the moments when you don't even realise how adorable you are.",
        "I don't think you understand just how effortlessly you can make someone smile.",
      ],
    },
  ] satisfies NoticedQuality[],
  closingLines: [
    "Perhaps it's the little things that make a person unforgettable.",
    'And you have quite a few of them.',
  ],
};

export const CHAPTER_THREE_CLOSING = {
  lines: [
    'Some memories become photographs.',
    'Some become stories.',
    'And some simply become a part of us.',
  ],
};

/**
 * Chapter IV — A New Chapter (Approved Final Personal Letter & Closing)
 */
export const FINAL_CHAPTER_CONTENT = {
  chapterLabel: 'Chapter IV',
  title: 'A New Chapter',
  subtitle: 'A letter for you, as 2027 begins.',
  salutation: 'Hey you,',
  paragraphs: [
    'So, here we are. Another year is about to begin.',
    'And before 2027 gets busy with its plans, surprises, unexpected turns and everything else life has waiting for you, I wanted to leave a few words.',
    'First, I hope this year is kinder to you.',
    "I hope you wake up more often with a smile than with worries. I hope you discover things that make your eyes light up. I hope you achieve everything you've been quietly working towards, and even a few things you haven't dared to dream about yet.",
    "And whenever things don't go according to plan, I hope you remember that one difficult day doesn't make a difficult life. You are allowed to start again, take your time, make mistakes, change your mind and find happiness in your own way.",
    'Please don\'t ever settle for less than the respect, honesty and affection you deserve. Never feel that you have to become someone else just to be loved or appreciated.',
    "I want you to experience the kind of happiness where you don't have to question it. The kind where you can laugh freely, speak your mind, be your silly little self and never feel that you're asking for too much.",
    'And I hope you get spoiled a little this year.',
    'Not just with presents or grand gestures, but with thoughtful little things. With someone remembering what makes you smile. With unexpected reasons to feel special. With celebrations for even the smallest victories.',
    'You deserve to be treated like a princess, even on the most ordinary Tuesday.',
    'I cannot promise that every day will be perfect. Nobody can. But I can tell you that I would love to keep adding little moments of happiness to your days, to celebrate your achievements, listen to your random stories, laugh at your silly jokes and remind you that the little things about you are worth appreciating.',
    "I hope we get more days like the ones we've photographed here.",
    'More random plans. More unexpected outings. More conversations that go on longer than expected. More laughter that makes absolutely no sense to anyone else.',
    "And seriously, I hope our little photo collection becomes ridiculously large this year. I want next year's page to be so full that we'll have to figure out where to put all the pictures.",
    'But beyond all those photographs, I hope we collect moments that neither of us ever wants to forget.',
    "Thank you for being a part of my 2026. You probably don't realise how much happiness your presence has brought into some otherwise ordinary days of mine.",
    'I don\'t know exactly what 2027 has planned for either of us. But I genuinely hope it brings you closer to everything your heart has been wishing for.',
    'Keep that beautiful smile. Keep being caring. Keep being loyal. Keep being wonderfully, ridiculously you.',
    'And whenever you forget how special you are, I hope life finds little ways to remind you.',
    'Happy New Year, Hey you.',
    'May 2027 be a beautiful chapter in your story.',
  ],
  warmSignOff: 'With lots of warmth,',
  signature: 'Pagla Aritya',
  finaleLead: 'One last thing...',
  finalePrompt: 'Touch anywhere.',
  closingHeadline: "Here's to all the beautiful things yet to come.",
  completionNote: 'All four chapters of this little universe, explored.',
  replayLabel: 'Replay celebration',
};
