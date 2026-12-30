import { CHAPTERS, type ChapterId } from '../data/journeyContent';

interface ChapterNavProps {
  currentChapter: ChapterId;
  highestUnlocked: ChapterId;
  onSelectChapter: (chapter: ChapterId) => void;
}

export function ChapterNav({
  currentChapter,
  highestUnlocked,
  onSelectChapter,
}: ChapterNavProps) {
  const activeMeta =
    CHAPTERS.find((c) => c.id === currentChapter) ?? CHAPTERS[0];

  return (
    <header
      className={`chapter-nav-shell is-${activeMeta.theme}`}
      aria-label="Chapter progress"
    >
      <nav className="chapter-nav" aria-label="Chapters" data-no-firework="true">
        <div className="chapter-stars-row">
          {CHAPTERS.map((chapter, index) => {
            const isActive = chapter.id === currentChapter;
            const isUnlocked = chapter.id <= highestUnlocked;

            return (
              <div key={chapter.id} className="chapter-star-item">
                {index > 0 && (
                  <span
                    className={`chapter-connector${
                      chapter.id <= highestUnlocked ? ' is-lit' : ''
                    }`}
                    aria-hidden="true"
                  />
                )}

                <button
                  type="button"
                  className={`chapter-star-button${isActive ? ' is-active' : ''}${
                    isUnlocked ? ' is-unlocked' : ''
                  }`}
                  disabled={!isUnlocked}
                  aria-current={isActive ? 'step' : undefined}
                  aria-label={`Chapter ${chapter.roman}: ${chapter.title}${
                    isUnlocked ? '' : ' (locked)'
                  }`}
                  onClick={() => {
                    if (isUnlocked && chapter.id !== currentChapter) {
                      onSelectChapter(chapter.id);
                    }
                  }}
                >
                  <span className="chapter-star-dot" aria-hidden="true">
                    {isActive ? '✦' : ''}
                  </span>
                </button>
              </div>
            );
          })}
        </div>

        <p className="chapter-nav-caption" aria-live="polite">
          <span>{activeMeta.roman}</span>
          <span className="chapter-nav-sep" aria-hidden="true">
            ·
          </span>
          <span>{activeMeta.title}</span>
        </p>
      </nav>
    </header>
  );
}
