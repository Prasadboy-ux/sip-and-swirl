import { useEffect, useState } from 'react';
import { Check, Minus, Plus, X } from 'lucide-react';
import {
  DRINK_SIZES,
  ICE_OPTIONS,
  MILK_OPTIONS,
  SWEETNESS_OPTIONS,
  type Drink,
} from '../data/drinks';
import type { CartItem } from '../types/cart';

interface DrinkDetailModalProps {
  drink: Drink | null;
  onClose: () => void;
  onAddToBag: (item: CartItem) => void;
}

export function DrinkDetailModal({ drink, onClose, onAddToBag }: DrinkDetailModalProps) {
  const [sizeId, setSizeId] = useState<'regular' | 'large'>('regular');
  const [iceId, setIceId] = useState('regular-ice');
  const [sweetnessId, setSweetnessId] = useState('50');
  const [milkId, setMilkId] = useState('default');
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  // Reset defaults whenever a new drink opens
  useEffect(() => {
    if (!drink) return;
    setSizeId('regular');
    setIceId('regular-ice');
    setSweetnessId('50');
    setMilkId('default');
    setQuantity(1);
    setAddedFeedback(false);
  }, [drink]);

  useEffect(() => {
    if (!drink) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drink, onClose]);

  if (!drink) return null;

  const sizeObj = DRINK_SIZES.find((s) => s.id === sizeId) ?? DRINK_SIZES[0];
  const iceObj = ICE_OPTIONS.find((o) => o.id === iceId) ?? ICE_OPTIONS[0];
  const sweetObj = SWEETNESS_OPTIONS.find((o) => o.id === sweetnessId) ?? SWEETNESS_OPTIONS[2];
  const milkObj = MILK_OPTIONS.find((o) => o.id === milkId) ?? MILK_OPTIONS[0];

  const unitPrice = +(
    drink.samplePrice +
    sizeObj.priceDelta +
    iceObj.priceDelta +
    sweetObj.priceDelta +
    milkObj.priceDelta
  ).toFixed(2);
  const lineTotal = +(unitPrice * quantity).toFixed(2);

  const handleConfirm = () => {
    const customSummary = `${iceObj.label} · ${sweetObj.label} sweet · ${milkObj.label}`;
    const lineId = `${drink.id}__${sizeObj.id}__${iceObj.id}__${sweetObj.id}__${milkObj.id}`;
    onAddToBag({
      id: lineId,
      kind: 'single',
      drinkId: drink.id,
      name: drink.name,
      image: drink.image,
      sizeLabel: `${sizeObj.label} (${sizeObj.oz})`,
      customizationSummary: customSummary,
      unitPrice,
      quantity,
    });
    setAddedFeedback(true);
    window.setTimeout(() => {
      setAddedFeedback(false);
      onClose();
    }, 650);
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="custom-modal-title"
      onClick={onClose}
    >
      <div className="custom-modal" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="modal-close custom-close"
          onClick={onClose}
          aria-label="Close drink customization"
        >
          <X size={16} />
        </button>

        <div className="custom-layout">
          <div className="custom-media" style={{ backgroundColor: drink.color }}>
            {drink.bestSeller && <span className="best-badge">Best Seller</span>}
            <img src={drink.image} alt={drink.name} className="custom-img" />
          </div>

          <div className="custom-body">
            <div className="custom-kicker">
              {drink.counter} · {drink.servingSize}
            </div>
            <h3 id="custom-modal-title" className="custom-title disp">
              {drink.name}
            </h3>
            <p className="custom-desc">{drink.description}</p>
            <p className="custom-ingredients">
              <strong>Ingredients:</strong> {drink.ingredients}
            </p>

            {/* Size */}
            <div className="opt-group">
              <div className="opt-label">Size</div>
              <div className="opt-pills" role="radiogroup" aria-label="Drink size">
                {DRINK_SIZES.map((sz) => (
                  <button
                    key={sz.id}
                    type="button"
                    role="radio"
                    aria-checked={sizeId === sz.id}
                    className={`opt-pill ${sizeId === sz.id ? 'active' : ''}`}
                    onClick={() => setSizeId(sz.id)}
                  >
                    <span>
                      {sz.label} ({sz.oz})
                    </span>
                    {sz.priceDelta > 0 && (
                      <span className="opt-delta">+${sz.priceDelta.toFixed(2)}</span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Ice */}
            <div className="opt-group">
              <div className="opt-label">Ice Level</div>
              <div className="opt-pills" role="radiogroup" aria-label="Ice level">
                {ICE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={iceId === opt.id}
                    className={`opt-pill ${iceId === opt.id ? 'active' : ''}`}
                    onClick={() => setIceId(opt.id)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Sweetness */}
            <div className="opt-group">
              <div className="opt-label">Sweetness</div>
              <div className="opt-pills" role="radiogroup" aria-label="Sweetness level">
                {SWEETNESS_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={sweetnessId === opt.id}
                    className={`opt-pill ${sweetnessId === opt.id ? 'active' : ''}`}
                    onClick={() => setSweetnessId(opt.id)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Milk */}
            <div className="opt-group">
              <div className="opt-label">Milk Option</div>
              <div className="opt-pills" role="radiogroup" aria-label="Milk option">
                {MILK_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={milkId === opt.id}
                    className={`opt-pill ${milkId === opt.id ? 'active' : ''}`}
                    onClick={() => setMilkId(opt.id)}
                  >
                    <span>{opt.label}</span>
                    {opt.priceDelta > 0 && (
                      <span className="opt-delta">+${opt.priceDelta.toFixed(2)}</span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="custom-summary">
              <span>
                {sizeObj.label} · {iceObj.label} · {sweetObj.label} · {milkObj.label}
              </span>
              <span className="custom-demo-tag">Sample options &amp; pricing (demo)</span>
            </div>

            <div className="custom-footer">
              <div className="qty-stepper" aria-label="Quantity selector">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  disabled={quantity <= 1}
                >
                  <Minus size={14} />
                </button>
                <span>{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  aria-label="Increase quantity"
                  disabled={quantity >= 10}
                >
                  <Plus size={14} />
                </button>
              </div>

              <button
                type="button"
                className={`custom-add-btn ${addedFeedback ? 'added' : ''}`}
                onClick={handleConfirm}
              >
                {addedFeedback ? (
                  <>
                    <Check size={16} /> Added to bag
                  </>
                ) : (
                  `Add to bag · $${lineTotal.toFixed(2)}`
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
