import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Coffee, Heart, Layers, Pause, Play, X, Zap } from 'lucide-react';
import { BagDrawer } from './components/BagDrawer';
import { BundleSection } from './components/BundleSection';
import { DrinkDetailModal } from './components/DrinkDetailModal';
import { IntroOverlay } from './components/IntroOverlay';
import { NavBar, type NavSectionId, type NavTheme } from './components/NavBar';
import { ShopSection, type LiveCardTilt } from './components/ShopSection';
import { StoryAndInfoSection } from './components/StoryAndInfoSection';
import { AnalyticsView } from './components/ops/AnalyticsView';
import { CafeOpsShell } from './components/ops/CafeOpsShell';
import { InventoryMenuView } from './components/ops/InventoryMenuView';
import { KitchenQueueView } from './components/ops/KitchenQueueView';
import { PosRegisterView } from './components/ops/PosRegisterView';
import { TablesPickupView } from './components/ops/TablesPickupView';
import './styles/cafeOps.css';
import {
  BUNDLE_SAMPLE_PRICE,
  BUNDLE_SAMPLE_SAVINGS,
  DRINKS,
  INITIAL_DRINK_INDEX,
  INSIDE_HEADLINES,
  INSIDE_STEPS,
  type Drink,
  type MenuCategory,
} from './data/drinks';
import { checkWebGLAvailable, CupStage, type CupScreenState } from './three/CupStage';
import { cartItemsToOrderLines, type CafeOpsTab } from './types/cafeOps';
import { loadBagFromStorage, saveBagToStorage, type CartItem } from './types/cart';
import { computeArcSlot } from './utils/arcLayout';
import { getIngredientSpriteUrl } from './utils/ingredientSprites';
import { clamp, easeInOutSine, entranceEase, glideEase, lerp, mod } from './utils/math';
import { useCafeOps } from './utils/useCafeOps';

gsap.registerPlugin(ScrollTrigger);

interface HeroBitSpec {
  xPct: number;
  yPct: number;
  sizeU: number;
  rotDeg: number;
  flavourIdx: number;
  dx: number;
  dy: number;
  dr: number;
  dur: number;
  delay: number;
}

const HERO_BITS: HeroBitSpec[] = [
  { xPct: 0.12, yPct: 0.2, sizeU: 120, rotDeg: -18, flavourIdx: 1, dx: 12, dy: -22, dr: 10, dur: 7000, delay: 300 },
  { xPct: 0.86, yPct: 0.18, sizeU: 96, rotDeg: 22, flavourIdx: 0, dx: -13, dy: -25, dr: -11, dur: 7900, delay: 390 },
  { xPct: 0.07, yPct: 0.74, sizeU: 84, rotDeg: 12, flavourIdx: 2, dx: 14, dy: -28, dr: 12, dur: 8800, delay: 480 },
  { xPct: 0.655, yPct: 0.15, sizeU: 78, rotDeg: -10, flavourIdx: 3, dx: -12, dy: -31, dr: -10, dur: 9700, delay: 570 },
  { xPct: 0.205, yPct: 0.885, sizeU: 70, rotDeg: 30, flavourIdx: 4, dx: 13, dy: -34, dr: 11, dur: 10600, delay: 660 },
];

interface StormSeed {
  angle: number;
  phase: number;
  spin: number;
  sizeFactor: number;
  useSelected: boolean;
  fallbackFlavour: number;
}

const STORM_SEEDS: StormSeed[] = Array.from({ length: 20 }, (_, i) => {
  const s1 = Math.sin(i * 12.9898 + 1.23) * 43758.5453;
  const r1 = s1 - Math.floor(s1);
  const s2 = Math.sin(i * 78.233 + 4.56) * 43758.5453;
  const r2 = s2 - Math.floor(s2);
  const s3 = Math.sin(i * 45.164 + 7.89) * 43758.5453;
  const r3 = s3 - Math.floor(s3);
  return {
    angle: r1 * Math.PI * 2,
    phase: i / 20 + r2 * 0.03,
    spin: (r3 > 0.5 ? 1 : -1) * (180 + r2 * 180),
    sizeFactor: 0.7 + r3 * 0.7,
    useSelected: i % 10 < 7,
    fallbackFlavour: i % DRINKS.length,
  };
});

