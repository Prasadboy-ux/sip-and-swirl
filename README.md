# SIP & SWIRL — Café Storefront & POS System (Demo)

> **Interactive Café Website Dummy** featuring a 3D animated café landing page paired with a full-featured **Café Ops Console (POS & Kitchen Management System)** — crafted with a focus on tactile UI/UX, smooth motion, and clean component architecture.

All menu items, prices, stock counts, and orders are **demonstration data** with no live payment gateway or backend dispatch.

---

## ✨ Key Highlights

### 1. Interactive Café Landing Page (Storefront UI/UX)
- **3D WebGL Takeaway Cup Stage (`src/three/CupStage.ts`)**: Reusable Three.js cup model with flavour-specific liquid gradients, caramel/matcha/chocolate swirls, custom straws, and a graceful non-WebGL fallback.
- **Arc Carousel & Flavour Theming (`src/utils/arcLayout.ts`)**: Interactive 5-drink arc showcase powered by GSAP & ScrollTrigger with dynamic CSS accent variables (`--flav`) that shift the page palette per drink.
- **5 Signature Demo Drinks (`src/data/drinks.ts`)**:
  1. **Iced Caramel Latte** (`#d1ad6c`) — *Best Seller*
  2. **Iced Coffee** (`#b79474`)
  3. **Matcha Latte**
  4. **Strawberry Matcha**
  5. **Chocolate Mocha**
- **Drink Customization Modal & Bag Drawer**: Configure **Size** (`Regular 16 oz` / `Large 20 oz`), **Milk** (`Default`, `Oat`, `Soy`, `Almond`), **Ice**, and **Sweetness** (`0%–100%`), persist items in `localStorage`, and hand off orders directly into the POS queue.
- **Bundle & Brand Story Sections**: Curated bundle pricing, brand pillars, and configurable café hours/info (`src/data/cafeConfig.ts`).

### 2. Integrated Café Ops Console / POS System (`src/components/ops/`)
Switch seamlessly from the storefront navbar into the **Café Ops Console**, a responsive operational workspace with 5 live views:
- **Barista Queue (`KitchenQueueView.tsx`)**: Real-time ticket board tracking orders from `queued` → `preparing` → `ready`.
- **POS Register (`PosRegisterView.tsx`)**: Counter & dine-in order entry with category tabs, instant search, drink modifier pills, table assignment, and live ticket totals.
- **Tables & Pickup (`TablesPickupView.tsx`)**: Visual floor table status (`available` / occupied) and pickup counter management.
- **Menu & Stock (`InventoryMenuView.tsx`)**: Ingredient inventory tracking, low-stock threshold badges, and one-click drink availability toggles.
- **Shift Analytics (`AnalyticsView.tsx`)**: Shift revenue, ticket volume, and operational metrics.

---

## 🎨 Design System & Feature Code Snippets

### Warm Café & Ops Design Tokens (`src/styles/main.css` & `src/styles/cafeOps.css`)
The UI pairs a warm cream-and-espresso storefront palette with crisp, high-contrast operational tokens for the POS console:

```css
/* Storefront Tokens (src/styles/main.css) */
:root {
  --ink: #1c1a1f;
  --cream: #f0e8e0;
  --dark: #191a1e;
  --flav: #b79474;
  --ease: cubic-bezier(0.22, 0.8, 0.24, 1);
  --u: min(calc(100vw / 1440), calc(100vh / 900));
}

/* POS & Ops Console Tokens (src/styles/cafeOps.css) */
:root {
  --ops-bg: #f0e8e0;
  --ops-surface: #f8f4ef;
  --ops-card: #ffffff;
  --ops-ink: #1c1a1f;
  --ops-accent: #7b4b2a;
  --ops-green: #2d6a4f;
  --ops-amber: #b45309;
  --ops-red: #b91c1c;
}
```

### Arc Carousel Slot Interpolation (`src/utils/arcLayout.ts`)
Each drink in the hero showcase is positioned along a 3D-inspired curved arc with smooth depth (`z`), rotation (`rz`, `ry`), and edge opacity fade:

