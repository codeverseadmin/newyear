import { useEffect, useRef, useState } from 'react';
import { BLACK_ROSE_CONTENT } from '../../data/midnightContent';

interface BlackRoseSceneProps {
  reducedMotion: boolean;
  onReveal?: () => void;
}

export function BlackRoseScene({ reducedMotion, onReveal }: BlackRoseSceneProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [bloomed, setBloomed] = useState(reducedMotion);
  const [copyVisible, setCopyVisible] = useState(reducedMotion);

  useEffect(() => {
    if (reducedMotion) {
      setBloomed(true);
      setCopyVisible(true);
      onReveal?.();
      return;
    }

    const node = sectionRef.current;
    if (!node) return;

    let copyTimer: number | undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setBloomed(true);
            onReveal?.();
            copyTimer = window.setTimeout(() => setCopyVisible(true), 650);
            observer.unobserve(node);
          }
        }
      },
      { threshold: 0.22 },
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
      if (copyTimer !== undefined) {
        window.clearTimeout(copyTimer);
      }
    };
  }, [reducedMotion, onReveal]);

  return (
    <section
      ref={sectionRef}
      className="midnight-section rose-section"
      aria-label="Black Rose"
    >
      <p className="midnight-eyebrow">{BLACK_ROSE_CONTENT.eyebrow}</p>
      <h2 className="midnight-section-title">{BLACK_ROSE_CONTENT.title}</h2>

      <div className={`black-rose-stage${bloomed ? ' is-bloomed' : ''}`}>
        <div className="rose-ambient-glow" aria-hidden="true" />
        {!reducedMotion && (
          <div className="rose-floating-motes" aria-hidden="true">
            <span className="rose-mote m1" />
            <span className="rose-mote m2" />
            <span className="rose-mote m3" />
            <span className="rose-mote m4" />
            <span className="rose-mote m5" />
          </div>
        )}

        <svg
          viewBox="0 0 260 290"
          className="black-rose-svg"
          role="img"
          aria-label="A midnight black rose rimmed delicately in champagne gold"
        >
          <defs>
            <linearGradient id="rosePetalOuter" x1="15%" y1="0%" x2="85%" y2="100%">
              <stop offset="0%" stopColor="#1b1a24" />
              <stop offset="52%" stopColor="#0d0d14" />
              <stop offset="100%" stopColor="#050507" />
            </linearGradient>
            <linearGradient id="rosePetalMid" x1="20%" y1="0%" x2="80%" y2="100%">
              <stop offset="0%" stopColor="#23212d" />
              <stop offset="55%" stopColor="#101018" />
              <stop offset="100%" stopColor="#060609" />
            </linearGradient>
            <linearGradient id="rosePetalInner" x1="30%" y1="0%" x2="70%" y2="100%">
              <stop offset="0%" stopColor="#292634" />
              <stop offset="60%" stopColor="#111119" />
              <stop offset="100%" stopColor="#060608" />
            </linearGradient>
            <linearGradient id="roseGoldRim" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F4F0E8" stopOpacity="0.88" />
              <stop offset="42%" stopColor="#D8B46A" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#8A6E36" stopOpacity="0.22" />
            </linearGradient>
            <linearGradient id="roseStemGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#D8B46A" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#898995" stopOpacity="0.16" />
            </linearGradient>
          </defs>

          {/* Slender stem & obsidian leaves */}
          <g className="rose-stem-group">
            <path
              d="M130 165 Q128 215 131 278"
              fill="none"
              stroke="url(#roseStemGrad)"
              strokeWidth="2.1"
              strokeLinecap="round"
            />
            <path
              d="M129 216 C106 205 90 212 84 226 C99 233 116 229 129 221 Z"
              fill="url(#rosePetalOuter)"
              stroke="url(#roseGoldRim)"
              strokeWidth="0.7"
              strokeOpacity="0.58"
            />
            <path
              d="M130 232 C152 221 169 226 177 240 C161 247 143 243 130 236 Z"
              fill="url(#rosePetalOuter)"
              stroke="url(#roseGoldRim)"
              strokeWidth="0.7"
              strokeOpacity="0.52"
            />
            {/* Sepals */}
            <path
              d="M130 168 C115 170 100 162 93 151 C108 152 120 156 130 163 Z"
              fill="#0c0c12"
              stroke="url(#roseGoldRim)"
              strokeWidth="0.65"
              strokeOpacity="0.55"
            />
            <path
              d="M130 168 C145 170 160 162 167 151 C152 152 140 156 130 163 Z"
              fill="#0c0c12"
              stroke="url(#roseGoldRim)"
              strokeWidth="0.65"
              strokeOpacity="0.55"
            />
          </g>

          {/* Outer guard petals */}
          <g className="rose-layer rose-layer-outer">
            <path
              d="M130 164 C84 156 64 114 78 78 C92 52 114 64 128 88 C130 116 131 144 130 164 Z"
              fill="url(#rosePetalOuter)"
              stroke="url(#roseGoldRim)"
              strokeWidth="0.9"
              className="petal petal-outer-l"
            />
            <path
              d="M130 164 C176 156 196 114 182 78 C168 52 146 64 132 88 C130 116 129 144 130 164 Z"
              fill="url(#rosePetalOuter)"
              stroke="url(#roseGoldRim)"
              strokeWidth="0.9"
              className="petal petal-outer-r"
            />
            <path
              d="M130 164 C106 164 82 148 80 118 C80 96 104 86 130 92 C156 86 180 96 180 118 C178 148 154 164 130 164 Z"
              fill="url(#rosePetalOuter)"
              stroke="url(#roseGoldRim)"
              strokeWidth="0.78"
              strokeOpacity="0.8"
            />
          </g>

          {/* Mid cupped petals */}
          <g className="rose-layer rose-layer-mid">
            <path
              d="M130 154 C94 146 84 102 102 70 C114 54 132 62 135 84 C138 112 134 136 130 154 Z"
              fill="url(#rosePetalMid)"
              stroke="url(#roseGoldRim)"
              strokeWidth="0.95"
              className="petal petal-mid-l"
            />
            <path
              d="M130 154 C166 146 176 102 158 70 C146 54 128 62 125 84 C122 112 126 136 130 154 Z"
              fill="url(#rosePetalMid)"
              stroke="url(#roseGoldRim)"
              strokeWidth="0.95"
              className="petal petal-mid-r"
            />
            <path
              d="M130 156 C100 152 94 114 110 88 C122 72 138 72 150 88 C166 114 160 152 130 156 Z"
              fill="url(#rosePetalMid)"
              stroke="url(#roseGoldRim)"
              strokeWidth="1.0"
            />
          </g>

          {/* Inner spiral whorl */}
          <g className="rose-layer rose-layer-inner">
            <path
              d="M130 142 C108 134 103 99 118 77 C129 63 145 71 143 93 C141 114 136 132 130 142 Z"
              fill="url(#rosePetalInner)"
              stroke="url(#roseGoldRim)"
              strokeWidth="1.05"
              className="petal petal-inner-l"
            />
            <path
              d="M130 142 C152 134 157 99 142 77 C131 63 115 71 117 93 C119 114 124 132 130 142 Z"
              fill="url(#rosePetalInner)"
              stroke="url(#roseGoldRim)"
              strokeWidth="1.05"
              className="petal petal-inner-r"
            />
            <path
              d="M130 135 C115 127 113 102 126 88 C134 80 146 86 144 102 C142 117 137 128 130 135 Z"
              fill="#0c0c13"
              stroke="url(#roseGoldRim)"
              strokeWidth="0.92"
              strokeOpacity="0.9"
            />
            <path
              d="M130 128 C122 120 121 102 129 94 C136 89 141 96 138 106 C136 112 131 116 128 111 C126 107 128 101 133 101"
              fill="none"
              stroke="#D8B46A"
              strokeWidth="0.82"
              strokeOpacity="0.82"
              strokeLinecap="round"
            />
          </g>
        </svg>
      </div>

      <div className={`rose-copy${copyVisible ? ' is-visible' : ''}`}>
        <p className="rose-lead">{BLACK_ROSE_CONTENT.lead}</p>
        <p className="rose-followup">{BLACK_ROSE_CONTENT.followUp}</p>
      </div>
    </section>
  );
}
