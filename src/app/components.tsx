import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate } from "react-router";
import { formatINR, useAppState } from "./store";

export type IconName =
  | "grid"
  | "users"
  | "calendar"
  | "orders"
  | "menu"
  | "gift"
  | "megaphone"
  | "staff"
  | "box"
  | "chart"
  | "settings"
  | "help"
  | "search"
  | "bell"
  | "chevron"
  | "arrow"
  | "more"
  | "wallet"
  | "user"
  | "clock"
  | "trend"
  | "plus"
  | "filter"
  | "download"
  | "close"
  | "check"
  | "store"
  | "lock"
  | "edit"
  | "trash"
  | "eye"
  | "eyeOff"
  | "mail";

const paths: Record<IconName, React.ReactNode> = {
  grid: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="2" />
      <rect x="14" y="3" width="7" height="7" rx="2" />
      <rect x="3" y="14" width="7" height="7" rx="2" />
      <rect x="14" y="14" width="7" height="7" rx="2" />
    </>
  ),
  users: (
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4M8 3v4M3 10h18" />
      <path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01" />
    </>
  ),
  orders: (
    <>
      <path d="M6 2h12l2 4H4l2-4Z" />
      <path d="M5 6v15h14V6M9 10v7M15 10v7" />
    </>
  ),
  menu: <path d="M4 4h16v5H4zM4 15h7v5H4zM15 15h5v5h-5z" />,
  gift: (
    <>
      <path d="M20 12v9H4v-9M2 7h20v5H2zM12 7v14" />
      <path d="M12 7H7.5a2.5 2.5 0 1 1 2.45-3c.42 1.4 2.05 3 2.05 3ZM12 7h4.5a2.5 2.5 0 1 0-2.45-3C13.63 5.4 12 7 12 7Z" />
    </>
  ),
  megaphone: <path d="m3 11 18-5v12L3 14zM3 11v3M8 15l1.5 5h4L12 14" />,
  staff: (
    <>
      <circle cx="9" cy="8" r="4" />
      <path d="M3 21v-2a6 6 0 0 1 12 0v2M17 11h5M19.5 8.5v5" />
    </>
  ),
  box: (
    <>
      <path d="m21 8-9-5-9 5 9 5 9-5Z" />
      <path d="m3 8 9 5 9-5v8l-9 5-9-5Z" />
      <path d="M12 13v8" />
    </>
  ),
  chart: (
    <>
      <path d="M3 3v18h18" />
      <path d="m7 16 4-5 4 3 5-7" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-2.83 2.83-.06-.06A1.7 1.7 0 0 0 15 19.4a1.7 1.7 0 0 0-1 .6 1.7 1.7 0 0 0-.4 1v.1h-4v-.1a1.7 1.7 0 0 0-1.1-1.6 1.7 1.7 0 0 0-1.88.34l-.06.06-2.83-2.83.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-.6-1 1.7 1.7 0 0 0-1-.4h-.1v-4H3A1.7 1.7 0 0 0 4.6 8.5a1.7 1.7 0 0 0-.34-1.88l-.06-.06 2.83-2.83.06.06A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-.6 1.7 1.7 0 0 0 .4-1v-.1h4V3A1.7 1.7 0 0 0 15.5 4.6a1.7 1.7 0 0 0 1.88-.34l.06-.06 2.83 2.83-.06.06A1.7 1.7 0 0 0 19.4 9c.42.25.77.6 1 1 .15.32.23.66.23 1v.1h.47v4H21a1.7 1.7 0 0 0-1.6 1.1Z" />
    </>
  ),
  help: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.8 9a2.3 2.3 0 1 1 3.4 2c-.8.5-1.2.9-1.2 2M12 17h.01" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </>
  ),
  bell: <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M14 21h-4" />,
  chevron: <path d="m9 18 6-6-6-6" />,
  arrow: <path d="M5 12h14M14 7l5 5-5 5" />,
  more: (
    <>
      <circle cx="5" cy="12" r="1" />
      <circle cx="12" cy="12" r="1" />
      <circle cx="19" cy="12" r="1" />
    </>
  ),
  wallet: (
    <>
      <rect x="3" y="5" width="18" height="15" rx="3" />
      <path d="M16 10h5v5h-5a2.5 2.5 0 0 1 0-5Z" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  trend: (
    <>
      <path d="m3 17 6-6 4 4 8-9" />
      <path d="M15 6h6v6" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  filter: <path d="M4 5h16l-6 7v6l-4 2v-8Z" />,
  download: <path d="M12 3v12M7 10l5 5 5-5M4 21h16" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  check: <path d="m5 12 4 4L19 6" />,
  store: (
    <>
      <path d="M3 9 5 3h14l2 6M5 13v8h14v-8" />
      <path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" />
    </>
  ),
  lock: (
    <>
      <rect x="4" y="10" width="16" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    </>
  ),
  edit: <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />,
  trash: <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />,
  eye: (
    <>
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  eyeOff: (
    <>
      <path d="M17.9 17.9A10.9 10.9 0 0 1 12 19c-6.4 0-10-7-10-7a18.5 18.5 0 0 1 5.1-5.9M9.9 4.2A10 10 0 0 1 12 4c6.4 0 10 7 10 7a18.5 18.5 0 0 1-2.2 3.2" />
      <path d="M14.1 14.1a3 3 0 1 1-4.2-4.2M2 2l20 20" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </>
  ),
};

export function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return (
    <svg
      className="icon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}

export function Brand() {
  return (
    <Link to="/" className="brand" aria-label="ReDish home">
      <img className="brand-logo" src="/brand/redish-logo.png" alt="ReDish" />
    </Link>
  );
}

export function PageHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </div>
  );
}

export interface MenuOption {
  label: string;
  onClick: () => void;
  danger?: boolean;
}

export function ActionMenu({
  items,
  buttonClassName = "icon-plain",
  ariaLabel = "More options",
}: {
  items: MenuOption[];
  buttonClassName?: string;
  ariaLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number; openUp: boolean }>({
    top: 0,
    left: 0,
    openUp: false,
  });
  const btnRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        btnRef.current &&
        !btnRef.current.contains(target) &&
        menuRef.current &&
        !menuRef.current.contains(target)
      ) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onScrollOrResize = () => setOpen(false);
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScrollOrResize, true);
    window.addEventListener("resize", onScrollOrResize);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScrollOrResize, true);
      window.removeEventListener("resize", onScrollOrResize);
    };
  }, [open]);

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!open && btnRef.current) {
      const rect = btnRef.current.getBoundingClientRect();
      const estimatedHeight = items.length * 38 + 16;
      const openUp = rect.bottom + estimatedHeight > window.innerHeight - 12 && rect.top > estimatedHeight;
      setCoords({
        top: openUp ? rect.top - 6 : rect.bottom + 6,
        left: Math.max(12, rect.right),
        openUp,
      });
    }
    setOpen((v) => !v);
  };

  return (
    <div className="action-menu-wrap">
      <button
        ref={btnRef}
        type="button"
        className={buttonClassName}
        aria-label={ariaLabel}
        onClick={handleToggle}
      >
        <Icon name="more" />
      </button>
      {open &&
        createPortal(
          <div
            ref={menuRef}
            className="dropdown-menu portal-dropdown"
            style={{
              position: "fixed",
              top: coords.top,
              left: coords.left,
              transform: coords.openUp ? "translate(-100%, -100%)" : "translateX(-100%)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {items.map((item) => (
              <button
                key={item.label}
                type="button"
                className={`dropdown-item ${item.danger ? "danger" : ""}`}
                onClick={() => {
                  setOpen(false);
                  item.onClick();
                }}
              >
                {item.label}
              </button>
            ))}
          </div>,
          document.body
        )}
    </div>
  );
}