```ts
const ARC_TABLE = [
  { dx: 0, dy: 0, h: 430, rz: 0, ry: 0 },
  { dx: 245, dy: 24, h: 330, rz: 4, ry: 16 },
  { dx: 452, dy: 44, h: 312, rz: 8, ry: 26 },
  { dx: 660, dy: 80, h: 296, rz: 12, ry: 34 },
  { dx: 860, dy: 118, h: 280, rz: 15, ry: 40 },
] as const;

export function computeArcSlot(k: number, u: number, spread = 1): ArcSlotState {
  const absK = Math.min(Math.abs(k), 4);
  const sign = k < 0 ? -1 : k > 0 ? 1 : 0;
  const lo = Math.floor(absK);
  const hi = Math.min(lo + 1, 4);
  const frac = absK - lo;

  const a = ARC_TABLE[lo];
  const b = ARC_TABLE[hi];

  return {
    dx: lerp(a.dx, b.dx, frac) * sign * u * spread,
    dy: lerp(a.dy, b.dy, frac) * u,
    h: lerp(a.h, b.h, frac) * u,
    rz: lerp(a.rz, b.rz, frac) * sign,
    ry: lerp(a.ry, b.ry, frac) * sign,
    z: -absK * 34 * u,
    op: absK > 3.3 ? 1 - clamp((absK - 3.3) / 0.6) : 1,
  };
}
```

### Centralized Drink & Modifier Data (`src/data/drinks.ts`)
Menu categories, sizes, milk upgrades, and per-drink 3D material palettes live in a single typed module:

```ts
export const DRINK_SIZES: DrinkSizeOption[] = [
  { id: 'regular', label: 'Regular', oz: '16 oz', priceDelta: 0 },
  { id: 'large', label: 'Large', oz: '20 oz', priceDelta: 0.75 },
];

export const MILK_OPTIONS: CustomizationOption[] = [
  { id: 'default', label: 'Default Milk', priceDelta: 0 },
  { id: 'oat', label: 'Oat Milk', priceDelta: 0.6 },
  { id: 'soy', label: 'Soy Milk', priceDelta: 0.5 },
  { id: 'almond', label: 'Almond Milk', priceDelta: 0.6 },
];
```

### Café Ops Shell Navigation & Live Badges (`src/components/ops/CafeOpsShell.tsx`)
The POS shell computes real-time operational badges (active queue tickets, occupied tables, and low-stock alerts) directly from state:

```tsx
const activeQueueCount = opsState.orders.filter((o) =>
  ['queued', 'preparing', 'ready'].includes(o.status)
).length;
const occupiedTablesCount = opsState.tables.filter((t) => t.status !== 'available').length;
const lowStockCount =
  opsState.ingredients.filter((i) => i.current <= i.lowThreshold).length +
  opsState.unavailableDrinkIds.length;
```

---

## 🛠️ Tech Stack

- **Framework**: React 19 + TypeScript 5.7
- **Build Tool**: Vite
- **3D & Motion**: Three.js (`three`), GSAP + ScrollTrigger (`gsap`)
- **Icons**: Lucide React (`lucide-react`)
- **Testing**: Vitest (`vitest`)

---

## 📁 Project Structure

```text
sip-and-swirl/
├── assets/                     # Reference drink imagery
├── src/
│   ├── components/             # Storefront UI (NavBar, BagDrawer, DrinkDetailModal, etc.)
│   │   └── ops/                # Café Ops Console (POS, Barista Queue, Tables, Inventory, Analytics)
│   ├── data/                   # Demo drinks, Café info, Ops seed data
│   ├── styles/                 # main.css (storefront) & cafeOps.css (POS console)
│   ├── three/                  # Three.js 3D cup builder, textures & stage
│   ├── types/                  # TypeScript types for cart & Café Ops
│   └── utils/                  # Arc layout math, GSAP helpers, ops state hook & tests
├── index.html
└── package.json
```

---

## 🚀 Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Typecheck & build for production
npm run build

# Run unit tests
npm test
```
