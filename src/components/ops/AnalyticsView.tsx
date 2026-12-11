import { useMemo } from 'react';
import { ORDER_STATUS_META, type CafeOrder } from '../../types/cafeOps';

interface AnalyticsViewProps {
  orders: CafeOrder[];
  shiftLabel: string;
}

export function AnalyticsView({ orders, shiftLabel }: AnalyticsViewProps) {
  const stats = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== 'cancelled');
    const revenue = validOrders.reduce((s, o) => s + o.total, 0);
    const cupsPoured = validOrders.reduce(
      (s, o) => s + o.items.reduce((isum, i) => isum + i.quantity, 0),
      0
    );
    const activeCount = orders.filter((o) =>
      ['queued', 'preparing', 'ready'].includes(o.status)
    ).length;

    const prepDurations = validOrders
      .filter((o) => typeof o.startedAt === 'number' && typeof o.readyAt === 'number')
      .map((o) => Math.max(0, (o.readyAt! - o.startedAt!) / 1000));

    const avgPrepSec =
      prepDurations.length > 0
        ? Math.round(prepDurations.reduce((a, b) => a + b, 0) / prepDurations.length)
        : 0;

    const byDrink = new Map<string, { name: string; count: number; revenue: number }>();
    for (const order of validOrders) {
      for (const item of order.items) {
        const key = item.drinkId || item.name;
        const prev = byDrink.get(key) ?? { name: item.name, count: 0, revenue: 0 };
        prev.count += item.quantity;
        prev.revenue += item.unitPrice * item.quantity;
        byDrink.set(key, prev);
      }
    }

    const topDrinks = Array.from(byDrink.values()).sort((a, b) => b.count - a.count);
    const maxCount = topDrinks[0]?.count ?? 1;

    return {
      revenue,
      cupsPoured,
      activeCount,
      orderCount: validOrders.length,
      avgPrepLabel:
        avgPrepSec > 0
          ? `${Math.floor(avgPrepSec / 60)}m ${String(avgPrepSec % 60).padStart(2, '0')}s`
          : '—',
      topDrinks,
      maxCount,
    };
  }, [orders]);

  return (
    <section className="ops-view" aria-labelledby="analytics-heading">
      <div className="ops-view-head">
        <div>
          <h1 id="analytics-heading" className="ops-page-title">
            Shift Analytics
          </h1>
          <p className="ops-page-desc">
            Live performance summary for {shiftLabel}. Updates automatically as tickets move.
          </p>
        </div>
      </div>

      <div className="analytics-hero-card">
        <div className="analytics-lead">
          <span className="analytics-lead-label">Shift Gross Revenue</span>
          <strong className="analytics-lead-value">${stats.revenue.toFixed(2)}</strong>
          <span className="analytics-lead-sub">
            Across {stats.orderCount} non-cancelled tickets
          </span>
        </div>

        <div className="analytics-sub-stats">
          <div className="analytics-stat">
            <span>Cups Poured</span>
            <strong>{stats.cupsPoured}</strong>
          </div>
          <div className="analytics-stat">
            <span>Avg Prep Time</span>
            <strong>{stats.avgPrepLabel}</strong>
          </div>
          <div className="analytics-stat">
            <span>Active Queue</span>
            <strong>{stats.activeCount}</strong>
          </div>
        </div>
      </div>

      <div className="analytics-grid">
        <div className="analytics-panel">
          <div className="ops-section-head">
            <h2>Top Pours</h2>
            <span className="ops-section-meta">By cup volume</span>
          </div>

          {stats.topDrinks.length === 0 ? (
            <p className="ops-muted-copy">No drinks poured yet in this shift.</p>
          ) : (
            <ul className="top-pours-list">
              {stats.topDrinks.map((drink) => (
                <li key={drink.name} className="top-pour-row">
                  <div className="top-pour-labels">
                    <strong>{drink.name}</strong>
                    <span>
                      {drink.count} {drink.count === 1 ? 'cup' : 'cups'} · $
                      {drink.revenue.toFixed(2)}
                    </span>
                  </div>
                  <div className="top-pour-track" aria-hidden="true">
                    <div
                      className="top-pour-fill"
                      style={{ width: `${Math.round((drink.count / stats.maxCount) * 100)}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="analytics-panel">
          <div className="ops-section-head">
            <h2>Recent Order Ledger</h2>
            <span className="ops-section-meta">Latest {Math.min(6, orders.length)} tickets</span>
          </div>

          <ul className="ledger-list">
            {orders.slice(0, 6).map((order) => (
              <li key={order.id} className="ledger-row">
                <div className="ledger-main">
                  <span className="ops-ticket-num">{order.ticketNumber}</span>
                  <span className="ledger-guest">{order.customerName}</span>
                </div>
                <div className="ledger-right">
                  <span className={`ops-status-badge ops-status--${order.status}`}>
                    {ORDER_STATUS_META[order.status].label}
                  </span>
                  <strong className="ledger-total">${order.total.toFixed(2)}</strong>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
