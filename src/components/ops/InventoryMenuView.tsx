import { AlertTriangle, CheckCircle2, PackagePlus } from 'lucide-react';
import { DRINKS } from '../../data/drinks';
import type { IngredientStock } from '../../types/cafeOps';

interface InventoryMenuViewProps {
  ingredients: IngredientStock[];
  unavailableDrinkIds: string[];
  searchQuery: string;
  onRestockIngredient: (ingredientId: string, amount?: number) => void;
  onToggleDrinkAvailability: (drinkId: string) => void;
}

export function InventoryMenuView({
  ingredients,
  unavailableDrinkIds,
  searchQuery,
  onRestockIngredient,
  onToggleDrinkAvailability,
}: InventoryMenuViewProps) {
  const q = searchQuery.trim().toLowerCase();

  const filteredDrinks = DRINKS.filter(
    (d) => !q || d.name.toLowerCase().includes(q) || d.category.toLowerCase().includes(q)
  );

  const filteredIngredients = ingredients.filter(
    (i) => !q || i.name.toLowerCase().includes(q) || i.category.toLowerCase().includes(q)
  );

  const lowCount = ingredients.filter((i) => i.current <= i.lowThreshold).length;

  return (
    <section className="ops-view" aria-labelledby="inventory-heading">
      <div className="ops-view-head">
        <div>
          <h1 id="inventory-heading" className="ops-page-title">
            Menu &amp; Ingredient Stock
          </h1>
          <p className="ops-page-desc">
            86 sold-out drinks across POS &amp; Storefront, or restock bar ingredients when levels dip.
          </p>
        </div>
        {lowCount > 0 && (
          <span className="ops-alert-pill">
            <AlertTriangle size={14} /> {lowCount} low stock {lowCount === 1 ? 'item' : 'items'}
          </span>
        )}
      </div>

      <div className="inv-section">
        <div className="ops-section-head">
          <h2>Menu Availability (POS &amp; Storefront Sync)</h2>
          <span className="ops-section-meta">
            {DRINKS.length - unavailableDrinkIds.length} of {DRINKS.length} active
          </span>
        </div>

        <div className="inv-menu-grid">
          {filteredDrinks.map((drink) => {
            const is86 = unavailableDrinkIds.includes(drink.id);
            return (
              <div key={drink.id} className={`inv-drink-row ${is86 ? 'is-86' : ''}`}>
                <img src={drink.image} alt={drink.name} className="inv-drink-img" />
                <div className="inv-drink-meta">
                  <strong>{drink.name}</strong>
                  <span>
                    ${drink.samplePrice.toFixed(2)} · {drink.servingSize}
                  </span>
                </div>
                <button
                  type="button"
                  className={`inv-toggle-btn ${is86 ? 'sold-out' : 'in-stock'}`}
                  onClick={() => onToggleDrinkAvailability(drink.id)}
                  aria-pressed={is86}
                >
                  {is86 ? "86'd · Restore" : 'In Stock'}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <div className="inv-section">
        <div className="ops-section-head">
          <h2>Bar Ingredients</h2>
          <span className="ops-section-meta">{filteredIngredients.length} tracked items</span>
        </div>

        <div className="inv-stock-grid">
          {filteredIngredients.map((ing) => {
            const pct = Math.min(100, Math.round((ing.current / ing.capacity) * 100));
            const isLow = ing.current <= ing.lowThreshold;

            return (
              <article key={ing.id} className={`inv-stock-card ${isLow ? 'low' : ''}`}>
                <header className="inv-stock-head">
                  <div>
                    <span className="inv-stock-cat">{ing.category}</span>
                    <h3>{ing.name}</h3>
                  </div>
                  {isLow ? (
                    <span className="inv-badge-low">
                      <AlertTriangle size={12} /> Low
                    </span>
                  ) : (
                    <span className="inv-badge-ok">
                      <CheckCircle2 size={12} /> OK
                    </span>
                  )}
                </header>

                <div className="inv-stock-meter">
                  <div className="inv-stock-numbers">
                    <strong>
                      {ing.current} {ing.unit}
                    </strong>
                    <span>
                      / {ing.capacity} {ing.unit} ({pct}%)
                    </span>
                  </div>
                  <div className="inv-progress-track" aria-hidden="true">
                    <div
                      className={`inv-progress-fill ${isLow ? 'low' : ''}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <footer className="inv-stock-foot">
                  <button
                    type="button"
                    className="ops-btn-secondary ops-btn-sm"
                    disabled={ing.current >= ing.capacity}
                    onClick={() => onRestockIngredient(ing.id, Math.round(ing.capacity * 0.25))}
                  >
                    +25%
                  </button>
                  <button
                    type="button"
                    className="ops-btn-primary ops-btn-sm"
                    disabled={ing.current >= ing.capacity}
                    onClick={() => onRestockIngredient(ing.id)}
                  >
                    <PackagePlus size={14} /> Restock Full
                  </button>
                </footer>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
