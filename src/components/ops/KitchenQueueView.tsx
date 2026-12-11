import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Coffee,
  Flame,
  RotateCcw,
  ShoppingBag,
  Utensils,
  XCircle,
} from 'lucide-react';
import {
  ORDER_STATUS_META,
  type CafeOrder,
  type OrderStatus,
} from '../../types/cafeOps';

interface KitchenQueueViewProps {
  orders: CafeOrder[];
  searchQuery: string;
  onAdvanceOrder: (orderId: string, nextStatus: OrderStatus) => void;
  onGoToPos: () => void;
}

type QueueFilter = 'active' | OrderStatus;

function formatElapsed(createdAt: number, now: number): { label: string; urgent: boolean } {
  const sec = Math.max(0, Math.floor((now - createdAt) / 1000));
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  return {
    label: mins > 0 ? `${mins}m ${String(rem).padStart(2, '0')}s` : `${rem}s`,
    urgent: mins >= 5,
  };
}

export function KitchenQueueView({
  orders,
  searchQuery,
  onAdvanceOrder,
  onGoToPos,
}: KitchenQueueViewProps) {
  const [filter, setFilter] = useState<QueueFilter>('active');
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const counts = useMemo(() => {
    let queued = 0;
    let preparing = 0;
    let ready = 0;
    let completed = 0;
    for (const o of orders) {
      if (o.status === 'queued') queued++;
      else if (o.status === 'preparing') preparing++;
      else if (o.status === 'ready') ready++;
      else if (o.status === 'completed') completed++;
    }
    return {
      active: queued + preparing + ready,
      queued,
      preparing,
      ready,
      completed,
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      if (filter === 'active') {
        if (!['queued', 'preparing', 'ready'].includes(order.status)) return false;
      } else if (order.status !== filter) {
        return false;
      }
      if (!q) return true;
      return (
        order.ticketNumber.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        (order.tableId?.toLowerCase().includes(q) ?? false) ||
        order.items.some((item) => item.name.toLowerCase().includes(q))
      );
    });
  }, [orders, filter, searchQuery]);

  const filterTabs: { id: QueueFilter; label: string; count: number }[] = [
    { id: 'active', label: 'All Active', count: counts.active },
    { id: 'queued', label: 'Queued', count: counts.queued },
    { id: 'preparing', label: 'Preparing', count: counts.preparing },
    { id: 'ready', label: 'Ready', count: counts.ready },
    { id: 'completed', label: 'Completed', count: counts.completed },
  ];

  return (
    <section className="ops-view" aria-labelledby="kds-heading">
      <div className="ops-view-head">
        <div>
          <h1 id="kds-heading" className="ops-page-title">
            Barista Queue
          </h1>
          <p className="ops-page-desc">
            Live drink tickets from Storefront &amp; Register. Tap a ticket action to advance its pour state.
          </p>
        </div>
        <button type="button" className="ops-btn-primary" onClick={onGoToPos}>
          <Coffee size={15} strokeWidth={1.6} />
          New Register Ticket
        </button>
      </div>

      <div className="ops-filter-bar" role="tablist" aria-label="Filter order queue">
        {filterTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={filter === tab.id}
            className={`ops-filter-pill ${filter === tab.id ? 'active' : ''}`}
            onClick={() => setFilter(tab.id)}
          >
            <span>{tab.label}</span>
            <span className="ops-filter-count">{tab.count}</span>
          </button>
        ))}
      </div>

      {filteredOrders.length === 0 ? (
        <div className="ops-empty-card">
          <Coffee size={28} strokeWidth={1.5} />
          <h2>No tickets in this view</h2>
          <p>
            {searchQuery
              ? `No orders matched "${searchQuery}". Try clearing the search filter.`
              : 'All pours are caught up. Ring up a new drink in POS or order from the Storefront.'}
          </p>
          <button type="button" className="ops-btn-secondary" onClick={onGoToPos}>
            Open POS Register
          </button>
        </div>
      ) : (
        <div className="ops-ticket-grid">
          {filteredOrders.map((order) => {
            const meta = ORDER_STATUS_META[order.status];
            const elapsed = formatElapsed(order.createdAt, now);
            const isTerminal = order.status === 'completed' || order.status === 'cancelled';

            return (
              <article
                key={order.id}
                className={`ops-ticket ops-ticket--${order.status}`}
                aria-label={`Ticket ${order.ticketNumber}`}
              >
                <header className="ops-ticket-head">
                  <div className="ops-ticket-id-group">
                    <span className="ops-ticket-num">{order.ticketNumber}</span>
                    <span className={`ops-status-badge ops-status--${order.status}`}>
                      {order.status === 'preparing' && <Flame size={12} strokeWidth={1.8} />}
                      {order.status === 'ready' && <CheckCircle2 size={12} strokeWidth={1.8} />}
                      {meta.label}
                    </span>
                  </div>
                  {!isTerminal && (
                    <span
                      className={`ops-ticket-timer ${elapsed.urgent ? 'urgent' : ''}`}
                      title="Elapsed time since order placed"
                    >
                      <Clock size={12} strokeWidth={1.6} />
                      {elapsed.label}
                    </span>
                  )}
                </header>

                <div className="ops-ticket-meta">
                  <span className="ops-channel-tag">
                    {order.channel === 'dine-in' ? (
                      <>
                        <Utensils size={12} strokeWidth={1.6} />
                        {order.tableId ? `Dine-In · ${order.tableId}` : 'Dine-In'}
                      </>
                    ) : (
                      <>
                        <ShoppingBag size={12} strokeWidth={1.6} />
                        {order.channel === 'storefront' ? 'Web Pickup' : 'Counter Pickup'}
                      </>
                    )}
                  </span>
                  <span className="ops-ticket-guest" title={order.customerName}>
                    {order.customerName}
                  </span>
                </div>

                {order.note && (
                  <div className="ops-ticket-note">
                    <strong>Note:</strong> {order.note}
                  </div>
                )}

                <ul className="ops-ticket-items">
                  {order.items.map((item) => (
                    <li key={item.id} className="ops-ticket-line">
                      <span className="ops-line-qty">{item.quantity}×</span>
                      <div className="ops-line-body">
                        <div className="ops-line-name">{item.name}</div>
                        <div className="ops-line-mods">
                          {item.sizeLabel} · {item.customizationSummary}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>

                <footer className="ops-ticket-foot">
                  <span className="ops-ticket-total">${order.total.toFixed(2)}</span>
                  <div className="ops-ticket-actions">
                    {order.status === 'preparing' && (
                      <button
                        type="button"
                        className="ops-icon-btn"
                        onClick={() => onAdvanceOrder(order.id, 'queued')}
                        title="Return to Queued"
                        aria-label={`Return ${order.ticketNumber} to queued`}
                      >
                        <RotateCcw size={14} strokeWidth={1.6} />
                      </button>
                    )}
                    {!isTerminal && (
                      <button
                        type="button"
                        className="ops-icon-btn danger"
                        onClick={() => onAdvanceOrder(order.id, 'cancelled')}
                        title="Cancel ticket"
                        aria-label={`Cancel ${order.ticketNumber}`}
                      >
                        <XCircle size={14} strokeWidth={1.6} />
                      </button>
                    )}
                    {meta.nextAction && meta.nextStatus && (
                      <button
                        type="button"
                        className="ops-btn-primary ops-btn-sm"
                        onClick={() => onAdvanceOrder(order.id, meta.nextStatus!)}
                      >
                        {meta.nextAction}
                      </button>
                    )}
                  </div>
                </footer>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
