import { useEffect, useState } from 'react';
import { SECRET_DISCOVERY_CONTENT } from '../../data/midnightContent';

interface SecretDiscoveryProps {
  reducedMotion: boolean;
  onEnterUnknown: () => void;
  onCancel: () => void;
}

const DISCOVERY_NODES = [
  { id: 'c0', x: 160, y: 112, r: 4.8, main: true },
  { id: 'c1', x: 96, y: 76, r: 2.3 },
  { id: 'c2', x: 64, y: 132, r: 2.0 },
  { id: 'c3', x: 222, y: 74, r: 2.4 },
  { id: 'c4', x: 256, y: 128, r: 2.1 },
  { id: 'c5', x: 124, y: 162, r: 2.2 },
  { id: 'c6', x: 198, y: 160, r: 2.2 },
];

const DISCOVERY_EDGES: Array<[number, number]> = [
  [0, 1],
  [1, 2],
  [0, 3],
  [3, 4],
  [0, 5],
  [0, 6],
  [5, 6],
];

export function SecretDiscovery({
  reducedMotion,
  onEnterUnknown,
  onCancel,
}: SecretDiscoveryProps) {
  const [stage, setStage] = useState<number>(() => (reducedMotion ? 3 : 0));

  useEffect(() => {
    if (reducedMotion) {
      setStage(3);
      return;
    }

    const t1 = window.setTimeout(() => setStage(1), 420);
    const t2 = window.setTimeout(() => setStage(2), 1150);
    const t3 = window.setTimeout(() => setStage(3), 2150);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [reducedMotion]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCancel();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onCancel]);

  return (
    <section
      className="midnight-overlay discovery-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="A hidden discovery"
    >
      <div className="discovery-inner">
        <div className={`discovery-constellation${stage >= 1 ? ' is-connected' : ''}`}>
          <svg
            viewBox="0 0 320 220"
            className="discovery-svg"
            aria-hidden="true"
          >
            <defs>
              <radialGradient id="discoveryStarHalo" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#F4F0E8" stopOpacity="0.95" />
                <stop offset="32%" stopColor="#D8B46A" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#D8B46A" stopOpacity="0" />
              </radialGradient>
            </defs>

            <circle
              cx={160}
              cy={112}
              r={stage >= 1 ? 46 : 22}
              fill="url(#discoveryStarHalo)"
              className="discovery-halo-circle"
            />

            {DISCOVERY_EDGES.map(([aIdx, bIdx], idx) => {
              const a = DISCOVERY_NODES[aIdx];
              const b = DISCOVERY_NODES[bIdx];
              return (
                <line
                  key={`${a.id}-${b.id}`}
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  className="discovery-edge"
                  style={{ transitionDelay: reducedMotion ? '0ms' : `${idx * 90}ms` }}
                />
              );
            })}

            {DISCOVERY_NODES.map((node, idx) => (
              <g key={node.id} className={node.main ? 'discovery-node-main' : 'discovery-node'}>
                {node.main ? (
                  <path
                    d={`M${node.x} ${node.y - 11} Q${node.x + 1.1} ${node.y - 1.1} ${node.x + 11} ${node.y} Q${node.x + 1.1} ${node.y + 1.1} ${node.x} ${node.y + 11} Q${node.x - 1.1} ${node.y + 1.1} ${node.x - 11} ${node.y} Q${node.x - 1.1} ${node.y - 1.1} ${node.x} ${node.y - 11} Z`}
                    fill="#F4F0E8"
                  />
                ) : (
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={node.r}
                    fill={stage >= 1 ? '#D8B46A' : '#898995'}
                    style={{ transitionDelay: reducedMotion ? '0ms' : `${idx * 80}ms` }}
                  />
                )}
              </g>
            ))}
          </svg>
        </div>

        <p className={`discovery-eyebrow${stage >= 1 ? ' is-visible' : ''}`}>
          {SECRET_DISCOVERY_CONTENT.eyebrow}
        </p>

        <h1 className={`discovery-line1${stage >= 2 ? ' is-visible' : ''}`}>
          {SECRET_DISCOVERY_CONTENT.line1}
        </h1>

        <p className={`discovery-line2${stage >= 3 ? ' is-visible' : ''}`}>
          {SECRET_DISCOVERY_CONTENT.line2}
        </p>

        <div className={`discovery-actions${stage >= 3 ? ' is-visible' : ''}`}>
          <button
            type="button"
            className="discovery-enter-btn"
            onClick={onEnterUnknown}
          >
            <span>{SECRET_DISCOVERY_CONTENT.ctaLabel}</span>
            <span aria-hidden="true">→</span>
          </button>

          <button
            type="button"
            className="discovery-back-btn"
            onClick={onCancel}
          >
            {SECRET_DISCOVERY_CONTENT.returnLabel}
          </button>
        </div>
      </div>
    </section>
  );
}
