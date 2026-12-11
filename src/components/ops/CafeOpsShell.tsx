import { useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  ClipboardList,
  Coffee,
  LayoutGrid,
  Menu,
  PackageCheck,
  RotateCcw,
  Search,
  Store,
  X,
} from 'lucide-react';
import type { CafeOpsState, CafeOpsTab } from '../../types/cafeOps';

interface CafeOpsShellProps {
  activeTab: CafeOpsTab;
  onSelectTab: (tab: CafeOpsTab) => void;
  onExitToStorefront: () => void;
  onResetDemoShift: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  opsState: CafeOpsState;
  children: React.ReactNode;
}

export function CafeOpsShell({
  activeTab,
  onSelectTab,
  onExitToStorefront,
  onResetDemoShift,
  searchQuery,
  onSearchChange,
  opsState,
  children,
}: CafeOpsShellProps) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const activeQueueCount = opsState.orders.filter((o) =>
    ['queued', 'preparing', 'ready'].includes(o.status)
  ).length;
  const occupiedTablesCount = opsState.tables.filter((t) => t.status !== 'available').length;
  const lowStockCount =
    opsState.ingredients.filter((i) => i.current <= i.lowThreshold).length +
    opsState.unavailableDrinkIds.length;

  const navItems: {
    id: CafeOpsTab;
    label: string;
    icon: React.ReactNode;
    badge?: number;
    badgeTone?: 'accent' | 'warn';
  }[] = [
    {
      id: 'queue',
      label: 'Barista Queue',
      icon: <ClipboardList size={16} strokeWidth={1.5} />,
      badge: activeQueueCount,
      badgeTone: 'accent',
    },
    {
      id: 'pos',
      label: 'POS Register',
      icon: <Store size={16} strokeWidth={1.5} />,
    },
    {
      id: 'tables',
      label: 'Tables & Pickup',
      icon: <LayoutGrid size={16} strokeWidth={1.5} />,
      badge: occupiedTablesCount,
    },
    {
      id: 'inventory',
      label: 'Menu & Stock',
      icon: <PackageCheck size={16} strokeWidth={1.5} />,
      badge: lowStockCount > 0 ? lowStockCount : undefined,
      badgeTone: 'warn',
    },
    {
      id: 'analytics',
      label: 'Shift Analytics',
      icon: <BarChart3 size={16} strokeWidth={1.5} />,
    },
  ];

  const handleNavClick = (tab: CafeOpsTab) => {
    onSelectTab(tab);
    setMobileNavOpen(false);
  };

  return (
    <div className="ops-shell">
      {mobileNavOpen && (
        <div
          className="ops-sidebar-backdrop"
          onClick={() => setMobileNavOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`ops-sidebar ${mobileNavOpen ? 'open' : ''}`}
        aria-label="Café management navigation"
      >
        <div className="ops-sidebar-brand">
          <span className="ops-brand-mark" aria-hidden="true">
            <Coffee size={16} strokeWidth={1.8} />
          </span>
          <div className="ops-brand-text">
            <span className="ops-brand-name">SIP &amp; SWIRL</span>
            <span className="ops-brand-sub">Café Ops Console</span>
          </div>
          <button
            type="button"
            className="ops-mobile-close"
            onClick={() => setMobileNavOpen(false)}
            aria-label="Close navigation menu"
          >
            <X size={16} />
          </button>
        </div>

        <div className="ops-nav-group">
          <div className="ops-nav-caption">Floor &amp; Bar</div>
          <nav className="ops-nav-list">
            {navItems.slice(0, 3).map((item) => (
              <button
                key={item.id}
                type="button"
                className={`ops-nav-row ${activeTab === item.id ? 'active' : ''}`}
                onClick={() => handleNavClick(item.id)}
                aria-current={activeTab === item.id ? 'page' : undefined}
              >
                <span className="ops-nav-icon">{item.icon}</span>
                <span className="ops-nav-label">{item.label}</span>
                <span className="ops-nav-trailing">
                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <span className={`ops-nav-badge ${item.badgeTone ?? ''}`}>{item.badge}</span>
                  )}
                </span>
              </button>
            ))}
          </nav>
        </div>

        <div className="ops-nav-group">
          <div className="ops-nav-caption">Back of House</div>
          <nav className="ops-nav-list">
            {navItems.slice(3).map((item) => (
              <button
                key={item.id}
                type="button"
                className={`ops-nav-row ${activeTab === item.id ? 'active' : ''}`}
                onClick={() => handleNavClick(item.id)}
                aria-current={activeTab === item.id ? 'page' : undefined}
              >
                <span className="ops-nav-icon">{item.icon}</span>
                <span className="ops-nav-label">{item.label}</span>
                <span className="ops-nav-trailing">
                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <span className={`ops-nav-badge ${item.badgeTone ?? ''}`}>{item.badge}</span>
                  )}
                </span>
              </button>
            ))}
          </nav>
        </div>

        <div className="ops-sidebar-footer">
          <div className="ops-shift-card">
            <span className="ops-shift-dot" aria-hidden="true" />
            <div className="ops-shift-info">
              <strong>{opsState.shiftLabel}</strong>
              <span>{opsState.shiftOpen ? 'Shift Open · Live Sync' : 'Shift Closed'}</span>
            </div>
          </div>
          <button
            type="button"
            className="ops-nav-row ops-exit-row"
            onClick={onExitToStorefront}
          >
            <span className="ops-nav-icon">
              <ArrowLeft size={16} strokeWidth={1.5} />
            </span>
            <span className="ops-nav-label">Back to Storefront</span>
            <span className="ops-nav-trailing" />
          </button>
        </div>
      </aside>

      <div className="ops-main-wrap">
        <header className="ops-topbar">
          <div className="ops-topbar-left">
            <button
              type="button"
              className="ops-mobile-trigger"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={18} />
            </button>
            <div className="ops-search-wrap">
              <Search size={15} strokeWidth={1.5} className="ops-search-icon" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search tickets, guests, or drinks..."
                className="ops-search-input"
                aria-label="Search tickets, guests, or drinks"
              />
              {searchQuery && (
                <button
                  type="button"
                  className="ops-search-clear"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search"
                >
                  <X size={13} />
                </button>
              )}
            </div>
          </div>

          <div className="ops-topbar-right">
            <button
              type="button"
              className="ops-btn-ghost"
              onClick={onResetDemoShift}
              title="Reset demo shift orders and stock"
            >
              <RotateCcw size={14} strokeWidth={1.6} />
              <span>Reset Demo</span>
            </button>
            <button
              type="button"
              className="ops-btn-secondary"
              onClick={onExitToStorefront}
            >
              <ArrowLeft size={14} strokeWidth={1.6} />
              <span>Storefront</span>
            </button>
          </div>
        </header>

        <main className="ops-content">{children}</main>
      </div>
    </div>
  );
}
