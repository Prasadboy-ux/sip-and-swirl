export interface CartItem {
  id: string;
  kind: 'single' | 'bundle';
  drinkId?: string;
  name: string;
  image: string;
  sizeLabel: string;
  customizationSummary: string;
  unitPrice: number;
  quantity: number;
  bundleRegularSum?: number;
}

const STORAGE_KEY = 'sip_swirl_demo_bag_v1';

export function loadBagFromStorage(): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CartItem =>
        typeof item === 'object' &&
        item !== null &&
        typeof item.id === 'string' &&
        typeof item.name === 'string' &&
        typeof item.unitPrice === 'number' &&
        typeof item.quantity === 'number' &&
        item.quantity > 0
    );
  } catch {
    return [];
  }
}

export function saveBagToStorage(items: CartItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota / private mode errors gracefully
  }
}
