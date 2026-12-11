import { useMemo, useState } from 'react';
import { CheckCircle2, Minus, Plus, ShoppingBag, Trash2, Utensils } from 'lucide-react';
import {
  DRINK_SIZES,
  DRINKS,
  ICE_OPTIONS,
  MENU_CATEGORIES,
  MILK_OPTIONS,
  SWEETNESS_OPTIONS,
  type Drink,
  type MenuCategory,
} from '../../data/drinks';
import {
  computeOrderTotals,
  type CafeOrder,
  type CafeTable,
  type OrderChannel,
  type OrderLineItem,
} from '../../types/cafeOps';
import type { PlaceOrderInput } from '../../utils/useCafeOps';

interface PosRegisterViewProps {
  tables: CafeTable[];
  unavailableDrinkIds: string[];
  searchQuery: string;
  initialTableId?: string;
  onPlaceOrder: (input: PlaceOrderInput) => CafeOrder | null;
  onGoToQueue: () => void;
}

export function PosRegisterView({
  tables,
  unavailableDrinkIds,
  searchQuery,
  initialTableId,
  onPlaceOrder,
  onGoToQueue,
}: PosRegisterViewProps) {
  const [category, setCategory] = useState<MenuCategory>('all');
  const [selectedDrink, setSelectedDrink] = useState<Drink>(DRINKS[0]);
  const [sizeId, setSizeId] = useState<'regular' | 'large'>('regular');
  const [milkId, setMilkId] = useState<string>('default');
  const [iceId, setIceId] = useState<string>('regular-ice');
  const [sweetId, setSweetId] = useState<string>('75');

  const [ticketLines, setTicketLines] = useState<OrderLineItem[]>([]);
  const [channel, setChannel] = useState<OrderChannel>(initialTableId ? 'dine-in' : 'pickup');
  const [tableId, setTableId] = useState<string>(initialTableId || 'T1');
  const [customerName, setCustomerName] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [lastSentTicket, setLastSentTicket] = useState<string | null>(null);

  const filteredDrinks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return DRINKS.filter((drink) => {
      if (category !== 'all' && drink.category !== category) return false;
      if (!q) return true;
      return (
        drink.name.toLowerCase().includes(q) ||
        drink.tagline.toLowerCase().includes(q) ||
        drink.ingredients.toLowerCase().includes(q)
      );
    });
  }, [category, searchQuery]);

  const sizeOpt = DRINK_SIZES.find((s) => s.id === sizeId) ?? DRINK_SIZES[0];
  const milkOpt = MILK_OPTIONS.find((m) => m.id === milkId) ?? MILK_OPTIONS[0];
  const iceOpt = ICE_OPTIONS.find((i) => i.id === iceId) ?? ICE_OPTIONS[0];
  const sweetOpt = SWEETNESS_OPTIONS.find((s) => s.id === sweetId) ?? SWEETNESS_OPTIONS[3];

  const configuredUnitPrice =
    Math.round((selectedDrink.samplePrice + sizeOpt.priceDelta + milkOpt.priceDelta) * 100) / 100;

  const addLineToTicket = (drink: Drink, custom: boolean) => {
    if (unavailableDrinkIds.includes(drink.id)) return;
    setLastSentTicket(null);

    const s = custom ? sizeOpt : DRINK_SIZES[0];
    const m = custom ? milkOpt : MILK_OPTIONS[0];
    const i = custom ? iceOpt : ICE_OPTIONS[0];
    const sw = custom ? sweetOpt : SWEETNESS_OPTIONS[3];

    const sizeLabel = `${s.label} (${s.oz})`;
    const customizationSummary = `${m.label} · ${i.label} · ${sw.label} Sweet`;
    const unitPrice = Math.round((drink.samplePrice + s.priceDelta + m.priceDelta) * 100) / 100;
    const key = `${drink.id}__${sizeLabel}__${customizationSummary}`;

    setTicketLines((prev) => {
      const existing = prev.find((l) => l.id === key);
      if (existing) {
        return prev.map((l) => (l.id === key ? { ...l, quantity: l.quantity + 1 } : l));
      }
      return [
        ...prev,
        {
          id: key,
          drinkId: drink.id,
          name: drink.name,
          image: drink.image,
          sizeLabel,
          customizationSummary,
          unitPrice,
          quantity: 1,
        },
      ];
    });
  };

  const updateQty = (id: string, delta: number) => {
    setTicketLines((prev) =>
      prev
        .map((l) => (l.id === id ? { ...l, quantity: l.quantity + delta } : l))
        .filter((l) => l.quantity > 0)
    );
  };

  const totals = useMemo(() => computeOrderTotals(ticketLines), [ticketLines]);

  const handleFireOrder = () => {
    if (submitting || ticketLines.length === 0) return;
    setSubmitting(true);
    const created = onPlaceOrder({
      channel,
      tableId: channel === 'dine-in' ? tableId : undefined,
      customerName,
      note,
      items: ticketLines,
    });
    if (created) {
      setLastSentTicket(created.ticketNumber);
      setTicketLines([]);
      setCustomerName('');
      setNote('');
    }
    setSubmitting(false);
  };

  const selectedUnavailable = unavailableDrinkIds.includes(selectedDrink.id);

  return (
    <section className="ops-view" aria-labelledby="pos-heading">
      <div className="ops-view-head">
        <div>
          <h1 id="pos-heading" className="ops-page-title">
            POS Register
          </h1>
          <p className="ops-page-desc">
            Ring up walk-in or dine-in orders and fire tickets directly to the Barista Queue.
          </p>
        </div>
      </div>

      <div className="pos-layout">
        <div className="pos-catalog">
          <div className="ops-filter-bar" role="tablist" aria-label="Drink categories">
            {MENU_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={category === cat.id}
                className={`ops-filter-pill ${category === cat.id ? 'active' : ''}`}
                onClick={() => setCategory(cat.id)}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="pos-drink-grid">
            {filteredDrinks.map((drink) => {
              const is86 = unavailableDrinkIds.includes(drink.id);
              const isSelected = selectedDrink.id === drink.id;
              return (
                <div
                  key={drink.id}
                  className={`pos-drink-card ${isSelected ? 'selected' : ''} ${is86 ? 'disabled' : ''}`}
                >
                  <button
                    type="button"
                    className="pos-drink-select"
                    onClick={() => setSelectedDrink(drink)}
                    disabled={is86}
                    aria-label={`Select ${drink.name} to customize`}
                  >
                    <img src={drink.image} alt={drink.name} className="pos-drink-img" />
                    <div className="pos-drink-info">
                      <div className="pos-drink-top">
                        <strong>{drink.name}</strong>
                        <span className="pos-drink-price">${drink.samplePrice.toFixed(2)}</span>
                      </div>
                      <span className="pos-drink-tag">
                        {is86 ? "86'd · Sold Out" : drink.tagline}
                      </span>
                    </div>
                  </button>
                  <div className="pos-drink-actions">
                    <button
                      type="button"
                      className="ops-btn-secondary ops-btn-sm"
                      disabled={is86}
                      onClick={() => addLineToTicket(drink, false)}
                      title={is86 ? 'Item marked sold out in Menu & Stock' : 'Quick add standard 16oz build'}
                    >
                      <Plus size={14} /> Quick Add
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pos-customizer-card">
            <div className="pos-customizer-head">
              <div>
                <span className="ops-kicker">Custom Build</span>
                <h2>{selectedDrink.name}</h2>
              </div>
              <button
                type="button"
                className="ops-btn-primary"
                disabled={selectedUnavailable}
                onClick={() => addLineToTicket(selectedDrink, true)}
                title={selectedUnavailable ? 'Marked unavailable in Menu & Stock' : undefined}
              >
                <Plus size={15} />
                Add Custom · ${configuredUnitPrice.toFixed(2)}
              </button>
            </div>

            <div className="pos-mod-groups">
              <div className="pos-mod-group">
                <span className="pos-mod-label">Size</span>
                <div className="pos-mod-pills">
                  {DRINK_SIZES.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      className={`pos-mod-pill ${sizeId === s.id ? 'active' : ''}`}
                      onClick={() => setSizeId(s.id)}
                    >
                      {s.label} {s.priceDelta > 0 ? `(+$${s.priceDelta.toFixed(2)})` : ''}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pos-mod-group">
                <span className="pos-mod-label">Milk</span>
                <div className="pos-mod-pills">
                  {MILK_OPTIONS.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      className={`pos-mod-pill ${milkId === m.id ? 'active' : ''}`}
                      onClick={() => setMilkId(m.id)}
                    >
                      {m.label} {m.priceDelta > 0 ? `(+$${m.priceDelta.toFixed(2)})` : ''}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pos-mod-group">
                <span className="pos-mod-label">Ice</span>
                <div className="pos-mod-pills">
                  {ICE_OPTIONS.map((i) => (
                    <button
                      key={i.id}
                      type="button"
                      className={`pos-mod-pill ${iceId === i.id ? 'active' : ''}`}
                      onClick={() => setIceId(i.id)}
                    >
                      {i.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pos-mod-group">
                <span className="pos-mod-label">Sweetness</span>
                <div className="pos-mod-pills">
                  {SWEETNESS_OPTIONS.map((sw) => (
                    <button
                      key={sw.id}
                      type="button"
                      className={`pos-mod-pill ${sweetId === sw.id ? 'active' : ''}`}
                      onClick={() => setSweetId(sw.id)}
                    >
                      {sw.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <aside className="pos-ticket-rail" aria-label="Current POS ticket">
          <div className="pos-ticket-head">
            <h2>Current Ticket</h2>
            {ticketLines.length > 0 && (
              <button
                type="button"
                className="ops-link-btn"
                onClick={() => setTicketLines([])}
              >
                <Trash2 size={13} /> Clear
              </button>
            )}
          </div>

          {lastSentTicket && (
            <div className="pos-sent-banner" role="status">
              <CheckCircle2 size={16} />
              <div>
                <strong>{lastSentTicket} fired to Barista Queue</strong>
                <button type="button" className="ops-link-btn" onClick={onGoToQueue}>
                  View in Queue →
                </button>
              </div>
            </div>
          )}

          <div className="pos-channel-toggle" role="group" aria-label="Order channel">
            <button
              type="button"
              className={`pos-channel-btn ${channel === 'pickup' ? 'active' : ''}`}
              onClick={() => setChannel('pickup')}
            >
              <ShoppingBag size={14} /> Counter Pickup
            </button>
            <button
              type="button"
              className={`pos-channel-btn ${channel === 'dine-in' ? 'active' : ''}`}
              onClick={() => setChannel('dine-in')}
            >
              <Utensils size={14} /> Dine-In Table
            </button>
          </div>

          <div className="pos-form-fields">
            {channel === 'dine-in' && (
              <label className="pos-field">
                <span>Table</span>
                <select
                  value={tableId}
                  onChange={(e) => setTableId(e.target.value)}
                  className="ops-select"
                >
                  {tables.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label} ({t.zone} · {t.seats} seats)
                    </option>
                  ))}
                </select>
              </label>
            )}

            <label className="pos-field">
              <span>Guest Name</span>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="e.g. Alex M."
                className="ops-input"
              />
            </label>

            <label className="pos-field">
              <span>Barista Note</span>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Optional prep note..."
                className="ops-input"
              />
            </label>
          </div>

          <div className="pos-lines-wrap">
            {ticketLines.length === 0 ? (
              <div className="pos-lines-empty">
                Tap <strong>Quick Add</strong> or customize a drink on the left to build a ticket.
              </div>
            ) : (
              <ul className="pos-lines-list">
                {ticketLines.map((line) => (
                  <li key={line.id} className="pos-line-item">
                    <div className="pos-line-info">
                      <strong>{line.name}</strong>
                      <span>
                        {line.sizeLabel} · {line.customizationSummary}
                      </span>
                    </div>
                    <div className="pos-line-controls">
                      <button
                        type="button"
                        className="qty-btn"
                        onClick={() => updateQty(line.id, -1)}
                        aria-label={`Decrease ${line.name}`}
                      >
                        <Minus size={12} />
                      </button>
                      <span className="pos-line-qty">{line.quantity}</span>
                      <button
                        type="button"
                        className="qty-btn"
                        onClick={() => updateQty(line.id, 1)}
                        aria-label={`Increase ${line.name}`}
                      >
                        <Plus size={12} />
                      </button>
                      <span className="pos-line-price">
                        ${(line.unitPrice * line.quantity).toFixed(2)}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="pos-totals">
            <div className="pos-total-row">
              <span>Subtotal</span>
              <span>${totals.subtotal.toFixed(2)}</span>
            </div>
            <div className="pos-total-row">
              <span>Tax (8%)</span>
              <span>${totals.tax.toFixed(2)}</span>
            </div>
            <div className="pos-total-row grand">
              <span>Total</span>
              <span>${totals.total.toFixed(2)}</span>
            </div>
            <button
              type="button"
              className="ops-btn-primary ops-btn-full"
              disabled={ticketLines.length === 0 || submitting}
              onClick={handleFireOrder}
            >
              {submitting ? 'Sending...' : 'Fire to Barista Queue'}
            </button>
          </div>
        </aside>
      </div>
    </section>
  );
}
