import { useEffect, useRef, useState } from 'react';
import { Check, X } from 'lucide-react';
import { BUNDLE_SAMPLE_PRICE, DRINKS } from '../data/drinks';
import { flyDrinksToCart, type FlySource } from '../utils/flyToCart';
import { hexToRgba, mod } from '../utils/math';

interface BundleSectionProps {
  selectedIdx: number;
  reducedMotion: boolean;
  basketRef: React.RefObject<HTMLButtonElement | null>;
  onAddBundle: (drinkIndices: number[]) => void;
  onBasketLand: () => void;
}

export function BundleSection({
  selectedIdx,
  reducedMotion,
  basketRef,
  onAddBundle,
  onBasketLand,
}: BundleSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const slotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [revealed, setRevealed] = useState(false);
  const [slots, setSlots] = useState<(number | null)[]>([null, null, null]);
  const [touched, setTouched] = useState(false);
  const [glowColor, setGlowColor] = useState('rgba(148, 189, 180, 0.72)');
  const [pulseKey, setPulseKey] = useState(0);
  const [addedState, setAddedState] = useState(false);
  const [limitNotice, setLimitNotice] = useState(false);

  // Auto-fill 3 slots the first time section is 30% in view, if untouched
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    let timers: number[] = [];

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setRevealed(true);
          if (!touched) {
            const d0 = selectedIdx;
            const d1 = mod(selectedIdx + 1, DRINKS.length);
            const d2 = mod(selectedIdx + 2, DRINKS.length);
            if (reducedMotion) {
              setSlots([d0, d1, d2]);
              setGlowColor(hexToRgba(DRINKS[d2].color, 0.72));
            } else {
              timers = [
                window.setTimeout(() => {
                  setSlots((prev) => (prev[0] === null ? [d0, prev[1], prev[2]] : prev));
                  setGlowColor(hexToRgba(DRINKS[d0].color, 0.72));
                  setPulseKey((k) => k + 1);
                }, 250),
                window.setTimeout(() => {
                  setSlots((prev) => (prev[1] === null ? [prev[0], d1, prev[2]] : prev));
                  setGlowColor(hexToRgba(DRINKS[d1].color, 0.72));
                  setPulseKey((k) => k + 1);
                }, 410),
                window.setTimeout(() => {
                  setSlots((prev) => (prev[2] === null ? [prev[0], prev[1], d2] : prev));
                  setGlowColor(hexToRgba(DRINKS[d2].color, 0.72));
                  setPulseKey((k) => k + 1);
                }, 570),
              ];
            }
          }
          io.disconnect();
        }
      },
      { threshold: 0.3 }
    );

    io.observe(el);
    return () => {
      io.disconnect();
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [reducedMotion, selectedIdx, touched]);

  const filledIndices = slots.filter((s): s is number => s !== null);
  const filledCount = filledIndices.length;
  const remaining = 3 - filledCount;
  const isFull = remaining === 0;

  const regularSum = filledIndices.reduce((sum, idx) => sum + DRINKS[idx].samplePrice, 0);
  const actualSavings = Math.max(0, +(regularSum - BUNDLE_SAMPLE_PRICE).toFixed(2));

  const handleAddToSlot = (drinkIdx: number) => {
    setTouched(true);
    const emptyIdx = slots.findIndex((s) => s === null);
    if (emptyIdx === -1) {
      setLimitNotice(true);
      window.setTimeout(() => setLimitNotice(false), 1800);
      return;
    }
    setSlots((prev) => {
      const next = [...prev];
      next[emptyIdx] = drinkIdx;
      return next;
    });
    setGlowColor(hexToRgba(DRINKS[drinkIdx].color, 0.72));
    setPulseKey((k) => k + 1);
  };

  const handleRemoveSlot = (slotIdx: number) => {
    setTouched(true);
    setLimitNotice(false);
    setSlots((prev) => {
      const next = [...prev];
      next[slotIdx] = null;
      return next;
    });
    setPulseKey((k) => k + 1);
  };

  const handleBuy = () => {
    if (!isFull || addedState) return;
    const picked = filledIndices;

    const sources: FlySource[] = [];
    slots.forEach((drinkIdx, slotIdx) => {
      if (drinkIdx === null) return;
      const slotEl = slotRefs.current[slotIdx];
      const cupEl = slotEl?.querySelector('.slot-cup');
      if (cupEl) {
        sources.push({
          rect: cupEl.getBoundingClientRect(),
          imageUrl: DRINKS[drinkIdx].image,
        });
      }
    });

    flyDrinksToCart(
      sources,
      basketRef.current,
      reducedMotion,
      onBasketLand,
      () => onAddBundle(picked)
    );

    window.setTimeout(() => {
      setSlots([null, null, null]);
      setAddedState(true);
    }, 60);

    window.setTimeout(() => {
      setAddedState(false);
    }, 1660);
  };

  return (
    <section
      id="range"
      ref={sectionRef}
      className="range"
      style={{ '--g': glowColor } as React.CSSProperties}
      aria-label="Build your 3 drinks bundle"
    >
      <div className="range-grid">
        <div>
          <h2 className="range-head disp">
            <span className={`line-mask ${revealed ? 'revealed' : ''}`}>
              <span className="line-inner">BUILD YOUR</span>
            </span>
            <span className={`line-mask ${revealed ? 'revealed' : ''}`}>
              <span className="line-inner" style={{ transitionDelay: '80ms' }}>
                <span className="pack-num-box">3</span>DRINKS &amp;
              </span>
            </span>
            <span className={`line-mask ${revealed ? 'revealed' : ''}`}>
              <span className="line-inner" style={{ transitionDelay: '160ms' }}>
                SAVE ON TRIO
              </span>
            </span>
          </h2>

          <div key={pulseKey} className={`glow ${pulseKey > 0 ? 'pulsing' : ''}`}>
            <div className="slots">
              {slots.map((drinkIdx, slotIdx) => {
                const drink = drinkIdx !== null ? DRINKS[drinkIdx] : null;
                return (
                  <div
                    key={slotIdx}
                    ref={(el) => {
                      slotRefs.current[slotIdx] = el;
                    }}
                    className={`slot slot-${slotIdx} ${drink ? 'filled' : ''}`}
                  >
                    {drink && (
                      <div className="slot-cup">
                        <img src={drink.image} alt={drink.name} draggable={false} />
                      </div>
                    )}
                    <button
                      type="button"
                      className="slot-btn"
                      onClick={() => drink && handleRemoveSlot(slotIdx)}
                      aria-label={
                        drink
                          ? `Remove ${drink.name} from slot ${slotIdx + 1}`
                          : `Empty slot ${slotIdx + 1}`
                      }
                      disabled={!drink}
                    >
                      <X size={18} strokeWidth={2.2} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="thumbs" role="group" aria-label="Choose drinks for your 3-drink bundle">
            {DRINKS.map((drink, idx) => {
              const count = slots.filter((s) => s === idx).length;
              return (
                <button
                  key={drink.id}
                  type="button"
                  className="thumb"
                  onClick={() => handleAddToSlot(idx)}
                  aria-label={`Add ${drink.name} to 3-drink bundle`}
                >
                  <span className="thumb-box" style={{ backgroundColor: drink.color }}>
                    <img src={drink.image} alt="" className="thumb-img" draggable={false} />
                  </span>
                  <span className="thumb-name">
                    {drink.lines[0]}
                    <br />
                    {drink.lines[1]}
                  </span>
                  <span className={`thumb-ring ${count > 0 ? 'has' : ''}`}>
                    {count === 1 ? <Check size={13} strokeWidth={2.6} /> : count > 1 ? count : ''}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="bundle-action-row">
            <button
              id="buy"
              type="button"
              className={`buy-btn ${addedState ? 'added' : ''}`}
              disabled={!isFull && !addedState}
              onClick={handleBuy}
            >
              {addedState ? (
                'Added to bag'
              ) : isFull ? (
                <>
                  <span>Add 3-drink bundle</span>
                  <span className="buy-price">${BUNDLE_SAMPLE_PRICE.toFixed(2)}</span>
                </>
              ) : (
                `Pick ${remaining} more`
              )}
            </button>

            {isFull && actualSavings > 0 && !addedState && (
              <span className="bundle-savings-pill">
                Regular ${regularSum.toFixed(2)} · Save ${actualSavings.toFixed(2)}
              </span>
            )}
          </div>

          {limitNotice && (
            <p className="bundle-limit-msg" role="status">
              3 slots full — remove a cup with × to swap in another drink.
            </p>
          )}

          <p className="demo-note">
            Demo prototype · Sample prices shown · No real payment or checkout
          </p>
        </div>
      </div>
    </section>
  );
}
