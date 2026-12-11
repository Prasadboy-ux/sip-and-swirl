import { useEffect, useState } from 'react';
import { CheckCircle2, LayoutDashboard, Minus, Plus, ShoppingBag, Trash2, Utensils, X } from 'lucide-react';
import type { CafeOrder, CafeTable, OrderChannel } from '../types/cafeOps';
import type { CartItem } from '../types/cart';

interface BagDrawerProps {
  open: boolean;
  items: CartItem[];
  tables: CafeTable[];
  onClose: () => void;
  onUpdateQty: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onClearBag: () => void;
  onSubmitOrder: (input: {
    channel: OrderChannel;
    tableId?: string;
    customerName: string;
    note?: string;
  }) => CafeOrder | null;
  onOpenCafeOps: () => void;
}

export function BagDrawer({
  open,
  items,
  tables,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearBag,
  onSubmitOrder,
  onOpenCafeOps,
}: BagDrawerProps) {
  const [submittedOrder, setSubmittedOrder] = useState<CafeOrder | null>(null);
  const [channel, setChannel] = useState<OrderChannel>('storefront');
  const [tableId, setTableId] = useState<string>('T1');
  const [customerName, setCustomerName] = useState('');

  useEffect(() => {
    if (!open) {
      setSubmittedOrder(null);
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const subtotalBeforeDiscount = items.reduce((sum, item) => {
    const base = item.bundleRegularSum ?? item.unitPrice;
    return sum + base * item.quantity;
  }, 0);

  const bundleDiscount = items.reduce((sum, item) => {
    if (item.kind === 'bundle' && item.bundleRegularSum) {
      return sum + Math.max(0, item.bundleRegularSum - item.unitPrice) * item.quantity;
    }
    return sum;
  }, 0);

  const estimatedTotal = Math.max(0, subtotalBeforeDiscount - bundleDiscount);

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bag-drawer-title"
      onClick={onClose}
    >
      <aside className="bag-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="bag-header">
          <div className="bag-title-wrap">
            <ShoppingBag size={18} />
            <h2 id="bag-drawer-title" className="bag-title disp">
              YOUR BAG
            </h2>
          </div>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Close shopping bag"
          >
            <X size={16} />
          </button>
        </div>

        <div className="bag-body">
          {submittedOrder ? (
            <div className="bag-demo-done">
              <CheckCircle2 size={36} strokeWidth={1.8} />
              <h3 className="disp">TICKET {submittedOrder.ticketNumber} QUEUED</h3>
              <p>
                Your order for <strong>{submittedOrder.customerName}</strong> is now live in the
                Barista Queue
                {submittedOrder.tableId ? ` for ${submittedOrder.tableId}` : ' for Counter Pickup'}.
              </p>
              <button
                type="button"
                className="bag-primary-btn"
                onClick={() => {
                  onClose();
                  onOpenCafeOps();
                }}
              >
                <LayoutDashboard size={15} /> Track in Café Ops
              </button>
              <button type="button" className="bag-text-btn" onClick={onClose}>
                Continue shopping
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="bag-empty">
              <p>Your demo bag is empty.</p>
              <p className="bag-empty-sub">
                Explore our signature iced pours or build a 3-drink bundle below.
              </p>
              <button type="button" className="bag-primary-btn" onClick={onClose}>
                Continue shopping
              </button>
            </div>
          ) : (
            <ul className="bag-list">
              {items.map((item) => (
                <li key={item.id} className="bag-item">
                  <img src={item.image} alt={item.name} className="bag-item-img" />
                  <div className="bag-item-info">
                    <div className="bag-item-top">
                      <strong>{item.name}</strong>
                      <button
                        type="button"
                        className="bag-remove-btn"
                        onClick={() => onRemoveItem(item.id)}
                        aria-label={`Remove ${item.name} from bag`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <div className="bag-item-meta">{item.sizeLabel}</div>
                    <div className="bag-item-custom">{item.customizationSummary}</div>
                    <div className="bag-item-bottom">
                      <div className="qty-stepper qty-stepper-sm">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, -1)}
                          aria-label={`Decrease ${item.name} quantity`}
                        >
                          <Minus size={12} />
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, 1)}
                          aria-label={`Increase ${item.name} quantity`}
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                      <span className="bag-item-price">
                        ${(item.unitPrice * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {!submittedOrder && items.length > 0 && (
          <div className="bag-footer">
            <div className="bag-handoff-fields">
              <div className="bag-channel-row" role="group" aria-label="Service type">
                <button
                  type="button"
                  className={`bag-channel-pill ${channel === 'storefront' ? 'active' : ''}`}
                  onClick={() => setChannel('storefront')}
                >
                  <ShoppingBag size={13} /> Pickup
                </button>
                <button
                  type="button"
                  className={`bag-channel-pill ${channel === 'dine-in' ? 'active' : ''}`}
                  onClick={() => setChannel('dine-in')}
                >
                  <Utensils size={13} /> Dine-In Table
                </button>
              </div>
              <div className="bag-input-row">
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Guest name (optional)"
                  className="bag-input"
                  aria-label="Guest name"
                />
                {channel === 'dine-in' && (
                  <select
                    value={tableId}
                    onChange={(e) => setTableId(e.target.value)}
                    className="bag-select"
                    aria-label="Select table"
                  >
                    {tables.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>

            <div className="bag-totals">
              <div className="bag-row">
                <span>Subtotal (sample)</span>
                <span>${subtotalBeforeDiscount.toFixed(2)}</span>
              </div>
              {bundleDiscount > 0 && (
                <div className="bag-row bag-discount">
                  <span>3-Drink Bundle Discount</span>
                  <span>-${bundleDiscount.toFixed(2)}</span>
                </div>
              )}
              <div className="bag-row bag-total">
                <span>Estimated Total</span>
                <span>${estimatedTotal.toFixed(2)}</span>
              </div>
            </div>

            <button
              type="button"
              className="bag-primary-btn"
              onClick={() => {
                const created = onSubmitOrder({
                  channel,
                  tableId: channel === 'dine-in' ? tableId : undefined,
                  customerName,
                });
                if (created) {
                  setSubmittedOrder(created);
                  setCustomerName('');
                }
              }}
            >
              Send to Barista Queue
            </button>

            <div className="bag-secondary-row">
              <button type="button" className="bag-text-btn" onClick={onClose}>
                Continue shopping
              </button>
              <button type="button" className="bag-text-btn bag-clear-btn" onClick={onClearBag}>
                Clear bag
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