export function StatCard({
  label,
  value,
  delta,
  note,
  icon,
  accent,
  menuItems,
}: {
  label: string;
  value: string;
  delta: string;
  note: string;
  icon: IconName;
  accent: string;
  menuItems?: MenuOption[];
}) {
  return (
    <article className="stat-card">
      <div className={`stat-icon ${accent}`}>
        <Icon name={icon} />
      </div>
      <div className="stat-top">
        <span>{label}</span>
        {menuItems ? (
          <ActionMenu items={menuItems} buttonClassName="stat-more-btn" ariaLabel={`${label} options`} />
        ) : (
          <button type="button" aria-label="More options">
            <Icon name="more" />
          </button>
        )}
      </div>
      <strong className="stat-value">{value}</strong>
      <div className="stat-foot">
        <span className={delta.startsWith("+") ? "positive" : "neutral"}>{delta}</span>
        <small>{note}</small>
      </div>
    </article>
  );
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  wide = false,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  wide?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className={`modal-card ${wide ? "wide" : ""}`} onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <h3>{title}</h3>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
            <Icon name="close" size={16} />
          </button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>
  );
}

export function ToastContainer() {
  const { toasts, dismissToast } = useAppState();
  if (toasts.length === 0) return null;

  return (
    <div className="toast-stack" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast-item ${t.type}`}>
          <span className="toast-dot">
            <Icon name={t.type === "error" ? "close" : "check"} size={13} />
          </span>
          <span>{t.message}</span>
          <button type="button" onClick={() => dismissToast(t.id)} aria-label="Dismiss">
            <Icon name="close" size={13} />
          </button>
        </div>
      ))}
    </div>
  );
}

const navQuickLinks = [
  { label: "Overview Dashboard", path: "/", sub: "Workspace home" },
  { label: "Customers CRM", path: "/customers", sub: "Guest directory & LTV" },
  { label: "Reservations & Floor Plan", path: "/reservations", sub: "Calendar & tables" },
  { label: "Orders", path: "/orders", sub: "Dine-in, delivery & takeaway" },
  { label: "Menu Management", path: "/menu-management", sub: "Dishes & availability" },
  { label: "Loyalty & Rewards", path: "/loyalty", sub: "Points & redemptions" },
  { label: "Marketing & Campaigns", path: "/marketing", sub: "WhatsApp, SMS & Email" },
  { label: "Staff Management", path: "/staff", sub: "Team & shift schedules" },
  { label: "Inventory", path: "/inventory", sub: "Stock levels & suppliers" },
  { label: "Reports & Analytics", path: "/reports", sub: "Revenue & channel split" },
  { label: "Restaurant Settings", path: "/settings", sub: "Profile, POS & locations" },
  { label: "Help & Support", path: "/support", sub: "FAQs & support tickets" },
];

export function CommandSearchModal() {
  const { searchOpen, setSearchOpen, customers, orders, reservations, menuItems, staff } =
    useAppState();
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(!searchOpen);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [searchOpen, setSearchOpen]);

  useEffect(() => {
    if (searchOpen) {
      setQuery("");
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [searchOpen]);

  if (!searchOpen) return null;

  const q = query.trim().toLowerCase();

  const matchingNav = navQuickLinks.filter(
    (n) => !q || n.label.toLowerCase().includes(q) || n.sub.toLowerCase().includes(q)
  );
  const matchingCustomers = q
    ? customers
        .filter(
          (c) =>
            c.name.toLowerCase().includes(q) ||
            c.email.toLowerCase().includes(q) ||
            c.phone.toLowerCase().includes(q)
        )
        .slice(0, 4)
    : [];
  const matchingOrders = q
    ? orders
        .filter(
          (o) =>
            o.id.toLowerCase().includes(q) ||
            o.customer.toLowerCase().includes(q) ||
            o.items.toLowerCase().includes(q)
        )
        .slice(0, 4)
    : [];
  const matchingReservations = q
    ? reservations
        .filter(
          (r) =>
            r.guestName.toLowerCase().includes(q) ||
            r.table.toLowerCase().includes(q) ||
            r.phone.toLowerCase().includes(q)
        )
        .slice(0, 3)
    : [];
  const matchingMenu = q
    ? menuItems
        .filter(
          (m) =>
            m.name.toLowerCase().includes(q) || m.category.toLowerCase().includes(q)
        )
        .slice(0, 3)
    : [];
  const matchingStaff = q
    ? staff
        .filter((s) => s.name.toLowerCase().includes(q) || s.role.toLowerCase().includes(q))
        .slice(0, 3)
    : [];

  const go = (path: string) => {
    setSearchOpen(false);
    navigate(path);
  };

  const hasAny =
    matchingNav.length +
      matchingCustomers.length +
      matchingOrders.length +
      matchingReservations.length +
      matchingMenu.length +
      matchingStaff.length >
    0;

  return (
    <div className="modal-backdrop" onClick={() => setSearchOpen(false)} role="dialog" aria-modal="true">
      <div className="command-palette" onClick={(e) => e.stopPropagation()}>
        <div className="command-input-row">
          <Icon name="search" size={18} />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to menu, customer, order #RF-..., table, or dish..."
          />
          <button type="button" className="kbd-close" onClick={() => setSearchOpen(false)}>
            ESC
          </button>
        </div>
        <div className="command-results">
          {!hasAny && <div className="command-empty">No matching records found for “{query}”.</div>}

          {matchingCustomers.length > 0 && (
            <div className="command-group">
              <span>Customers</span>
              {matchingCustomers.map((c) => (
                <button key={c.id} type="button" onClick={() => go("/customers")}>
                  <strong>{c.name}</strong>
                  <small>
                    {c.category} · {c.orders} orders · {formatINR(c.spent)}
                  </small>
                </button>
              ))}
            </div>
          )}

          {matchingOrders.length > 0 && (
            <div className="command-group">
              <span>Orders</span>
              {matchingOrders.map((o) => (
                <button key={o.id} type="button" onClick={() => go("/orders")}>
                  <strong>
                    {o.id} · {o.customer}
                  </strong>
                  <small>
                    {o.type} · {formatINR(o.total)} · {o.status}
                  </small>
                </button>
              ))}
            </div>
          )}

          {matchingReservations.length > 0 && (
            <div className="command-group">
              <span>Reservations</span>
              {matchingReservations.map((r) => (
                <button key={r.id} type="button" onClick={() => go("/reservations")}>
                  <strong>{r.guestName}</strong>
                  <small>
                    {r.time} {r.period} · {r.guests} guests · {r.table}
                  </small>
                </button>
              ))}
            </div>
          )}

          {matchingMenu.length > 0 && (
            <div className="command-group">
              <span>Menu Items</span>
              {matchingMenu.map((m) => (
                <button key={m.id} type="button" onClick={() => go("/menu-management")}>
                  <strong>{m.name}</strong>
                  <small>
                    {m.category} · {formatINR(m.price)}
                  </small>
                </button>
              ))}
            </div>
          )}

          {matchingStaff.length > 0 && (
            <div className="command-group">
              <span>Staff</span>
              {matchingStaff.map((s) => (
                <button key={s.id} type="button" onClick={() => go("/staff")}>
                  <strong>{s.name}</strong>
                  <small>
                    {s.role} · {s.status}
                  </small>
                </button>
              ))}
            </div>
          )}

          {matchingNav.length > 0 && (
            <div className="command-group">
              <span>{q ? "Pages" : "Quick navigation"}</span>
              {matchingNav.slice(0, q ? 6 : 8).map((n) => (
                <button key={n.path} type="button" onClick={() => go(n.path)}>
                  <strong>{n.label}</strong>
                  <small>{n.sub}</small>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function GrowthPlanModal() {
  const { growthModalOpen, setGrowthModalOpen, showToast } = useAppState();
  return (
    <Modal
      open={growthModalOpen}
      onClose={() => setGrowthModalOpen(false)}
      title="ReDish Growth Plan"
      subtitle="Unlock multi-branch intelligence, automated WhatsApp win-backs, and AI demand forecasting."
      footer={
        <>
          <button
            type="button"
            className="button secondary"
            onClick={() => setGrowthModalOpen(false)}
          >
            Maybe later
          </button>
          <button
            type="button"
            className="button primary"
            onClick={() => {
              setGrowthModalOpen(false);
              showToast("14-day Growth Plan trial activated!");
            }}
          >
            Start 14-day free trial
          </button>
        </>
      }
    >
      <div className="growth-features">
        <div className="growth-price">
          <strong>₹4,999</strong>
          <span>/ month per outlet · Cancel anytime</span>
        </div>
        <ul>
          <li>
            <Icon name="check" size={15} /> Automated WhatsApp birthday & win-back journeys
          </li>
          <li>
            <Icon name="check" size={15} /> Multi-location inventory & central kitchen sync
          </li>
          <li>
            <Icon name="check" size={15} /> Smart table turn-time & wait-list predictions
          </li>
          <li>
            <Icon name="check" size={15} /> Custom GST & aggregator reconciliation exports
          </li>
        </ul>
      </div>
    </Modal>
  );
}
