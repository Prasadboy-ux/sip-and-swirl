import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Coffee, LayoutDashboard, ShoppingBag } from 'lucide-react';

export type NavTheme = 'default' | 'light' | 'dark';
export type NavSectionId = 'flavors' | 'inside' | 'shop' | 'range' | 'story';

export interface NavBarProps {
  entered: boolean;
  theme: NavTheme;
  activeSection: NavSectionId;
  cartCount: number;
  activeOpsCount: number;
  basketBumpKey: number;
  basketRef: React.RefObject<HTMLButtonElement | null>;
  onNavigate: (id: NavSectionId) => void;
  onOpenPromo: () => void;
  onOpenBasket: () => void;
  onOpenFirstDibs: () => void;
  onOpenCafeOps: () => void;
}

const LINKS: { id: NavSectionId; label: string }[] = [
  { id: 'flavors', label: 'Flavors' },
  { id: 'inside', label: 'Inside' },
  { id: 'shop', label: 'Menu' },
  { id: 'range', label: 'Bundle' },
  { id: 'story', label: 'Story' },
];

export function NavBar({
  entered,
  theme,
  activeSection,
  cartCount,
  activeOpsCount,
  basketBumpKey,
  basketRef,
  onNavigate,
  onOpenPromo,
  onOpenBasket,
  onOpenFirstDibs,
  onOpenCafeOps,
}: NavBarProps) {
  const pillRef = useRef<HTMLDivElement>(null);
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [indicator, setIndicator] = useState({ left: 0, width: 0 });
  const [bumping, setBumping] = useState(false);

  const updateIndicator = () => {
    const activeEl = linkRefs.current[activeSection];
    const pillEl = pillRef.current;
    if (!activeEl || !pillEl) return;
    const nextLeft = activeEl.offsetLeft;
    const nextWidth = activeEl.offsetWidth;
    setIndicator((prev) =>
      prev.left === nextLeft && prev.width === nextWidth
        ? prev
        : { left: nextLeft, width: nextWidth }
    );
  };

  useLayoutEffect(() => {
    updateIndicator();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSection, entered, theme]);

  useEffect(() => {
    const onResize = () => updateIndicator();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSection]);

  useEffect(() => {
    if (basketBumpKey === 0) return;
    setBumping(true);
    const t = window.setTimeout(() => setBumping(false), 320);
    return () => window.clearTimeout(t);
  }, [basketBumpKey]);

  return (
    <header
      className={`nav ${entered ? 'entered' : ''} ${theme === 'light' ? 'light' : ''} ${theme === 'dark' ? 'dark' : ''}`}
    >
      <a
        href="#flavors"
        className="nav-brand"
        onClick={(e) => {
          e.preventDefault();
          onNavigate('flavors');
        }}
        aria-label="SIP & SWIRL home"
      >
        <span className="nav-mark" aria-hidden="true">
          <Coffee size={17} strokeWidth={2.2} />
        </span>
        <span className="nav-wordmark">SIP &amp; SWIRL</span>
      </a>

      <nav className="nav-pill" ref={pillRef} aria-label="Primary navigation">
        <span
          className="nav-indicator"
          style={{ left: `${indicator.left}px`, width: `${indicator.width}px` }}
          aria-hidden="true"
        />
        {LINKS.map((link) => (
          <a
            key={link.id}
            ref={(el) => {
              linkRefs.current[link.id] = el;
            }}
            href={`#${link.id}`}
            className={`nav-link ${activeSection === link.id ? 'active' : ''}`}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(link.id);
            }}
          >
            {link.label}
          </a>
        ))}
      </nav>

      <div className="nav-actions">
        <button
          type="button"
          className="nav-chip nav-chip-promo"
          onClick={onOpenPromo}
          aria-label="View 3-drink bundle savings"
        >
          % OFF
        </button>

        <button
          ref={basketRef}
          type="button"
          className={`nav-chip nav-basket ${bumping ? 'bump' : ''}`}
          onClick={onOpenBasket}
          aria-label={`Shopping bag, ${cartCount} items`}
        >
          <ShoppingBag size={16} strokeWidth={2} />
          {cartCount > 0 && (
            <span key={cartCount} className="cart-badge">
              {cartCount}
            </span>
          )}
        </button>

        <button type="button" className="nav-cta" onClick={onOpenFirstDibs}>
          First dibs
        </button>

        <button
          type="button"
          className="nav-chip nav-ops-btn"
          onClick={onOpenCafeOps}
          aria-label={`Open Café Ops Console (${activeOpsCount} active tickets)`}
        >
          <LayoutDashboard size={14} strokeWidth={2} />
          <span>Café Ops</span>
          {activeOpsCount > 0 && <span className="ops-pill-count">{activeOpsCount}</span>}
        </button>
      </div>
    </header>
  );
}
