import { useEffect, useRef, useState } from 'react';

interface LetterProps {
  replayKey: number;
  reducedMotion: boolean;
}

const LETTER_BODY = [
  'Before this year gets busy with its plans, surprises and unexpected turns, I wanted to take a moment to wish you something more than just a happy New Year.',
  'I hope 2027 is gentle with you. I hope it brings you the kind of happiness that stays, the kind of peace that makes even ordinary days feel lighter, and the courage to go after everything your heart has been quietly hoping for.',
  "I hope you laugh until your cheeks hurt, find little reasons to be excited about tomorrow, and never forget how much good you deserve. And on the days that aren't quite so easy, I hope you find reminders that you don't have to have everything figured out to be doing just fine.",
  "Some people make a year brighter simply by being part of it. I'm grateful our paths crossed, and I hope the year ahead gives us plenty more conversations, ridiculous moments and memories to look back on.",
  "So here's to new beginnings, unexpected happiness, and all the lovely things still waiting to happen. Keep being wonderfully you.",
];

interface RevealBlockProps {
  children: React.ReactNode;
  className?: string;
  reducedMotion: boolean;
  replayKey: number;
}

function RevealBlock({
  children,
  className = '',
  reducedMotion,
  replayKey,
}: RevealBlockProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState<boolean>(() => reducedMotion);

  useEffect(() => {
    if (reducedMotion) {
      setVisible(true);
      return;
    }

    setVisible(false);

    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -4% 0px',
      },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [reducedMotion, replayKey]);

  return (
    <div
      ref={ref}
      className={`letter-reveal${visible ? ' is-visible' : ''} ${className}`}
    >
      {children}
    </div>
  );
}

export function Letter({ replayKey, reducedMotion }: LetterProps) {
  return (
    <div id="letter-section" className="letter-wrapper">
      <div className="letter-fade-in" aria-hidden="true" />

      <article id="letter-paper" className="letter-paper" aria-label="A personal New Year letter">
        <div className="letter-sheet">
          <div className="letter-ornament" aria-hidden="true">
            <span className="letter-rule" />
            <span className="letter-star-mark">✦</span>
            <span className="letter-rule" />
          </div>

          <RevealBlock reducedMotion={reducedMotion} replayKey={replayKey}>
            <p className="letter-salutation">Hey you,</p>
          </RevealBlock>

          {LETTER_BODY.map((paragraph, index) => (
            <RevealBlock
              key={index}
              reducedMotion={reducedMotion}
              replayKey={replayKey}
            >
              <p className="letter-paragraph">{paragraph}</p>
            </RevealBlock>
          ))}

          <RevealBlock reducedMotion={reducedMotion} replayKey={replayKey}>
            <p className="letter-closing">Happy New Year, Hey you. ✨</p>
          </RevealBlock>

          <RevealBlock reducedMotion={reducedMotion} replayKey={replayKey}>
            <p className="letter-signature">— Aritya</p>
          </RevealBlock>
        </div>
      </article>

      <div className="letter-fade-out" aria-hidden="true" />
    </div>
  );
}
