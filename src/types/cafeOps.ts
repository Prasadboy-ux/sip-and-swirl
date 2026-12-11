import type { CartItem } from './cart';

export type OrderStatus = 'queued' | 'preparing' | 'ready' | 'completed' | 'cancelled';

export type OrderChannel = 'dine-in' | 'pickup' | 'storefront';

export type CafeOpsTab = 'queue' | 'pos' | 'tables' | 'inventory' | 'analytics';

export interface OrderLineItem {
  id: string;
  drinkId?: string;
  name: string;
  image: string;
  sizeLabel: string;
  customizationSummary: string;
  unitPrice: number;
  quantity: number;
}

export interface CafeOrder {
  id: string;
  ticketNumber: string;
  channel: OrderChannel;
  tableId?: string;
  customerName: string;
  note?: string;
  status: OrderStatus;
  items: OrderLineItem[];
  subtotal: number;
  tax: number;
  total: number;
  createdAt: number;
  startedAt?: number;
  readyAt?: number;
  completedAt?: number;
}

export type TableZone = 'Window' | 'Bar' | 'Lounge' | 'Patio';

export type TableStatus = 'available' | 'occupied' | 'ready-to-serve' | 'needs-clear';

export interface CafeTable {
  id: string;
  label: string;
  seats: number;
  zone: TableZone;
  status: TableStatus;
  activeOrderId?: string;
  guestName?: string;
  seatedAt?: number;
}

export interface IngredientStock {
  id: string;
  name: string;
  category: 'Coffee & Tea' | 'Dairy & Alt' | 'Syrups & Puree' | 'Prep';
  unit: string;
  current: number;
  capacity: number;
  lowThreshold: number;
}

export interface CafeOpsState {
  orders: CafeOrder[];
  tables: CafeTable[];
  ingredients: IngredientStock[];
  unavailableDrinkIds: string[];
  nextTicketSeq: number;
  shiftOpen: boolean;
  shiftLabel: string;
}

export const TAX_RATE = 0.08;

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; nextAction?: string; nextStatus?: OrderStatus }
> = {
  queued: { label: 'Queued', nextAction: 'Start Pour', nextStatus: 'preparing' },
  preparing: { label: 'Preparing', nextAction: 'Mark Ready', nextStatus: 'ready' },
  ready: { label: 'Ready', nextAction: 'Complete Order', nextStatus: 'completed' },
  completed: { label: 'Completed' },
  cancelled: { label: 'Cancelled' },
};

const VALID_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  queued: ['preparing', 'cancelled'],
  preparing: ['ready', 'queued', 'cancelled'],
  ready: ['completed', 'preparing', 'cancelled'],
  completed: [],
  cancelled: [],
};

export function canTransitionOrder(from: OrderStatus, to: OrderStatus): boolean {
  return VALID_TRANSITIONS[from].includes(to);
}

export function transitionOrderStatus(
  order: CafeOrder,
  nextStatus: OrderStatus,
  now: number = Date.now()
): CafeOrder {
  if (!canTransitionOrder(order.status, nextStatus)) {
    return order;
  }
  return {
    ...order,
    status: nextStatus,
    startedAt: nextStatus === 'preparing' ? (order.startedAt ?? now) : order.startedAt,
    readyAt: nextStatus === 'ready' ? (order.readyAt ?? now) : order.readyAt,
    completedAt: nextStatus === 'completed' ? (order.completedAt ?? now) : order.completedAt,
  };
}

export function cartItemsToOrderLines(items: CartItem[]): OrderLineItem[] {
  return items.map((item) => ({
    id: item.id,
    drinkId: item.drinkId,
    name: item.name,
    image: item.image,
    sizeLabel: item.sizeLabel,
    customizationSummary: item.customizationSummary,
    unitPrice: item.unitPrice,
    quantity: item.quantity,
  }));
}

export function computeOrderTotals(items: OrderLineItem[]): {
  subtotal: number;
  tax: number;
  total: number;
} {
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const tax = Math.round(subtotal * TAX_RATE * 100) / 100;
  const total = Math.round((subtotal + tax) * 100) / 100;
  return { subtotal, tax, total };
}

const OPS_STORAGE_KEY = 'sip_swirl_cafe_ops_v1';

export function loadCafeOpsState(fallback: () => CafeOpsState): CafeOpsState {
  if (typeof window === 'undefined') return fallback();
  try {
    const raw = window.localStorage.getItem(OPS_STORAGE_KEY);
    if (!raw) return fallback();
    const parsed = JSON.parse(raw) as Partial<CafeOpsState>;
    if (
      !parsed ||
      !Array.isArray(parsed.orders) ||
      !Array.isArray(parsed.tables) ||
      !Array.isArray(parsed.ingredients)
    ) {
      return fallback();
    }
    return {
      orders: parsed.orders,
      tables: parsed.tables,
      ingredients: parsed.ingredients,
      unavailableDrinkIds: Array.isArray(parsed.unavailableDrinkIds)
        ? parsed.unavailableDrinkIds
        : [],
      nextTicketSeq: typeof parsed.nextTicketSeq === 'number' ? parsed.nextTicketSeq : 106,
      shiftOpen: typeof parsed.shiftOpen === 'boolean' ? parsed.shiftOpen : true,
      shiftLabel: typeof parsed.shiftLabel === 'string' ? parsed.shiftLabel : 'Morning Bar Shift',
    };
  } catch {
    return fallback();
  }
}

export function saveCafeOpsState(state: CafeOpsState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(OPS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}
