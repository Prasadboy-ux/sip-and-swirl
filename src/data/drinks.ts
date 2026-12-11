import caramelLatteImg from '../../assets/01-caramel-latte.png';
import icedCoffeeImg from '../../assets/02-iced-coffee.png';
import matchaLatteImg from '../../assets/03-matcha-latte.png';
import strawberryMatchaImg from '../../assets/04-strawberry-matcha.png';
import chocolateMochaImg from '../../assets/05-chocolate-mocha.png';

export type IngredientKind =
  | 'caramel'
  | 'coffee'
  | 'matcha'
  | 'strawberry'
  | 'chocolate';

export type MenuCategory = 'all' | 'coffee' | 'matcha' | 'chocolate' | 'fruit-special';

export interface MenuCategoryTab {
  id: MenuCategory;
  label: string;
}

export const MENU_CATEGORIES: MenuCategoryTab[] = [
  { id: 'all', label: 'All Drinks' },
  { id: 'coffee', label: 'Coffee' },
  { id: 'matcha', label: 'Matcha' },
  { id: 'chocolate', label: 'Chocolate' },
  { id: 'fruit-special', label: 'Fruit & Special' },
];

export interface DrinkSizeOption {
  id: 'regular' | 'large';
  label: string;
  oz: string;
  priceDelta: number;
}

export interface CustomizationOption {
  id: string;
  label: string;
  priceDelta: number;
}

export const DRINK_SIZES: DrinkSizeOption[] = [
  { id: 'regular', label: 'Regular', oz: '16 oz', priceDelta: 0 },
  { id: 'large', label: 'Large', oz: '20 oz', priceDelta: 0.75 },
];

export const ICE_OPTIONS: CustomizationOption[] = [
  { id: 'regular-ice', label: 'Regular Ice', priceDelta: 0 },
  { id: 'less-ice', label: 'Less Ice', priceDelta: 0 },
  { id: 'no-ice', label: 'No Ice', priceDelta: 0 },
];

export const SWEETNESS_OPTIONS: CustomizationOption[] = [
  { id: '0', label: '0%', priceDelta: 0 },
  { id: '25', label: '25%', priceDelta: 0 },
  { id: '50', label: '50%', priceDelta: 0 },
  { id: '75', label: '75%', priceDelta: 0 },
  { id: '100', label: '100%', priceDelta: 0 },
];

export const MILK_OPTIONS: CustomizationOption[] = [
  { id: 'default', label: 'Default Milk', priceDelta: 0 },
  { id: 'oat', label: 'Oat Milk', priceDelta: 0.6 },
  { id: 'soy', label: 'Soy Milk', priceDelta: 0.5 },
  { id: 'almond', label: 'Almond Milk', priceDelta: 0.6 },
];

export interface DrinkVisualSpec {
  baseHex: string;
  topHex: string;
  swirlHex: string;
  strawHex: string;
  labelAccent: string;
}

export interface Drink {
  id: string;
  name: string;
  lines: [string, string];
  counter: string;
  category: Exclude<MenuCategory, 'all'>;
  bestSeller?: boolean;
  tagline: string;
  description: string;
  color: string;
  image: string;
  ingredientKind: IngredientKind;
  /** Sample demo price in USD (clearly marked demo data) */
  samplePrice: number;
  servingSize: string;
  baseNote: string;
  prepNote: string;
  sweetness: string;
  ingredients: string;
  visual: DrinkVisualSpec;
}

/**
 * Demo product catalog for SIP & SWIRL.
 * All prices, customization deltas, and drink specs are demonstration data
 * and can be updated centrally in this file.
 */
