import { useEffect, useState } from 'react';
import { Coffee } from 'lucide-react';
import { DRINKS } from '../data/drinks';
import { getIngredientSpriteUrl } from '../utils/ingredientSprites';

interface IntroOverlayProps {
  reducedMotion: boolean;
  onComplete: () => void;
}

const BURST_ITEMS = [
  { kind: DRINKS[0].ingredientKind, x: '22%', y: '28%', bx: '-160px', by: '-120px', br: '-32deg' },
  { kind: DRINKS[1].ingredientKind, x: '76%', y: '30%', bx: '170px', by: '-110px', br: '28deg' },
  { kind: DRINKS[2].ingredientKind, x: '28%', y: '72%', bx: '-150px', by: '130px', br: '24deg' },
  { kind: DRINKS[3].ingredientKind, x: '72%', y: '74%', bx: '165px', by: '140px', br: '-26deg' },
  { kind: DRINKS[4].ingredientKind, x: '50%', y: '20%', bx: '18px', by: '-150px', br: '18deg' },
];

export function IntroOverlay({ reducedMotion, onComplete }: IntroOverlayProps) {
  const [phase, setPhase] = useState<'burst' | 'stamp' | 'done'>(
    reducedMotion ? 'done' : 'burst'
  );

  useEffect(() => {
    if (reducedMotion) {
      onComplete();
      return;
    }

    document.body.classList.add('locked');

    // Burst plays until ~2.6s (condensed gracefully from 4.05s for non-video canvas),
    // then shows the cream logo stamp for 650ms, with a 9s hard failsafe.
    const toStamp = window.setTimeout(() => setPhase('stamp'), 2100);
    const toDone = window.setTimeout(() => {
      setPhase('done');
      document.body.classList.remove('locked');
      onComplete();
    }, 3130);
    const failsafe = window.setTimeout(() => {
      setPhase('done');
      document.body.classList.remove('locked');
      onComplete();
    }, 9000);

    return () => {
      window.clearTimeout(toStamp);
      window.clearTimeout(toDone);
      window.clearTimeout(failsafe);
      document.body.classList.remove('locked');
    };
  }, [reducedMotion, onComplete]);

  if (phase === 'done') return null;

  return (
    <div
      id="intro"
      className={phase === 'stamp' ? 'cream' : ''}
      role="dialog"
      aria-label="SIP & SWIRL intro"
    >
      {phase === 'burst' && (
        <>
          <div className="intro-swirl" aria-hidden="true" />
          <div className="intro-bits" aria-hidden="true">
            {BURST_ITEMS.map((item, idx) => (
              <img
                key={idx}
                src={getIngredientSpriteUrl(item.kind)}
                alt=""
                className="intro-bit"
                style={
                  {
                    left: item.x,
                    top: item.y,
                    '--bx': item.bx,
                    '--by': item.by,
                    '--br': item.br,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
        </>
      )}

      {phase === 'stamp' && (
        <div className="intro-stamp">
          <div className="intro-stamp-mark" aria-hidden="true">
            <Coffee size={54} strokeWidth={2.1} />
          </div>
          <div className="intro-stamp-word">SIP &amp; SWIRL</div>
        </div>
      )}

      <button
        type="button"
        className="skip-pill"
        onClick={() => {
          setPhase('done');
          document.body.classList.remove('locked');
          onComplete();
        }}
      >
        Skip intro
      </button>
    </div>
  );
}
