import { DRINKS } from './drinks';
import { computeOrderTotals, type CafeOpsState, type CafeOrder, type CafeTable, type IngredientStock } from '../types/cafeOps';

const byId = (id: string) => DRINKS.find((d) => d.id === id) ?? DRINKS[0];

function makeSeedOrder(
  partial: Omit<CafeOrder, 'subtotal' | 'tax' | 'total'>
): CafeOrder {
  const totals = computeOrderTotals(partial.items);
  return { ...partial, ...totals };
}

export function createInitialCafeOpsState(now: number = Date.now()): CafeOpsState {
  const caramel = byId('caramel-latte');
  const coffee = byId('iced-coffee');
  const matcha = byId('matcha-latte');
  const strawberry = byId('strawberry-matcha');
  const mocha = byId('chocolate-mocha');

  const orders: CafeOrder[] = [
    makeSeedOrder({
      id: 'ord-105',
      ticketNumber: 'SS-105',
      channel: 'dine-in',
      tableId: 'T2',
      customerName: 'Elena R.',
      note: 'Extra swirl on top',
      status: 'queued',
      createdAt: now - 105_000,
      items: [
        {
          id: 'line-105-1',
          drinkId: strawberry.id,
          name: strawberry.name,
          image: strawberry.image,
          sizeLabel: 'Large (20 oz)',
          customizationSummary: 'Oat Milk · Less Ice · 75% Sweet',
          unitPrice: strawberry.samplePrice + 0.75 + 0.6,
          quantity: 1,
        },
        {
          id: 'line-105-2',
          drinkId: caramel.id,
          name: caramel.name,
          image: caramel.image,
          sizeLabel: 'Regular (16 oz)',
          customizationSummary: 'Default Milk · Regular Ice · 100% Sweet',
          unitPrice: caramel.samplePrice,
          quantity: 1,
        },
      ],
    }),
    makeSeedOrder({
      id: 'ord-104',
      ticketNumber: 'SS-104',
      channel: 'pickup',
      customerName: 'Marcus K.',
      status: 'preparing',
      createdAt: now - 230_000,
      startedAt: now - 120_000,
      items: [
        {
          id: 'line-104-1',
          drinkId: matcha.id,
          name: matcha.name,
          image: matcha.image,
          sizeLabel: 'Large (20 oz)',
          customizationSummary: 'Oat Milk · Less Ice · 50% Sweet',
          unitPrice: matcha.samplePrice + 0.75 + 0.6,
          quantity: 2,
        },
      ],
    }),
    makeSeedOrder({
      id: 'ord-103',
      ticketNumber: 'SS-103',
      channel: 'dine-in',
      tableId: 'T4',
      customerName: 'Sora T.',
      status: 'ready',
      createdAt: now - 390_000,
      startedAt: now - 310_000,
      readyAt: now - 45_000,
      items: [
        {
          id: 'line-103-1',
          drinkId: coffee.id,
          name: coffee.name,
          image: coffee.image,
          sizeLabel: 'Regular (16 oz)',
          customizationSummary: 'Default Milk · Regular Ice · 25% Sweet',
          unitPrice: coffee.samplePrice,
          quantity: 1,
        },
      ],
    }),
    makeSeedOrder({
      id: 'ord-102',
      ticketNumber: 'SS-102',
      channel: 'pickup',
      customerName: 'Devon P.',
      status: 'completed',
      createdAt: now - 1_400_000,
      startedAt: now - 1_320_000,
      readyAt: now - 1_180_000,
      completedAt: now - 1_100_000,
      items: [
        {
          id: 'line-102-1',
          drinkId: mocha.id,
          name: mocha.name,
          image: mocha.image,
          sizeLabel: 'Large (20 oz)',
          customizationSummary: 'Almond Milk · Regular Ice · 75% Sweet',
          unitPrice: mocha.samplePrice + 0.75 + 0.6,
          quantity: 1,
        },
      ],
    }),
    makeSeedOrder({
      id: 'ord-101',
      ticketNumber: 'SS-101',
      channel: 'dine-in',
      tableId: 'T1',
      customerName: 'Priya N.',
      status: 'completed',
      createdAt: now - 2_600_000,
      startedAt: now - 2_510_000,
      readyAt: now - 2_360_000,
      completedAt: now - 2_250_000,
      items: [
        {
          id: 'line-101-1',
          drinkId: caramel.id,
          name: caramel.name,
          image: caramel.image,
          sizeLabel: 'Regular (16 oz)',
          customizationSummary: 'Oat Milk · Less Ice · 75% Sweet',
          unitPrice: caramel.samplePrice + 0.6,
          quantity: 2,
        },
        {
          id: 'line-101-2',
          drinkId: strawberry.id,
          name: strawberry.name,
          image: strawberry.image,
          sizeLabel: 'Regular (16 oz)',
          customizationSummary: 'Default Milk · Regular Ice · 100% Sweet',
          unitPrice: strawberry.samplePrice,
          quantity: 1,
        },
      ],
    }),
  ];

  const tables: CafeTable[] = [
    { id: 'T1', label: 'Table 01', seats: 2, zone: 'Window', status: 'available' },
    {
      id: 'T2',
      label: 'Table 02',
      seats: 2,
      zone: 'Window',
      status: 'occupied',
      activeOrderId: 'ord-105',
      guestName: 'Elena R.',
      seatedAt: now - 140_000,
    },
    { id: 'T3', label: 'Table 03', seats: 4, zone: 'Bar', status: 'available' },
    {
      id: 'T4',
      label: 'Table 04',
      seats: 2,
      zone: 'Bar',
      status: 'ready-to-serve',
      activeOrderId: 'ord-103',
      guestName: 'Sora T.',
      seatedAt: now - 420_000,
    },
    { id: 'T5', label: 'Table 05', seats: 4, zone: 'Lounge', status: 'available' },
    { id: 'T6', label: 'Table 06', seats: 6, zone: 'Lounge', status: 'needs-clear' },
    { id: 'T7', label: 'Table 07', seats: 2, zone: 'Patio', status: 'available' },
    { id: 'T8', label: 'Table 08', seats: 4, zone: 'Patio', status: 'available' },
  ];

  const ingredients: IngredientStock[] = [
    {
      id: 'ing-espresso',
      name: 'House Espresso Beans',
      category: 'Coffee & Tea',
      unit: 'g',
      current: 1850,
      capacity: 2500,
      lowThreshold: 500,
    },
    {
      id: 'ing-matcha',
      name: 'Ceremonial Uji Matcha',
      category: 'Coffee & Tea',
      unit: 'g',
      current: 240,
      capacity: 1000,
      lowThreshold: 250,
    },
    {
      id: 'ing-oat',
      name: 'Barista Oat Milk',
      category: 'Dairy & Alt',
      unit: 'L',
      current: 7.5,
      capacity: 16,
      lowThreshold: 4,
    },
    {
      id: 'ing-whole',
      name: 'Chilled Whole Milk',
      category: 'Dairy & Alt',
      unit: 'L',
      current: 12,
      capacity: 18,
      lowThreshold: 4,
    },
    {
      id: 'ing-caramel',
      name: 'Salted Caramel Sauce',
      category: 'Syrups & Puree',
      unit: 'ml',
      current: 1100,
      capacity: 2000,
      lowThreshold: 400,
    },
    {
      id: 'ing-strawberry',
      name: 'Strawberry Compote',
      category: 'Syrups & Puree',
      unit: 'ml',
      current: 420,
      capacity: 1500,
      lowThreshold: 450,
    },
    {
      id: 'ing-chocolate',
      name: '70% Dark Chocolate Ganache',
      category: 'Syrups & Puree',
      unit: 'ml',
      current: 1350,
      capacity: 2000,
      lowThreshold: 400,
    },
    {
      id: 'ing-ice',
      name: 'Crystal Cube Ice',
      category: 'Prep',
      unit: 'kg',
      current: 24,
      capacity: 30,
      lowThreshold: 6,
    },
  ];

  return {
    orders,
    tables,
    ingredients,
    unavailableDrinkIds: [],
    nextTicketSeq: 106,
    shiftOpen: true,
    shiftLabel: 'Morning Bar Shift',
  };
}