export const DRINKS: Drink[] = [
  {
    id: 'caramel-latte',
    name: 'Iced Caramel Latte',
    lines: ['CARAMEL', 'LATTE'],
    counter: '01',
    category: 'coffee',
    bestSeller: true,
    tagline: 'Velvet espresso, cold milk, slow-simmered caramel.',
    description:
      'Double espresso layered over chilled milk with a buttery caramel swirl and crystal ice.',
    color: '#d1ad6c',
    image: caramelLatteImg,
    ingredientKind: 'caramel',
    samplePrice: 5.5,
    servingSize: '16 oz (473 ml)',
    baseNote: 'Double espresso + milk',
    prepNote: 'Caramel drizzle, over ice',
    sweetness: 'Rich & buttery',
    ingredients: 'Espresso, milk, caramel sauce, ice.',
    visual: {
      baseHex: '#f1e4d1',
      topHex: '#9c5620',
      swirlHex: '#d88228',
      strawHex: '#e3c79e',
      labelAccent: '#8c4b14',
    },
  },
  {
    id: 'iced-coffee',
    name: 'Iced Coffee',
    lines: ['ICED', 'COFFEE'],
    counter: '02',
    category: 'coffee',
    tagline: 'Crisp signature roast poured over crystal ice.',
    description:
      'Freshly pulled espresso balanced with cold milk for a clean, everyday iced coffee pour.',
    color: '#b79474',
    image: icedCoffeeImg,
    ingredientKind: 'coffee',
    samplePrice: 4.75,
    servingSize: '16 oz (473 ml)',
    baseNote: 'Espresso / brewed coffee',
    prepNote: 'Poured over crystal ice',
    sweetness: 'Clean & lightly creamy',
    ingredients: 'Espresso or brewed coffee, milk, ice.',
    visual: {
      baseHex: '#eadbc8',
      topHex: '#4f2c17',
      swirlHex: '#7d4b2a',
      strawHex: '#d8c3a5',
      labelAccent: '#4b2a17',
    },
  },
  {
    id: 'matcha-latte',
    name: 'Matcha Latte',
    lines: ['MATCHA', 'LATTE'],
    counter: '03',
    category: 'matcha',
    bestSeller: true,
    tagline: 'Hand-whisked matcha swirled into chilled milk.',
    description:
      'Vibrant green matcha whisked smooth and poured over cold milk and ice for a silky finish.',
    color: '#94bdb4',
    image: matchaLatteImg,
    ingredientKind: 'matcha',
    samplePrice: 5.75,
    servingSize: '16 oz (473 ml)',
    baseNote: 'Whisked matcha + milk',
    prepNote: 'Hand-whisked, over ice',
    sweetness: 'Earthy & velvety',
    ingredients: 'Matcha, milk, ice.',
    visual: {
      baseHex: '#eef0e1',
      topHex: '#4f7f22',
      swirlHex: '#75a638',
      strawHex: '#9ac063',
      labelAccent: '#365c16',
    },
  },
  {
    id: 'strawberry-matcha',
    name: 'Strawberry Matcha',
    lines: ['STRAWBERRY', 'MATCHA'],
    counter: '04',
    category: 'fruit-special',
    bestSeller: true,
    tagline: 'Three distinct layers of berry, milk, and matcha.',
    description:
      'Crushed strawberry layered beneath cold milk and crowned with freshly whisked matcha.',
    color: '#d396a7',
    image: strawberryMatchaImg,
    ingredientKind: 'strawberry',
    samplePrice: 6.25,
    servingSize: '16 oz (473 ml)',
    baseNote: 'Matcha + strawberry',
    prepNote: 'Triple-layered, over ice',
    sweetness: 'Bright & fruity',
    ingredients: 'Matcha, strawberry, milk, ice.',
    visual: {
      baseHex: '#d45a6e',
      topHex: '#568527',
      swirlHex: '#f5ece4',
      strawHex: '#e890a2',
      labelAccent: '#9e2c44',
    },
  },
  {
    id: 'chocolate-mocha',
    name: 'Chocolate Mocha',
    lines: ['CHOCOLATE', 'MOCHA'],
    counter: '05',
    category: 'chocolate',
    tagline: 'Bold espresso folded into dark cocoa and milk.',
    description:
      'Rich chocolate ganache and espresso poured over chilled milk and ice for a decadent mocha.',
    color: '#ab9ac4',
    image: chocolateMochaImg,
    ingredientKind: 'chocolate',
    samplePrice: 5.75,
    servingSize: '16 oz (473 ml)',
    baseNote: 'Espresso + chocolate',
    prepNote: 'Velvet chocolate swirl',
    sweetness: 'Deep & bittersweet',
    ingredients: 'Espresso, chocolate, milk, ice.',
    visual: {
      baseHex: '#dfc8b4',
      topHex: '#2f1911',
      swirlHex: '#5d3424',
      strawHex: '#b89f92',
      labelAccent: '#3d2219',
    },
  },
];

export const INITIAL_DRINK_INDEX = 1; // 02 — Iced Coffee

/** Sample 3-drink bundle demo pricing */
export const BUNDLE_SAMPLE_PRICE = 14.5;
export const BUNDLE_SAMPLE_SAVINGS = 1.5;

export interface InsideStep {
  num: string;
  headlineLines: string[];
  captionLines: string[];
  angleDeg: number;
}

export const INSIDE_STEPS: Omit<InsideStep, 'headlineLines'>[] = [
  {
    num: '01',
    captionLines: ['Espresso, matcha, milk.', 'Nothing artificial.'],
    angleDeg: 0,
  },
  {
    num: '02',
    captionLines: ['Chilled milk base.', 'Bold swirl on top.'],
    angleDeg: 180,
  },
  {
    num: '03',
    captionLines: ['Whisked & pulled fresh.', 'Sealed with a straw.'],
    angleDeg: 360,
  },
  {
    num: '04',
    captionLines: ['16 oz café pour.', 'Crafted fresh.'],
    angleDeg: 720,
  },
];

export const INSIDE_HEADLINES: string[][] = [
  ['FRESHLY', 'POURED'],
  ['LAYERED', 'TO ORDER'],
  ['POURED', 'OVER ICE'],
  [],
];