export function App() {
  const reducedMotion = useMemo(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
    []
  );
  const webglSupported = useMemo(() => checkWebGLAvailable(), []);

  const [entered, setEntered] = useState(reducedMotion);
  const [selectedIdx, setSelectedIdx] = useState(INITIAL_DRINK_INDEX);
  const [displayCounter, setDisplayCounter] = useState(DRINKS[INITIAL_DRINK_INDEX].counter);
  const [displayTitleWords, setDisplayTitleWords] = useState<string[]>(
    DRINKS[INITIAL_DRINK_INDEX].lines
  );
  const [titleFontPx, setTitleFontPx] = useState(96);
  const [autoplay, setAutoplay] = useState(!reducedMotion);
  const [hoverCup, setHoverCup] = useState(false);

  // Menu filter & customization modal
  const [activeCategory, setActiveCategory] = useState<MenuCategory>('all');
  const activeCategoryRef = useRef<MenuCategory>('all');
  const [customizingDrink, setCustomizingDrink] = useState<Drink | null>(null);

  // Section 2 state
  const [insideStep, setInsideStep] = useState(0);
  const [displayInsideStep, setDisplayInsideStep] = useState(0);
  const [insideVisible, setInsideVisible] = useState(false);
  const [insideScale, setInsideScale] = useState(1);
  const [isPhone, setIsPhone] = useState(
    typeof window !== 'undefined' ? window.innerWidth < 820 : false
  );

  // Nav & Persistent Bag state
  const [activeNav, setActiveNav] = useState<NavSectionId>('flavors');
  const [navTheme, setNavTheme] = useState<NavTheme>('default');
  const [cartItems, setCartItems] = useState<CartItem[]>(() => loadBagFromStorage());
  const [bagOpen, setBagOpen] = useState(false);
  const [basketBumpKey, setBasketBumpKey] = useState(0);
  const [modalKind, setModalKind] = useState<null | 'promo' | 'first-dibs'>(null);

  // Café Ops Console state
  const cafeOps = useCafeOps();
  const [appMode, setAppMode] = useState<'storefront' | 'ops'>('storefront');
  const [opsTab, setOpsTab] = useState<CafeOpsTab>('queue');
  const [opsSearch, setOpsSearch] = useState('');
  const [posInitialTable, setPosInitialTable] = useState<string | undefined>(undefined);

  const activeOpsCount = useMemo(
    () =>
      cafeOps.state.orders.filter((o) => ['queued', 'preparing', 'ready'].includes(o.status)).length,
    [cafeOps.state.orders]
  );

  useEffect(() => {
    saveBagToStorage(cartItems);
  }, [cartItems]);

  useEffect(() => {
    activeCategoryRef.current = activeCategory;
  }, [activeCategory]);

  // DOM refs
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<CupStage | null>(null);
  const heroRef = useRef<HTMLElement>(null);
  const revealRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const counterRef = useRef<HTMLDivElement>(null);
  const insideRef = useRef<HTMLElement>(null);
  const inDarkRef = useRef<HTMLDivElement>(null);
  const inBarRef = useRef<HTMLDivElement>(null);
  const inFrontRef = useRef<HTMLDivElement>(null);
  const inHeadRef = useRef<HTMLHeadingElement>(null);
  const inNumRef = useRef<HTMLDivElement>(null);
  const inCapRef = useRef<HTMLParagraphElement>(null);
  const stormRefs = useRef<(HTMLImageElement | null)[]>([]);
  const shopCardsRef = useRef<HTMLDivElement>(null);
  const pkRefs = useRef<(HTMLDivElement | null)[]>([]);
  const basketRef = useRef<HTMLButtonElement>(null);
  const liveTiltRef = useRef<LiveCardTilt>({ tx: 0, ty: 0, pokeStart: 0 });

  // Animation refs
  const posRef = useRef(reducedMotion ? INITIAL_DRINK_INDEX : -2.6);
  const targetRef = useRef(INITIAL_DRINK_INDEX);
  const selectedIdxRef = useRef(INITIAL_DRINK_INDEX);
  const slideTweenRef = useRef<{
    active: boolean;
    from: number;
    to: number;
    start: number;
    dur: number;
    dir: number;
    revealStarted: boolean;
    ease: (t: number) => number;
  }>({
    active: false,
    from: INITIAL_DRINK_INDEX,
    to: INITIAL_DRINK_INDEX,
    start: 0,
    dur: 650,
    dir: 1,
    revealStarted: true,
    ease: glideEase,
  });

  const revealTweenRef = useRef<{
    active: boolean;
    start: number;
    color: string;
  }>({
    active: false,
    start: 0,
    color: DRINKS[INITIAL_DRINK_INDEX].color,
  });

  const flipTweenRef = useRef<{
    active: boolean;
    from: number;
    to: number;
    start: number;
    dur: number;
    currentAngle: number;
    textSwapped: boolean;
  }>({
    active: false,
    from: 0,
    to: 0,
    start: 0,
    dur: 720,
    currentAngle: 0,
    textSwapped: true,
  });

  const dragRef = useRef({
    down: false,
    dragging: false,
    startX: 0,
    pos0: 0,
    lastX: 0,
    lastTime: 0,
    velocity: 0,
    pointerId: -1,
  });

  const lastInteractionRef = useRef(performance.now());
  const phoneCardScrolledRef = useRef(false);
  const activeNavRef = useRef<NavSectionId>('flavors');
  const navThemeRef = useRef<NavTheme>('default');
  const insideVisibleRef = useRef(false);
  const smoothScrollRef = useRef({
    active: false,
    current: 0,
    target: 0,
  });

  const updateTitleFontSize = useCallback((words: string[]) => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const phone = vw < 820;
    const u = phone ? Math.min(vw / 560, vh / 980) : Math.min(vw / 1440, vh / 900);

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.font = '400 100px "Archivo Black", sans-serif';

    if (phone) {
      const longestWord = words.reduce((a, b) => (a.length >= b.length ? a : b), '');
      const w = Math.max(1, ctx.measureText(longestWord.toUpperCase()).width);
      const base = clamp(vw * 0.125, 40, 64);
      setTitleFontPx(Math.min(base, ((vw - 36) * 100) / w));
    } else {
      const fullText = words.join(' ').toUpperCase();
      const w = Math.max(1, ctx.measureText(fullText).width);
      setTitleFontPx(Math.min(96 * u, (760 * u * 100) / w));
    }
  }, []);

  useEffect(() => {
    updateTitleFontSize(displayTitleWords);
    const onResize = () => updateTitleFontSize(displayTitleWords);
    window.addEventListener('resize', onResize);
    document.fonts?.ready?.then(() => updateTitleFontSize(displayTitleWords));
    return () => window.removeEventListener('resize', onResize);
  }, [displayTitleWords, updateTitleFontSize]);

  const triggerTitleAndCounterSwap = useCallback(
    (nextDrinkIdx: number, dir: number) => {
      const drink = DRINKS[nextDrinkIdx];
      updateTitleFontSize(drink.lines);

      if (reducedMotion) {
        setDisplayTitleWords(drink.lines);
        setDisplayCounter(drink.counter);
        return;
      }

      const titleEl = titleRef.current;
      if (titleEl) {
        const oldChars = Array.from(titleEl.querySelectorAll<HTMLElement>('.hero-char'));
        oldChars.forEach((ch, i) => {
          ch.animate(
            [
              { transform: 'translateY(0%)', opacity: 1 },
              { transform: `translateY(${dir >= 0 ? '-110%' : '110%'})`, opacity: 0 },
            ],
            {
              duration: 300,
              delay: i * 11,
              easing: 'cubic-bezier(0.45, 0, 0.75, 0.3)',
              fill: 'forwards',
            }
          );
        });
      }

      window.setTimeout(() => {
        setDisplayTitleWords(drink.lines);
        requestAnimationFrame(() => {
          const newChars = Array.from(
            titleRef.current?.querySelectorAll<HTMLElement>('.hero-char') ?? []
          );
          newChars.forEach((ch, i) => {
            ch.animate(
              [
                { transform: `translateY(${dir >= 0 ? '110%' : '-110%'})`, opacity: 0 },
                { transform: 'translateY(0%)', opacity: 1 },
              ],
              {
                duration: 620,
                delay: 120 + i * 22,
                easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                fill: 'both',
              }
            );
          });
        });
      }, 150);

      const counterEl = counterRef.current;
      if (counterEl) {
        counterEl.animate(
          [
            { translate: '0 0', opacity: 1 },
            { translate: '0 -10px', opacity: 0 },
          ],
          { duration: 220, easing: 'cubic-bezier(0.5, 0, 0.75, 0)', fill: 'forwards' }
        );
      }
      window.setTimeout(() => {
        setDisplayCounter(drink.counter);
        if (counterRef.current) {
          counterRef.current.animate(
            [
              { translate: '0 14px', opacity: 0 },
              { translate: '0 0', opacity: 1 },
            ],
            { duration: 380, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }
          );
        }
      }, 60);
    },
    [reducedMotion, updateTitleFontSize]
  );

  const startColourReveal = useCallback(
    (color: string) => {
      if (reducedMotion) {
        document.documentElement.style.setProperty('--flav', color);
        document.documentElement.style.setProperty('--rv', 'transparent');
        return;
      }
      if (revealTweenRef.current.active) {
        document.documentElement.style.setProperty('--flav', revealTweenRef.current.color);
      }
      document.documentElement.style.setProperty('--rv', color);
      revealTweenRef.current = {
        active: true,
        start: performance.now(),
        color,
      };
    },
    [reducedMotion]
  );

  const goTo = useCallback(
    (nextTarget: number, dirHint?: number) => {
      lastInteractionRef.current = performance.now();
      const prevTarget = targetRef.current;
      targetRef.current = nextTarget;
      const nextFlavour = mod(nextTarget, DRINKS.length);
      const prevFlavour = selectedIdxRef.current;
      const dir = dirHint ?? (nextTarget >= prevTarget ? 1 : -1);

      if (nextFlavour !== prevFlavour) {
        selectedIdxRef.current = nextFlavour;
        setSelectedIdx(nextFlavour);
      }

      if (reducedMotion) {
        posRef.current = nextTarget;
        slideTweenRef.current.active = false;
        if (nextFlavour !== prevFlavour) {
          startColourReveal(DRINKS[nextFlavour].color);
          triggerTitleAndCounterSwap(nextFlavour, dir);
        }
        return;
      }

      const slotsDist = Math.abs(nextTarget - posRef.current);
      const dur = 650 + Math.max(0, slotsDist - 1) * 160;
      slideTweenRef.current = {
        active: true,
        from: posRef.current,
        to: nextTarget,
        start: performance.now(),
        dur,
        dir,
        revealStarted: false,
        ease: glideEase,
      };
    },
    [reducedMotion, startColourReveal, triggerTitleAndCounterSwap]
  );

  const handleIntroComplete = useCallback(() => {
    setEntered(true);
    lastInteractionRef.current = performance.now();
    if (reducedMotion) {
      posRef.current = INITIAL_DRINK_INDEX;
      targetRef.current = INITIAL_DRINK_INDEX;
      return;
    }
    posRef.current = -2.6;
    targetRef.current = INITIAL_DRINK_INDEX;
    slideTweenRef.current = {
      active: true,
      from: -2.6,
      to: INITIAL_DRINK_INDEX,
      start: performance.now(),
      dur: 1700,
      dir: 1,
      revealStarted: true,
      ease: entranceEase,
    };
  }, [reducedMotion]);

  useEffect(() => {
    if (!autoplay || !entered || reducedMotion) return;
    const id = window.setInterval(() => {
      if (document.hidden || dragRef.current.dragging) return;
      const heroEl = heroRef.current;
      if (!heroEl) return;
      const rect = heroEl.getBoundingClientRect();
      const visibleRatio =
        Math.max(0, Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0)) /
        Math.max(1, rect.height);
      if (visibleRatio < 0.6) return;
      if (performance.now() - lastInteractionRef.current < 3200) return;
      goTo(targetRef.current + 1, 1);
    }, 250);
    return () => window.clearInterval(id);
  }, [autoplay, entered, goTo, reducedMotion]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      if (customizingDrink || bagOpen || modalKind) return;
      const heroEl = heroRef.current;
      if (!heroEl) return;
      const rect = heroEl.getBoundingClientRect();
      const visibleRatio =
        Math.max(0, Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0)) /
        Math.max(1, rect.height);
      if (visibleRatio < 0.5) return;
      e.preventDefault();
      goTo(targetRef.current + (e.key === 'ArrowRight' ? 1 : -1));
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [bagOpen, customizingDrink, goTo, modalKind]);

  useEffect(() => {
    if (reducedMotion) return;
    const isTouchDevice = 'ontouchstart' in window && navigator.maxTouchPoints > 0;
    if (isTouchDevice) return;

    const onWheel = (e: WheelEvent) => {
      if (
        e.ctrlKey ||
        Math.abs(e.deltaX) > Math.abs(e.deltaY) ||
        document.body.classList.contains('locked') ||
        bagOpen ||
        customizingDrink !== null ||
        modalKind !== null
      ) {
        return;
      }
      e.preventDefault();
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      if (!smoothScrollRef.current.active) {
        smoothScrollRef.current.current = window.scrollY;
        smoothScrollRef.current.target = window.scrollY;
        smoothScrollRef.current.active = true;
      }
      smoothScrollRef.current.target = clamp(smoothScrollRef.current.target + e.deltaY, 0, maxScroll);
    };

    const stopSmooth = () => {
      smoothScrollRef.current.active = false;
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('pointerdown', stopSmooth, { passive: true });
    window.addEventListener('keydown', stopSmooth, { passive: true });

    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('pointerdown', stopSmooth);
      window.removeEventListener('keydown', stopSmooth);
    };
  }, [bagOpen, customizingDrink, modalKind, reducedMotion]);

  const triggerInsideStep = useCallback(
    (nextStep: number) => {
      const targetAngle = INSIDE_STEPS[nextStep].angleDeg;
      setInsideStep(nextStep);

      if (reducedMotion) {
        flipTweenRef.current.active = false;
        flipTweenRef.current.currentAngle = targetAngle;
        setDisplayInsideStep(nextStep);
        return;
      }

      const cur = flipTweenRef.current.currentAngle;
      const diff = Math.abs(targetAngle - cur);
      const halfTurns = clamp(diff / 180, 0.4, 2);
      const dur = halfTurns * 720;

      flipTweenRef.current = {
        active: true,
        from: cur,
        to: targetAngle,
        start: performance.now(),
        dur,
        currentAngle: cur,
        textSwapped: false,
      };
    },
    [reducedMotion]
  );

  // Main WebGL + Scroll + Traveller + Storm + Reveal loop
  useEffect(() => {
    const canvas = canvasRef.current;
    let stage: CupStage | null = null;
    if (canvas && webglSupported) {
      try {
        stage = new CupStage(canvas);
        stageRef.current = stage;
      } catch {
        stage = null;
      }
    }

    const onResize = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      setIsPhone(vw < 820);
      setInsideScale(vw < 820 ? Math.min(vw / 390, vh / 780) : Math.min(vw / 1440, vh / 900));
      stage?.resize(vw, vh);
    };
    onResize();
    window.addEventListener('resize', onResize);

    let prevStep = 0;
    let lastTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const dt = Math.min(50, now - lastTime);
      lastTime = now;

      if (smoothScrollRef.current.active) {
        const { current, target } = smoothScrollRef.current;
        const next = current + (target - current) * (1 - Math.exp(-dt / 120));
        smoothScrollRef.current.current = next;
        window.scrollTo(0, next);
        if (Math.abs(target - next) < 0.5) {
          window.scrollTo(0, target);
          smoothScrollRef.current.active = false;
        }
      }

      const st = slideTweenRef.current;
      if (st.active) {
        const rawT = clamp((now - st.start) / st.dur);
        posRef.current = lerp(st.from, st.to, st.ease(rawT));
        if (!st.revealStarted && rawT >= 0.12) {
          st.revealStarted = true;
          const nextFlavour = mod(st.to, DRINKS.length);
          startColourReveal(DRINKS[nextFlavour].color);
          triggerTitleAndCounterSwap(nextFlavour, st.dir);
        }
        if (rawT >= 1) {
          posRef.current = st.to;
          st.active = false;
        }
      }

      const rev = revealTweenRef.current;
      if (rev.active && revealRef.current && heroRef.current) {
        const t = clamp((now - rev.start) / 420);
        const eased = glideEase(t);
        const rect = heroRef.current.getBoundingClientRect();
        const phone = window.innerWidth < 820;
        const u = phone
          ? Math.min(window.innerWidth / 560, rect.height / 980)
          : Math.min(window.innerWidth / 1440, rect.height / 900);
        const cx = rect.width / 2;
        const cy = phone ? rect.height * 0.4 : rect.height / 2 - 78 * u;
        const maxR =
          1.45 *
          Math.max(
            Math.hypot(cx, cy),
            Math.hypot(rect.width - cx, cy),
            Math.hypot(cx, rect.height - cy),
            Math.hypot(rect.width - cx, rect.height - cy)
          );
        const r = maxR * eased;
        const f = Math.max(60, 0.35 * r);
        const mask = `radial-gradient(circle at ${cx}px ${cy}px, #000 ${Math.max(0, r - f)}px, transparent ${r}px)`;
        revealRef.current.style.maskImage = mask;
        revealRef.current.style.webkitMaskImage = mask;

        if (t >= 1) {
          rev.active = false;
          document.documentElement.style.setProperty('--flav', rev.color);
          document.documentElement.style.setProperty('--rv', 'transparent');
          revealRef.current.style.maskImage = 'none';
          revealRef.current.style.webkitMaskImage = 'none';
        }
      }

      const ft = flipTweenRef.current;
      if (ft.active) {
        const t = clamp((now - ft.start) / ft.dur);
        ft.currentAngle = lerp(ft.from, ft.to, easeInOutSine(t));
        if (!ft.textSwapped && now - ft.start >= 0.38 * Math.min(ft.dur, 720)) {
          ft.textSwapped = true;
          const targetStep = INSIDE_STEPS.findIndex((s) => s.angleDeg === ft.to);
          if (targetStep !== -1) {
            setDisplayInsideStep(targetStep);
          }
        }
        if (t >= 1) {
          ft.currentAngle = ft.to;
          ft.active = false;
        }
      }

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const phone = vw < 820;
      const heroRect = heroRef.current?.getBoundingClientRect();
      const insideRect = insideRef.current?.getBoundingClientRect();
      const shopEl = document.getElementById('shop');
      const shopRect = shopEl?.getBoundingClientRect();
      const rangeEl = document.getElementById('range');
      const rangeRect = rangeEl?.getBoundingClientRect();
      const storyEl = document.getElementById('story');
      const storyRect = storyEl?.getBoundingClientRect();

      const threshold = vh * 0.35;
      let nextNav: NavSectionId = 'flavors';
      let nextTheme: NavTheme = 'default';
      if (storyRect && storyRect.top <= threshold) {
        nextNav = 'story';
        nextTheme = 'light';
      } else if (rangeRect && rangeRect.top <= threshold) {
        nextNav = 'range';
        nextTheme = 'dark';
      } else if (shopRect && shopRect.top <= threshold) {
        nextNav = 'shop';
        nextTheme = 'light';
      } else if (insideRect && insideRect.top <= threshold) {
        nextNav = 'inside';
        nextTheme = 'default';
      }
      if (nextNav !== activeNavRef.current) {
        activeNavRef.current = nextNav;
        setActiveNav(nextNav);
      }
      if (nextTheme !== navThemeRef.current) {
        navThemeRef.current = nextTheme;
        setNavTheme(nextTheme);
      }

      let q = 0;
      if (insideRect) {
        const intersects = insideRect.bottom > 0 && insideRect.top < vh;
        if (intersects !== insideVisibleRef.current) {
          insideVisibleRef.current = intersects;
          setInsideVisible(intersects);
        }

        if (inFrontRef.current) {
          let pinY = 0;
          if (insideRect.top > 0) pinY = insideRect.top;
          else if (insideRect.bottom < vh) pinY = insideRect.bottom - vh;
          inFrontRef.current.style.transform = `translateY(${pinY}px)`;
        }

        const p = clamp(-insideRect.top / Math.max(1, insideRect.height - vh));
        const step = Math.floor(Math.min(p, 0.759) / 0.19);
        if (step !== prevStep) {
          prevStep = step;
          triggerInsideStep(step);
        }

        q = clamp((p - 0.76) / 0.24);
        if (inDarkRef.current) {
          inDarkRef.current.style.opacity = `${clamp(3.5 * q) * 0.42}`;
        }
        const frontOpacity = `${1 - clamp(4 * q)}`;
        if (inHeadRef.current) inHeadRef.current.style.opacity = frontOpacity;
        if (inNumRef.current) inNumRef.current.style.opacity = frontOpacity;
        if (inCapRef.current) inCapRef.current.style.opacity = frontOpacity;

        if (!reducedMotion) {
          const R = 0.55 * Math.hypot(vw, vh);
          const baseSize = 0.085 * Math.min(vw, vh);
          STORM_SEEDS.forEach((seed, i) => {
            const el = stormRefs.current[i];
            if (!el) return;
            if (q <= 0 || q >= 1) {
              el.style.opacity = '0';
              return;
            }
            const s = clamp((q - 0.45 * seed.phase) / 0.55);
            if (s <= 0 || s >= 1) {
              el.style.opacity = '0';
              return;
            }
            const radius = (0.06 + Math.pow(s, 1.5) * 0.95) * R;
            const px = vw / 2 + Math.cos(seed.angle) * radius;
            const py = vh / 2 + Math.sin(seed.angle) * radius * 0.8;
            const sc = (0.2 + 1.7 * s) * seed.sizeFactor;
            const sizePx = baseSize;
            const op = Math.sin(Math.PI * s) * clamp(5 * q) * clamp(6 * (1 - q));

            el.style.width = `${sizePx}px`;
            el.style.height = `${sizePx}px`;
            el.style.transform = `translate3d(${px - sizePx / 2}px, ${py - sizePx / 2}px, 0) scale(${sc}) rotate(${seed.spin * s}deg)`;
            el.style.opacity = `${op}`;
          });
        }
      }

      const heroH = heroRect?.height || vh;
      const u = phone ? Math.min(vw / 560, heroH / 980) : Math.min(vw / 1440, heroH / 900);
      const spread = phone ? 1.02 : 1;
      const cx = vw / 2;
      const cy = (heroRect?.top ?? 0) + (phone ? heroH * 0.4 : heroH / 2 - 78 * u);

      const p1 = insideRect ? clamp(1 - insideRect.top / vh) : 0;
      const p3 = shopRect ? clamp((vh - shopRect.top) / (0.7 * vh)) : 0;

      if (
        phone &&
        p3 > 0 &&
        !phoneCardScrolledRef.current &&
        shopCardsRef.current &&
        activeCategoryRef.current === 'all'
      ) {
        phoneCardScrolledRef.current = true;
        const liveCard = shopCardsRef.current.children[selectedIdxRef.current] as
          | HTMLElement
          | undefined;
        liveCard?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }
      if (p3 === 0) {
        phoneCardScrolledRef.current = false;
      }

      if (stage) {
        const pos = posRef.current;
        const jT = Math.round(targetRef.current);
        const baseIdx = Math.floor(pos);
        const otherFade = 1 - clamp(1.6 * p1);

        for (let slot = 0; slot < 11; slot++) {
          const j = baseIdx - 5 + slot;
          const cup = stage.pool[slot];
          if (j === jT || otherFade <= 0.01) {
            cup.root.visible = false;
            continue;
          }
          const k = j - pos;
          const arc = computeArcSlot(k, u, spread);
          const floatB = reducedMotion ? 0 : Math.sin((now / 4600) * Math.PI * 2 + 1.37 * j);
          const yFloat = (0.5 * floatB + 0.5) * 9 * u;
          const rzFloat = 0.4 * floatB;

          stage.applyFlavour(cup, j);
          stage.placeCup(
            cup,
            {
              x: cx + arc.dx,
              y: cy + arc.dy - yFloat,
              h: arc.h,
              rz: arc.rz + rzFloat,
              ry: arc.ry,
              rx: 0,
              z: arc.z,
              op: arc.op * otherFade,
              sx: 1,
              sy: 1,
              shadow: 1,
            },
            j - jT
          );
        }

        const kT = jT - pos;
        const arcT = computeArcSlot(kT, u, spread);
        const floatBT = reducedMotion ? 0 : Math.sin((now / 4600) * Math.PI * 2 + 1.37 * jT);
        const stateA: CupScreenState = {
          x: cx + arcT.dx,
          y: cy + arcT.dy - (0.5 * floatBT + 0.5) * 9 * u,
          h: arcT.h,
          rz: arcT.rz + 0.4 * floatBT,
          ry: arcT.ry,
          rx: 0,
          z: arcT.z,
          op: arcT.op,
          sx: 1,
          sy: 1,
          shadow: 1,
        };

        const inBarRect = inBarRef.current?.getBoundingClientRect();
        const bob = reducedMotion ? 0 : Math.sin((now / 2600) * Math.PI * 2) * 6;
        const stormSpin = reducedMotion ? 0 : 720 * q;
        const stateB: CupScreenState = inBarRect
          ? {
              x: inBarRect.left + inBarRect.width / 2,
              y: inBarRect.top + inBarRect.height / 2 + bob,
              h: inBarRect.height,
              rz: 14,
              ry: ft.currentAngle + stormSpin,
              rx: 0,
              z: 0,
              op: 1,
              sx: 1,
              sy: 1,
              shadow: 1,
            }
          : stateA;

        const isAllCategory = activeCategoryRef.current === 'all';
        const livePk = isAllCategory ? pkRefs.current[selectedIdxRef.current] : null;
        const pkRect = livePk?.getBoundingClientRect();
        const wholeTurns = Math.round(stateB.ry / 360) * 360;
        const { tx, ty, pokeStart } = liveTiltRef.current;

        let pokeSx = 1;
        let pokeSy = 1;
        if (pokeStart > 0) {
          const pt = (now - pokeStart) / 500;
          if (pt >= 1) {
            liveTiltRef.current.pokeStart = 0;
          } else if (pt < 0.3) {
            const k = pt / 0.3;
            pokeSx = lerp(1, 1.06, k);
            pokeSy = lerp(1, 0.93, k);
          } else if (pt < 0.6) {
            const k = (pt - 0.3) / 0.3;
            pokeSx = lerp(1.06, 0.97, k);
            pokeSy = lerp(0.93, 1.04, k);
          } else {
            const k = (pt - 0.6) / 0.4;
            pokeSx = lerp(0.97, 1, k);
            pokeSy = lerp(1.04, 1, k);
          }
        }

        const stateC: CupScreenState = pkRect
          ? {
              x: pkRect.left + pkRect.width / 2,
              y: pkRect.top + pkRect.height / 2,
              h: pkRect.height,
              rz: 0,
              ry: wholeTurns + tx * 14,
              rx: -ty * 14,
              z: 30,
              op: 1,
              sx: pokeSx,
              sy: pokeSy,
              shadow: 0.7,
            }
          : { ...stateB, op: 0 };

        let finalState = stateA;
        if (p1 > 0) {
          const t1 = easeInOutSine(p1);
          finalState = {
            x: lerp(stateA.x, stateB.x, t1),
            y: lerp(stateA.y, stateB.y, t1),
            h: lerp(stateA.h, stateB.h, t1),
            rz: lerp(stateA.rz, stateB.rz, t1),
            ry: lerp(stateA.ry, stateB.ry, t1),
            rx: lerp(stateA.rx, stateB.rx, t1),
            z: lerp(stateA.z, stateB.z, t1),
            op: lerp(stateA.op, stateB.op, t1),
            sx: lerp(stateA.sx, stateB.sx, t1),
            sy: lerp(stateA.sy, stateB.sy, t1),
            shadow: lerp(stateA.shadow, stateB.shadow, t1),
          };
        }
        if (p3 > 0) {
          const t3 = easeInOutSine(p3);
          finalState = {
            x: lerp(finalState.x, stateC.x, t3),
            y: lerp(finalState.y, stateC.y, t3),
            h: lerp(finalState.h, stateC.h, t3),
            rz: lerp(finalState.rz, stateC.rz, t3),
            ry: lerp(finalState.ry, stateC.ry, t3),
            rx: lerp(finalState.rx, stateC.rx, t3),
            z: lerp(finalState.z, stateC.z, t3),
            op: lerp(finalState.op, stateC.op, t3),
            sx: lerp(finalState.sx, stateC.sx, t3),
            sy: lerp(finalState.sy, stateC.sy, t3),
            shadow: lerp(finalState.shadow, stateC.shadow, t3),
          };
        }

        stage.applyFlavour(stage.traveller, selectedIdxRef.current);
        stage.placeCup(stage.traveller, finalState);
        stage.render();
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      stage?.dispose();
      stageRef.current = null;
    };
  }, [reducedMotion, startColourReveal, triggerInsideStep, triggerTitleAndCounterSwap, webglSupported]);

  const handleArcPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    lastInteractionRef.current = performance.now();
    dragRef.current = {
      down: true,
      dragging: false,
      startX: e.clientX,
      pos0: posRef.current,
      lastX: e.clientX,
      lastTime: performance.now(),
      velocity: 0,
      pointerId: e.pointerId,
    };
  };

  const handleArcPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d.down) {
      if (stageRef.current) {
        const hit = stageRef.current.raycastHeroCup(e.clientX, e.clientY);
        setHoverCup(hit !== null);
      }
      return;
    }

    lastInteractionRef.current = performance.now();
    const dx = e.clientX - d.startX;
    if (!d.dragging && Math.abs(dx) > 6) {
      d.dragging = true;
      slideTweenRef.current.active = false;
      document.body.classList.add('dragging');
      e.currentTarget.setPointerCapture(e.pointerId);
    }

    if (d.dragging) {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const phone = vw < 820;
      const u = phone ? Math.min(vw / 560, vh / 980) : Math.min(vw / 1440, vh / 900);
      const spread = phone ? 1.02 : 1;
      const slotPx = Math.max(40, 245 * u * spread);

      posRef.current = d.pos0 - dx / slotPx;

      const now = performance.now();
      const dt = Math.max(1, now - d.lastTime);
      const instV = -(e.clientX - d.lastX) / slotPx / dt;
      d.velocity = lerp(d.velocity, instV, 0.4);
      d.lastX = e.clientX;
      d.lastTime = now;
    }
  };

  const finishArcDrag = (e: React.PointerEvent<HTMLDivElement>, isCancel = false) => {
    const d = dragRef.current;
    if (!d.down) return;
    d.down = false;
    document.body.classList.remove('dragging');
    if (e.currentTarget.hasPointerCapture(d.pointerId)) {
      e.currentTarget.releasePointerCapture(d.pointerId);
    }

    if (d.dragging) {
      d.dragging = false;
      const pos = posRef.current;
      if (isCancel && Math.abs(pos - Math.round(pos)) < 0.02) return;
      const snapTo = Math.round(pos + clamp(d.velocity * 220, -2, 2));
      goTo(snapTo);
      return;
    }

    if (!isCancel && stageRef.current) {
      const k = stageRef.current.raycastHeroCup(e.clientX, e.clientY);
      if (k !== null && k !== 0) {
        goTo(targetRef.current + k);
      }
    }
  };

  const scrollToSection = (id: NavSectionId) => {
    const el = document.getElementById(id);
    if (!el) return;
    smoothScrollRef.current.active = false;
    el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const scrollToInsideStep = (stepIdx: number) => {
    const el = insideRef.current;
    if (!el) return;
    smoothScrollRef.current.active = false;
    const rect = el.getBoundingClientRect();
    const docTop = window.scrollY + rect.top;
    const maxScroll = el.offsetHeight - window.innerHeight;
    const stepP = stepIdx * 0.19 + 0.095;
    window.scrollTo({
      top: docTop + stepP * maxScroll,
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  };

  const handleBasketLand = useCallback(() => {
    setBasketBumpKey((k) => k + 1);
  }, []);

  const addBagItem = useCallback((newItem: CartItem) => {
    setCartItems((prev) => {
      const existing = prev.find((i) => i.id === newItem.id);
      if (existing) {
        return prev.map((i) =>
          i.id === newItem.id ? { ...i, quantity: i.quantity + newItem.quantity } : i
        );
      }
      return [...prev, newItem];
    });
    setBasketBumpKey((k) => k + 1);
  }, []);

  const handleAddSingle = useCallback(
    (drinkIdx: number) => {
      const d = DRINKS[drinkIdx];
      addBagItem({
        id: `${d.id}__regular__regular-ice__50__default`,
        kind: 'single',
        drinkId: d.id,
        name: d.name,
        image: d.image,
        sizeLabel: 'Regular (16 oz)',
        customizationSummary: 'Regular Ice · 50% sweet · Default Milk',
        unitPrice: d.samplePrice,
        quantity: 1,
      });
    },
    [addBagItem]
  );

  const handleAddBundle = useCallback(
    (drinkIndices: number[]) => {
      const sortedKey = [...drinkIndices].sort().join('-');
      const names = drinkIndices.map((i) => DRINKS[i].name).join(' + ');
      const regularSum = +drinkIndices
        .reduce((sum, idx) => sum + DRINKS[idx].samplePrice, 0)
        .toFixed(2);
      addBagItem({
        id: `bundle__${sortedKey}`,
        kind: 'bundle',
        name: '3-Drink Café Bundle',
        image: DRINKS[drinkIndices[0]].image,
        sizeLabel: '3 × 16 oz Regular',
        customizationSummary: names,
        unitPrice: BUNDLE_SAMPLE_PRICE,
        quantity: 1,
        bundleRegularSum: regularSum,
      });
    },
    [addBagItem]
  );

  const handleUpdateQty = useCallback((id: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const handleRemoveItem = useCallback((id: string) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const activeDrink = DRINKS[selectedIdx];
  const displayedStepObj = INSIDE_STEPS[displayInsideStep];
  const displayedHeadline =
    displayInsideStep === 3 ? activeDrink.lines : INSIDE_HEADLINES[displayInsideStep];
  const isLongStepWord =
    displayInsideStep === 3 && activeDrink.lines.some((w) => w.length > 9);

  return (
    <>
      {appMode === 'ops' && (
        <CafeOpsShell
          activeTab={opsTab}
          onSelectTab={(tab) => {
            setOpsTab(tab);
            if (tab !== 'pos') setPosInitialTable(undefined);
          }}
          onExitToStorefront={() => setAppMode('storefront')}
          onResetDemoShift={cafeOps.resetDemoShift}
          searchQuery={opsSearch}
          onSearchChange={setOpsSearch}
          opsState={cafeOps.state}
        >
          {opsTab === 'queue' && (
            <KitchenQueueView
              orders={cafeOps.state.orders}
              searchQuery={opsSearch}
              onAdvanceOrder={cafeOps.advanceOrder}
              onGoToPos={() => setOpsTab('pos')}
            />
          )}
          {opsTab === 'pos' && (
            <PosRegisterView
              tables={cafeOps.state.tables}
              unavailableDrinkIds={cafeOps.state.unavailableDrinkIds}
              searchQuery={opsSearch}
              initialTableId={posInitialTable}
              onPlaceOrder={cafeOps.placeOrder}
              onGoToQueue={() => setOpsTab('queue')}
            />
          )}
          {opsTab === 'tables' && (
            <TablesPickupView
              tables={cafeOps.state.tables}
              orders={cafeOps.state.orders}
              onSetTableStatus={cafeOps.setTableStatus}
              onAdvanceOrder={cafeOps.advanceOrder}
              onStartOrderForTable={(tId) => {
                setPosInitialTable(tId);
                setOpsTab('pos');
              }}
            />
          )}
          {opsTab === 'inventory' && (
            <InventoryMenuView
              ingredients={cafeOps.state.ingredients}
              unavailableDrinkIds={cafeOps.state.unavailableDrinkIds}
              searchQuery={opsSearch}
              onRestockIngredient={cafeOps.restockIngredient}
              onToggleDrinkAvailability={cafeOps.toggleDrinkAvailability}
            />
          )}
          {opsTab === 'analytics' && (
            <AnalyticsView
              orders={cafeOps.state.orders}
              shiftLabel={cafeOps.state.shiftLabel}
            />
          )}
        </CafeOpsShell>
      )}

      <div style={{ display: appMode === 'ops' ? 'none' : undefined }}>
      {webglSupported ? (
        <canvas id="gl" ref={canvasRef} aria-hidden="true" />
      ) : (
        <div className="gl-fallback" aria-hidden="true">
          <img src={activeDrink.image} alt={activeDrink.name} className="gl-fallback-cup" />
        </div>
      )}

      <IntroOverlay reducedMotion={reducedMotion} onComplete={handleIntroComplete} />

      <NavBar
        entered={entered}
        theme={navTheme}
        activeSection={activeNav}
        cartCount={totalCartCount}
        activeOpsCount={activeOpsCount}
        basketBumpKey={basketBumpKey}
        basketRef={basketRef}
        onNavigate={scrollToSection}
        onOpenPromo={() => setModalKind('promo')}
        onOpenBasket={() => setBagOpen(true)}
        onOpenFirstDibs={() => setModalKind('first-dibs')}
        onOpenCafeOps={() => setAppMode('ops')}
      />

      <main>
        {/* Section 1 — Hero Flavour Carousel */}
        <section id="flavors" ref={heroRef} className="hero" aria-label="Drink flavours carousel">
          <div ref={revealRef} className="reveal" aria-hidden="true" />
          <div className={`rings ${entered ? 'entered' : ''}`} aria-hidden="true" />

          <div className="bits" aria-hidden="true">
            {HERO_BITS.map((b, i) => {
              if (isPhone && (i === 1 || i === 3 || i === 4)) return null;
              const sizeScale = isPhone ? 1.3 : 1;
              return (
                <img
                  key={i}
                  src={getIngredientSpriteUrl(DRINKS[b.flavourIdx].ingredientKind)}
                  alt=""
                  className={`bit ${entered ? 'entered' : ''}`}
                  style={
                    {
                      left: `${b.xPct * 100}%`,
                      top: `${b.yPct * 100}%`,
                      width: `calc(${b.sizeU * sizeScale} * var(--u))`,
                      height: `calc(${b.sizeU * sizeScale} * var(--u))`,
                      '--rot': `${b.rotDeg}deg`,
                      '--dx': `${b.dx}px`,
                      '--dy': `${b.dy}px`,
                      '--dr': `${b.dr}deg`,
                      '--dur': `${b.dur}ms`,
                      '--delay': `${b.delay}ms`,
                    } as React.CSSProperties
                  }
                />
              );
            })}
          </div>

          <div
            className={`arc ${hoverCup ? 'pointer-cup' : ''}`}
            onPointerDown={handleArcPointerDown}
            onPointerMove={handleArcPointerMove}
            onPointerUp={(e) => finishArcDrag(e, false)}
            onPointerCancel={(e) => finishArcDrag(e, true)}
            aria-label="Drag or click a drink cup to switch flavours"
          />

          {/* Refined Editorial Drink Info & Hero CTAs */}
          <div className={`hero-editorial ${entered ? 'entered' : ''}`}>
            <div className="hero-price-pill">
              <span>${activeDrink.samplePrice.toFixed(2)}</span>
              <span aria-hidden="true">·</span>
              <span>16 oz Iced Pour</span>
            </div>
            <p className="hero-tagline">{activeDrink.tagline}</p>
            <div className="hero-ctas">
              <button
                type="button"
                className="hero-cta-primary"
                onClick={() => scrollToSection('shop')}
              >
                EXPLORE OUR MENU
              </button>
              <button
                type="button"
                className="hero-cta-secondary"
                onClick={() => scrollToSection('story')}
              >
                DISCOVER OUR STORY
              </button>
            </div>
          </div>

          <h1
            id="title"
            ref={titleRef}
            className="hero-title disp"
            style={{ fontSize: `${titleFontPx}px` }}
            aria-live="polite"
          >
            {displayTitleWords.map((word, wi) => (
              <span key={`${word}-${wi}`} className="hero-word">
                {word.split('').map((ch, ci) => (
                  <span key={ci} className="hero-char">
                    {ch}
                  </span>
                ))}
              </span>
            ))}
          </h1>

          <div
            id="count"
            ref={counterRef}
            className={`hero-counter disp ${entered ? 'entered' : ''}`}
            aria-hidden="true"
          >
            {displayCounter}
          </div>

          <button
            id="play"
            type="button"
            className={`hero-next ${entered ? 'entered' : ''}`}
            onClick={() => goTo(targetRef.current + 1, 1)}
            aria-label="Next flavour"
          >
            <ArrowRight strokeWidth={1.9} />
          </button>

          <button
            id="auto"
            type="button"
            className={`hero-auto ${entered ? 'entered' : ''}`}
            aria-pressed={autoplay}
            onClick={() => {
              lastInteractionRef.current = performance.now();
              setAutoplay((a) => !a);
            }}
          >
            <span className="auto-ring" aria-hidden="true">
              {autoplay ? <Pause size={11} /> : <Play size={11} />}
            </span>
            <span className="auto-label">AUTOPLAY</span>
          </button>
        </section>

        {/* Section 2 — Pinned "Inside" */}
        <section id="inside" ref={insideRef} className="inside" aria-label="Inside each drink">
          <div className="pin">
            <div ref={inDarkRef} className="in-dark" aria-hidden="true" />
            <div
              className={`in-frame ${isPhone ? 'in-frame-phone' : ''}`}
              style={{ transform: `translate(-50%, -50%) scale(${insideScale})` }}
            >
              <div ref={inNumRef} className="in-num disp" aria-hidden="true">
                {displayedStepObj.num}
              </div>
              <div id="inBar" ref={inBarRef} className="in-bar-box" aria-hidden="true" />
            </div>
          </div>
        </section>

        <div
          id="inFront"
          ref={inFrontRef}
          style={{ visibility: insideVisible ? 'visible' : 'hidden' }}
        >
          <div
            className={`in-frame ${isPhone ? 'in-frame-phone' : ''}`}
            style={{ transform: `translate(-50%, -50%) scale(${insideScale})` }}
          >
            <h2
              ref={inHeadRef}
              className="in-head disp"
              style={isLongStepWord ? { fontSize: isPhone ? '30px' : '64px' } : undefined}
            >
              {displayedHeadline.map((line, i) => (
                <span key={i}>
                  {line}
                  {i < displayedHeadline.length - 1 && <br />}
                </span>
              ))}
            </h2>

            <div className="in-icons" role="tablist" aria-label="Drink craft steps">
              {[
                { Icon: Coffee, label: 'Freshly poured' },
                { Icon: Layers, label: 'Layered to order' },
                { Icon: Heart, label: 'Poured over ice' },
                { Icon: Zap, label: activeDrink.name },
              ].map(({ Icon, label }, idx) => (
                <button
                  key={idx}
                  type="button"
                  role="tab"
                  aria-selected={insideStep === idx}
                  aria-label={`Step 0${idx + 1}: ${label}`}
                  className={`in-icon-btn ${insideStep === idx ? 'active' : ''}`}
                  onClick={() => scrollToInsideStep(idx)}
                >
                  <Icon size={26} strokeWidth={1.75} />
                </button>
              ))}
            </div>

            <p ref={inCapRef} className="in-cap">
              {displayedStepObj.captionLines[0]}
              <br />
              {displayedStepObj.captionLines[1]}
            </p>
          </div>

          <div className="storm-layer" aria-hidden="true">
            {STORM_SEEDS.map((seed, i) => {
              const kind = seed.useSelected
                ? activeDrink.ingredientKind
                : DRINKS[seed.fallbackFlavour].ingredientKind;
              return (
                <img
                  key={i}
                  ref={(el) => {
                    stormRefs.current[i] = el;
                  }}
                  src={getIngredientSpriteUrl(kind)}
                  alt=""
                  className="storm-piece"
                  style={{ opacity: 0 }}
                />
              );
            })}
          </div>
        </div>

        {/* Section 3 — Digital Menu & Shop */}
        <ShopSection
          selectedIdx={selectedIdx}
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
          reducedMotion={reducedMotion}
          basketRef={basketRef}
          pkRefs={pkRefs}
          cardsRef={shopCardsRef}
          liveTiltRef={liveTiltRef}
          onAddSingle={handleAddSingle}
          onOpenCustomize={setCustomizingDrink}
          onBasketLand={handleBasketLand}
        />

        {/* Section 4 — Build Your 3 Drinks */}
        <BundleSection
          selectedIdx={selectedIdx}
          reducedMotion={reducedMotion}
          basketRef={basketRef}
          onAddBundle={handleAddBundle}
          onBasketLand={handleBasketLand}
        />

        {/* Section 5 & 6 — Brand Story & Café Info */}
        <StoryAndInfoSection />
      </main>

      <DrinkDetailModal
        drink={customizingDrink}
        onClose={() => setCustomizingDrink(null)}
        onAddToBag={addBagItem}
      />

      <BagDrawer
        open={bagOpen}
        items={cartItems}
        tables={cafeOps.state.tables}
        onClose={() => setBagOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearBag={() => setCartItems([])}
        onSubmitOrder={({ channel, tableId, customerName, note }) => {
          const order = cafeOps.placeOrder({
            channel,
            tableId,
            customerName,
            note,
            items: cartItemsToOrderLines(cartItems),
          });
          if (order) {
            setCartItems([]);
          }
          return order;
        }}
        onOpenCafeOps={() => {
          setOpsTab('queue');
          setAppMode('ops');
        }}
      />

      {modalKind && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setModalKind(null)}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <h3 className="modal-title disp">
                {modalKind === 'promo'
                  ? `SAVE $${BUNDLE_SAMPLE_SAVINGS.toFixed(2)}+`
                  : 'FIRST DIBS'}
              </h3>
              <button
                type="button"
                className="modal-close"
                onClick={() => setModalKind(null)}
                aria-label="Close dialog"
              >
                <X size={16} />
              </button>
            </div>
            <div className="modal-body">
              {modalKind === 'promo' ? (
                <p>
                  Build any 3-drink bundle in the Bundle section for a sample price of $
                  {BUNDLE_SAMPLE_PRICE.toFixed(2)} (demo pricing only).
                </p>
              ) : (
                <p>
                  SIP &amp; SWIRL is an interactive specialty café prototype. All prices,
                  customizations, and business details are configurable demonstration data.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
      </div>
    </>
  );
}

export default App;
