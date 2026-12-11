import { describe, expect, it } from 'vitest';
import { createInitialCafeOpsState } from '../../data/cafeOpsSeed';
import {
  canTransitionOrder,
  computeOrderTotals,
  transitionOrderStatus,
} from '../../types/cafeOps';

describe('Café Ops order state machine & totals', () => {
  it('allows valid forward and rollback transitions and blocks terminal transitions', () => {
    expect(canTransitionOrder('queued', 'preparing')).toBe(true);
    expect(canTransitionOrder('preparing', 'ready')).toBe(true);
    expect(canTransitionOrder('ready', 'completed')).toBe(true);
    expect(canTransitionOrder('completed', 'queued')).toBe(false);
    expect(canTransitionOrder('cancelled', 'preparing')).toBe(false);
  });

  it('stamps lifecycle timestamps when transitioning order status', () => {
    const state = createInitialCafeOpsState(10_000);
    const queued = state.orders.find((o) => o.status === 'queued')!;

    const preparing = transitionOrderStatus(queued, 'preparing', 20_000);
    expect(preparing.status).toBe('preparing');
    expect(preparing.startedAt).toBe(20_000);

    const ready = transitionOrderStatus(preparing, 'ready', 35_000);
    expect(ready.status).toBe('ready');
    expect(ready.readyAt).toBe(35_000);

    const completed = transitionOrderStatus(ready, 'completed', 50_000);
    expect(completed.status).toBe('completed');
    expect(completed.completedAt).toBe(50_000);
  });

  it('computes subtotal, 8% tax, and rounded total accurately', () => {
    const totals = computeOrderTotals([
      {
        id: '1',
        name: 'Caramel Latte',
        image: '',
        sizeLabel: 'Regular (16 oz)',
        customizationSummary: 'Default Milk',
        unitPrice: 5.5,
        quantity: 2,
      },
    ]);
    expect(totals.subtotal).toBe(11);
    expect(totals.tax).toBe(0.88);
    expect(totals.total).toBe(11.88);
  });
});
