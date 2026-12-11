import { CheckCircle2, Clock, Plus, ShoppingBag, Sparkles, Utensils } from 'lucide-react';
import type { CafeOrder, CafeTable, OrderStatus, TableStatus } from '../../types/cafeOps';

interface TablesPickupViewProps {
  tables: CafeTable[];
  orders: CafeOrder[];
  onSetTableStatus: (tableId: string, status: TableStatus) => void;
  onAdvanceOrder: (orderId: string, nextStatus: OrderStatus) => void;
  onStartOrderForTable: (tableId: string) => void;
}

const TABLE_STATUS_LABEL: Record<TableStatus, string> = {
  available: 'Available',
  occupied: 'Occupied',
  'ready-to-serve': 'Ready to Serve',
  'needs-clear': 'Needs Clear',
};

export function TablesPickupView({
  tables,
  orders,
  onSetTableStatus,
  onAdvanceOrder,
  onStartOrderForTable,
}: TablesPickupViewProps) {
  const pickupOrders = orders.filter(
    (o) => o.channel !== 'dine-in' && ['queued', 'preparing', 'ready'].includes(o.status)
  );

  return (
    <section className="ops-view" aria-labelledby="tables-heading">
      <div className="ops-view-head">
        <div>
          <h1 id="tables-heading" className="ops-page-title">
            Tables &amp; Pickup Shelf
          </h1>
          <p className="ops-page-desc">
            Track dine-in table turnover and hand off counter or web pickup orders.
          </p>
        </div>
      </div>

      <div className="tables-split">
        <div className="tables-floor">
          <div className="ops-section-head">
            <h2>Floor Plan (8 Tables)</h2>
            <span className="ops-section-meta">
              {tables.filter((t) => t.status === 'available').length} available
            </span>
          </div>

          <div className="tables-grid">
            {tables.map((table) => {
              const activeOrder = table.activeOrderId
                ? orders.find((o) => o.id === table.activeOrderId)
                : undefined;

              return (
                <article
                  key={table.id}
                  className={`table-card table-card--${table.status}`}
                >
                  <header className="table-card-head">
                    <div>
                      <strong>{table.label}</strong>
                      <span className="table-zone">
                        {table.zone} · {table.seats} seats
                      </span>
                    </div>
                    <span className={`table-badge table-badge--${table.status}`}>
                      {TABLE_STATUS_LABEL[table.status]}
                    </span>
                  </header>

                  <div className="table-card-body">
                    {activeOrder ? (
                      <>
                        <div className="table-guest">
                          <Utensils size={13} />
                          <span>
                            {activeOrder.ticketNumber} · {activeOrder.customerName}
                          </span>
                        </div>
                        <div className="table-items-summary">
                          {activeOrder.items.reduce((s, i) => s + i.quantity, 0)} drinks · $
                          {activeOrder.total.toFixed(2)}
                        </div>
                      </>
                    ) : table.status === 'needs-clear' ? (
                      <p className="table-empty-note">Guest finished. Clear &amp; wipe surface.</p>
                    ) : (
                      <p className="table-empty-note">Ready for walk-in or storefront seating.</p>
                    )}
                  </div>

                  <footer className="table-card-foot">
                    {table.status === 'available' && (
                      <button
                        type="button"
                        className="ops-btn-secondary ops-btn-sm ops-btn-full"
                        onClick={() => onStartOrderForTable(table.id)}
                      >
                        <Plus size={14} /> Seat &amp; Order
                      </button>
                    )}
                    {table.status === 'occupied' && activeOrder && (
                      <button
                        type="button"
                        className="ops-btn-secondary ops-btn-sm ops-btn-full"
                        onClick={() => onStartOrderForTable(table.id)}
                      >
                        <Plus size={14} /> Add Round
                      </button>
                    )}
                    {table.status === 'ready-to-serve' && activeOrder && (
                      <button
                        type="button"
                        className="ops-btn-primary ops-btn-sm ops-btn-full"
                        onClick={() => onAdvanceOrder(activeOrder.id, 'completed')}
                      >
                        <CheckCircle2 size={14} /> Mark Served
                      </button>
                    )}
                    {table.status === 'needs-clear' && (
                      <button
                        type="button"
                        className="ops-btn-secondary ops-btn-sm ops-btn-full"
                        onClick={() => onSetTableStatus(table.id, 'available')}
                      >
                        <Sparkles size={14} /> Mark Clean
                      </button>
                    )}
                  </footer>
                </article>
              );
            })}
          </div>
        </div>

        <aside className="pickup-shelf" aria-label="Pickup shelf">
          <div className="ops-section-head">
            <h2>Pickup Shelf</h2>
            <span className="ops-section-meta">{pickupOrders.length} active</span>
          </div>

          {pickupOrders.length === 0 ? (
            <div className="ops-empty-card compact">
              <ShoppingBag size={24} strokeWidth={1.5} />
              <h3>Shelf is clear</h3>
              <p>Counter and web pickup orders will appear here.</p>
            </div>
          ) : (
            <ul className="pickup-list">
              {pickupOrders.map((order) => (
                <li key={order.id} className={`pickup-item pickup-item--${order.status}`}>
                  <div className="pickup-item-top">
                    <span className="ops-ticket-num">{order.ticketNumber}</span>
                    <span className={`ops-status-badge ops-status--${order.status}`}>
                      {order.status === 'ready' ? (
                        <>
                          <CheckCircle2 size={12} /> Ready
                        </>
                      ) : (
                        <>
                          <Clock size={12} /> {order.status === 'preparing' ? 'Pouring' : 'Queued'}
                        </>
                      )}
                    </span>
                  </div>
                  <div className="pickup-guest">{order.customerName}</div>
                  <div className="pickup-summary">
                    {order.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}
                  </div>
                  {order.status === 'ready' && (
                    <button
                      type="button"
                      className="ops-btn-primary ops-btn-sm ops-btn-full"
                      onClick={() => onAdvanceOrder(order.id, 'completed')}
                    >
                      Hand Off &amp; Complete
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </section>
  );
}
