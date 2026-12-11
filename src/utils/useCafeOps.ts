import { useCallback, useEffect, useState } from 'react';
import { createInitialCafeOpsState } from '../data/cafeOpsSeed';
import {
  computeOrderTotals,
  loadCafeOpsState,
  saveCafeOpsState,
  transitionOrderStatus,
  type CafeOpsState,
  type CafeOrder,
  type OrderChannel,
  type OrderLineItem,
  type OrderStatus,
  type TableStatus,
} from '../types/cafeOps';

export interface PlaceOrderInput {
  channel: OrderChannel;
  tableId?: string;
  customerName: string;
  note?: string;
  items: OrderLineItem[];
}

export function useCafeOps() {
  const [state, setState] = useState<CafeOpsState>(() =>
    loadCafeOpsState(() => createInitialCafeOpsState())
  );

  useEffect(() => {
    saveCafeOpsState(state);
  }, [state]);

  const placeOrder = useCallback((input: PlaceOrderInput): CafeOrder | null => {
    if (input.items.length === 0) return null;

    const now = Date.now();
    let createdOrder: CafeOrder | null = null;

    setState((prev) => {
      const ticketNumber = `SS-${prev.nextTicketSeq}`;
      const totals = computeOrderTotals(input.items);
      const order: CafeOrder = {
        id: `ord-${prev.nextTicketSeq}-${now.toString(36)}`,
        ticketNumber,
        channel: input.channel,
        tableId: input.channel === 'dine-in' ? input.tableId : undefined,
        customerName: input.customerName.trim() || (input.channel === 'dine-in' ? 'Table Guest' : 'Walk-In Guest'),
        note: input.note?.trim() || undefined,
        status: 'queued',
        items: input.items,
        ...totals,
        createdAt: now,
      };
      createdOrder = order;

      // Estimate light ingredient consumption per cup
      const totalCups = input.items.reduce((sum, item) => sum + item.quantity, 0);
      const hasMatcha = input.items.some((i) => i.drinkId?.includes('matcha'));
      const hasCaramel = input.items.some((i) => i.drinkId?.includes('caramel'));
      const hasStrawberry = input.items.some((i) => i.drinkId?.includes('strawberry'));
      const hasChocolate = input.items.some((i) => i.drinkId?.includes('chocolate'));
      const usesOat = input.items.some((i) => i.customizationSummary.toLowerCase().includes('oat'));

      const nextIngredients = prev.ingredients.map((ing) => {
        let delta = 0;
        if (ing.id === 'ing-espresso' && input.items.some((i) => !i.drinkId?.includes('matcha'))) {
          delta = 18 * totalCups;
        } else if (ing.id === 'ing-matcha' && hasMatcha) {
          delta = 4 * totalCups;
        } else if (ing.id === 'ing-oat' && usesOat) {
          delta = 0.22 * totalCups;
        } else if (ing.id === 'ing-whole' && !usesOat) {
          delta = 0.22 * totalCups;
        } else if (ing.id === 'ing-caramel' && hasCaramel) {
          delta = 25 * totalCups;
        } else if (ing.id === 'ing-strawberry' && hasStrawberry) {
          delta = 35 * totalCups;
        } else if (ing.id === 'ing-chocolate' && hasChocolate) {
          delta = 30 * totalCups;
        } else if (ing.id === 'ing-ice') {
          delta = 0.18 * totalCups;
        }
        if (delta === 0) return ing;
        const nextCurrent = Math.max(0, Math.round((ing.current - delta) * 100) / 100);
        return { ...ing, current: nextCurrent };
      });

      const nextTables =
        order.channel === 'dine-in' && order.tableId
          ? prev.tables.map((t) =>
              t.id === order.tableId
                ? {
                    ...t,
                    status: 'occupied' as TableStatus,
                    activeOrderId: order.id,
                    guestName: order.customerName,
                    seatedAt: t.seatedAt ?? now,
                  }
                : t
            )
          : prev.tables;

      return {
        ...prev,
        orders: [order, ...prev.orders],
        tables: nextTables,
        ingredients: nextIngredients,
        nextTicketSeq: prev.nextTicketSeq + 1,
      };
    });

    return createdOrder;
  }, []);

  const advanceOrder = useCallback((orderId: string, nextStatus: OrderStatus) => {
    const now = Date.now();
    setState((prev) => {
      const target = prev.orders.find((o) => o.id === orderId);
      if (!target) return prev;
      const updated = transitionOrderStatus(target, nextStatus, now);
      if (updated === target) return prev;

      const nextOrders = prev.orders.map((o) => (o.id === orderId ? updated : o));

      let nextTables = prev.tables;
      if (updated.tableId) {
        nextTables = prev.tables.map((t) => {
          if (t.id !== updated.tableId) return t;
          if (nextStatus === 'ready') {
            return { ...t, status: 'ready-to-serve' };
          }
          if (nextStatus === 'completed') {
            return { ...t, status: 'needs-clear', activeOrderId: undefined };
          }
          if (nextStatus === 'cancelled') {
            return {
              ...t,
              status: 'available',
              activeOrderId: undefined,
              guestName: undefined,
              seatedAt: undefined,
            };
          }
          return { ...t, status: 'occupied' };
        });
      }

      return {
        ...prev,
        orders: nextOrders,
        tables: nextTables,
      };
    });
  }, []);

  const setTableStatus = useCallback((tableId: string, status: TableStatus) => {
    setState((prev) => ({
      ...prev,
      tables: prev.tables.map((t) =>
        t.id === tableId
          ? {
              ...t,
              status,
              activeOrderId: status === 'available' ? undefined : t.activeOrderId,
              guestName: status === 'available' ? undefined : t.guestName,
              seatedAt: status === 'available' ? undefined : t.seatedAt,
            }
          : t
      ),
    }));
  }, []);

  const restockIngredient = useCallback((ingredientId: string, amount?: number) => {
    setState((prev) => ({
      ...prev,
      ingredients: prev.ingredients.map((ing) => {
        if (ing.id !== ingredientId) return ing;
        const nextCurrent =
          typeof amount === 'number'
            ? Math.min(ing.capacity, Math.max(0, Math.round((ing.current + amount) * 100) / 100))
            : ing.capacity;
        return { ...ing, current: nextCurrent };
      }),
    }));
  }, []);

  const toggleDrinkAvailability = useCallback((drinkId: string) => {
    setState((prev) => {
      const exists = prev.unavailableDrinkIds.includes(drinkId);
      return {
        ...prev,
        unavailableDrinkIds: exists
          ? prev.unavailableDrinkIds.filter((id) => id !== drinkId)
          : [...prev.unavailableDrinkIds, drinkId],
      };
    });
  }, []);

  const resetDemoShift = useCallback(() => {
    setState(createInitialCafeOpsState());
  }, []);

  return {
    state,
    placeOrder,
    advanceOrder,
    setTableStatus,
    restockIngredient,
    toggleDrinkAvailability,
    resetDemoShift,
  };
}
