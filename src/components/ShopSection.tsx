import { useEffect, useRef, useState } from 'react';
import { Plus, SlidersHorizontal } from 'lucide-react';
import { DRINKS, MENU_CATEGORIES, type Drink, type MenuCategory } from '../data/drinks';
import { flyDrinksToCart } from '../utils/flyToCart';

export interface LiveCardTilt {
  tx: number;
  ty: number;
  pokeStart: number;
}

interface ShopSectionProps {
  selectedIdx: number;
  activeCategory: MenuCategory;
  onCategoryChange: (cat: MenuCategory) => void;
  reducedMotion: boolean;
  basketRef: React.RefObject<HTMLButtonElement | null>;
  pkRefs: React.MutableRefObject<(HTMLDivElement | null)[]>;
  cardsRef: React.RefObject<HTMLDivElement | null>;
  liveTiltRef: React.MutableRefObject<LiveCardTilt>;
  onAddSingle: (drinkIdx: number) => void;
  onOpenCustomize: (drink: Drink) => void;
  onBasketLand: () => void;
}

export function ShopSection({
  selectedIdx,
  activeCategory,
  onCategoryChange,
  reducedMotion,
  basketRef,
  pkRefs,
  cardsRef,
  liveTiltRef,
  onAddSingle,
  onOpenCustomize,
  onBasketLand,
}: ShopSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [revealed, setRevealed] = useState(false);
  const [pressedIdx, setPressedIdx] = useState<number | null>(null);
  const [pokingIdx, setPokingIdx] = useState<number | null>(null);
  const [tilts, setTilts] = useState<Record<number, { x: number; y: number }>>({});
  const isFinePointer =
    typeof window !== 'undefined' && window.matchMedia?.('(pointer: fine)').matches;

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setRevealed(true);
          io.disconnect();
        }
      },
      { threshold: 0.14 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const filteredDrinks = DRINKS.map((drink, idx) => ({ drink, idx })).filter(
    ({ drink }) => activeCategory === 'all' || drink.category === activeCategory
  );

  const handleCardMove = (idx: number, e: React.MouseEvent<HTMLElement>) => {
    if (!isFinePointer || reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilts((prev) => ({ ...prev, [idx]: { x, y } }));
    if (idx === selectedIdx && activeCategory === 'all') {
      liveTiltRef.current.tx = x;
      liveTiltRef.current.ty = y;
    }
  };

  const handleCardLeave = (idx: number) => {
    setTilts((prev) => {
      const next = { ...prev };
      delete next[idx];
      return next;
    });
    if (idx === selectedIdx) {
      liveTiltRef.current.tx = 0;
      liveTiltRef.current.ty = 0;
    }
    setPressedIdx(null);
  };

  const handlePokeAndCustomize = (idx: number, drink: Drink) => {
    if (idx === selectedIdx && activeCategory === 'all') {
      liveTiltRef.current.pokeStart = performance.now();
    } else {
      setPokingIdx(idx);
      window.setTimeout(() => setPokingIdx((cur) => (cur === idx ? null : cur)), 420);
    }
    onOpenCustomize(drink);
  };

  const handleQuickAdd = (idx: number, e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const pkEl = pkRefs.current[idx];
    const drink = DRINKS[idx];
    if (!pkEl) {
      onAddSingle(idx);
      onBasketLand();
      return;
    }
    const rect = pkEl.getBoundingClientRect();
    flyDrinksToCart(
      [{ rect, imageUrl: drink.image }],
      basketRef.current,
      reducedMotion,
      onBasketLand,
      () => onAddSingle(idx)
    );
  };

  return (
    <section id="shop" ref={sectionRef} className="shop" aria-label="Digital café menu">
      <div className="shop-top">
        <h2 className="shop-head disp">
          <span className={`line-mask ${revealed ? 'revealed' : ''}`}>
            <span className="line-inner">GRAB</span>
          </span>
          <span className={`line-mask ${revealed ? 'revealed' : ''}`}>
            <span className="line-inner" style={{ transitionDelay: '80ms' }}>
              A CUP
            </span>
          </span>
        </h2>

        <p className={`shop-cap ${revealed ? 'revealed' : ''}`}>
          Five signature pours. Real café ingredients.
          <br />
          Select any drink to customize size, ice,
          <br />
          sweetness, and milk—or quick-add below.
        </p>
      </div>

      {/* Category Filter Tabs */}
      <div className="menu-cats" role="tablist" aria-label="Menu categories">
        {MENU_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            role="tab"
            aria-selected={activeCategory === cat.id}
            className={`menu-cat-btn ${activeCategory === cat.id ? 'active' : ''}`}
            onClick={() => onCategoryChange(cat.id)}
          >
            {cat.label}
          </button>
        ))}
      </div>

      <div
        className={`cards ${filteredDrinks.length < 5 ? 'cards-filtered' : ''}`}
        ref={cardsRef}
      >
        {filteredDrinks.map(({ drink, idx }, visualPos) => {
          const isLive = activeCategory === 'all' && idx === selectedIdx;
          const tilt = tilts[idx];
          const transformStyle =
            tilt && !reducedMotion
              ? `translateY(-8px) rotateX(${(-tilt.y * 12).toFixed(2)}deg) rotateY(${(
                  tilt.x * 12
                ).toFixed(2)}deg)`
              : undefined;
          const boxShadowStyle = tilt
            ? '0 24px 40px -18px rgba(40, 30, 20, 0.35)'
            : undefined;

          return (
            <article
              key={drink.id}
              className={`card ${revealed ? 'revealed' : ''} ${isLive ? 'live' : ''} ${
                pressedIdx === idx ? 'pressed' : ''
              }`}
              style={{
                backgroundColor: drink.color,
                transitionDelay: revealed ? `${visualPos * 70}ms` : '0ms',
                transform: transformStyle,
                boxShadow: boxShadowStyle,
              }}
              onMouseMove={(e) => handleCardMove(idx, e)}
              onMouseLeave={() => handleCardLeave(idx)}
              onPointerDown={() => setPressedIdx(idx)}
              onPointerUp={() => setPressedIdx(null)}
            >
              <div className="card-meta-row">
                {drink.bestSeller ? (
                  <span className="card-best">Best Seller</span>
                ) : (
                  <span className="card-num">{drink.counter}</span>
                )}
                <span className="card-price">${drink.samplePrice.toFixed(2)}</span>
              </div>

              <h3 className="card-name disp">
                {drink.lines[0]}
                <br />
                {drink.lines[1]}
              </h3>

              <div
                ref={(el) => {
                  pkRefs.current[idx] = el;
                }}
                className={`pk ${pokingIdx === idx ? 'poking' : ''}`}
                onClick={() => handlePokeAndCustomize(idx, drink)}
                role="button"
                tabIndex={0}
                aria-label={`Customize ${drink.name}`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handlePokeAndCustomize(idx, drink);
                  }
                }}
              >
                <img src={drink.image} alt={drink.name} draggable={false} />
              </div>

              <div className="card-bottom">
                <button
                  type="button"
                  className="card-custom-btn"
                  onClick={() => onOpenCustomize(drink)}
                  aria-label={`Customize ${drink.name}`}
                >
                  <SlidersHorizontal size={13} />
                  <span>Customize</span>
                </button>

                <button
                  type="button"
                  className="card-add"
                  onClick={(e) => handleQuickAdd(idx, e)}
                  aria-label={`Quick add ${drink.name} to bag`}
                  title={`Quick add · $${drink.samplePrice.toFixed(2)} (sample)`}
                >
                  <Plus size={18} strokeWidth={2.4} />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
