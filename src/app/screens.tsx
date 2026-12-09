import { useState } from "react";
import { Link, NavLink, Outlet, useParams } from "react-router";

type IconName =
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
  | "lock";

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
  menu: (
    <>
      <path d="M4 4h16v5H4zM4 15h7v5H4zM15 15h5v5h-5z" />
    </>
  ),
  gift: (
    <>
      <path d="M20 12v9H4v-9M2 7h20v5H2zM12 7v14" />
      <path d="M12 7H7.5a2.5 2.5 0 1 1 2.45-3c.42 1.4 2.05 3 2.05 3ZM12 7h4.5a2.5 2.5 0 1 0-2.45-3C13.63 5.4 12 7 12 7Z" />
    </>
  ),
  megaphone: (
    <>
      <path d="m3 11 18-5v12L3 14zM3 11v3M8 15l1.5 5h4L12 14" />
    </>
  ),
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
  bell: (
    <>
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M14 21h-4" />
    </>
  ),
  chevron: <path d="m9 18 6-6-6-6" />,
  arrow: (
    <>
      <path d="M5 12h14M14 7l5 5-5 5" />
    </>
  ),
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
  download: (
    <>
      <path d="M12 3v12M7 10l5 5 5-5M4 21h16" />
    </>
  ),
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
};

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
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

const navigation: { label: string; path: string; icon: IconName }[] = [
  { label: "Overview", path: "/", icon: "grid" },
  { label: "Customers", path: "/customers", icon: "users" },
  { label: "Reservations", path: "/reservations", icon: "calendar" },
  { label: "Orders", path: "/orders", icon: "orders" },
  { label: "Menu Management", path: "/menu-management", icon: "menu" },
  { label: "Loyalty & Rewards", path: "/loyalty", icon: "gift" },
  { label: "Marketing", path: "/marketing", icon: "megaphone" },
  { label: "Staff Management", path: "/staff", icon: "staff" },
  { label: "Inventory", path: "/inventory", icon: "box" },
  { label: "Reports & Analytics", path: "/reports", icon: "chart" },
];

function Brand() {
  return (
    <Link to="/" className="brand" aria-label="ReDish home">
      <img className="brand-logo" src="/brand/redish-logo.png" alt="ReDish" />
    </Link>
  );
}

export function AppShell() {
  const [mobileOpen, setMobileOpen] = useState(false);
  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? "open" : ""}`}>
        <div className="sidebar-top">
          <Brand />
          <button
            className="icon-btn mobile-only"
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
          >
            <Icon name="close" />
          </button>
        </div>
        <nav className="sidebar-nav">
          <div className="nav-label">Workspace</div>
          {navigation.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
            >
              <Icon name={item.icon} />
              <span>{item.label}</span>
            </NavLink>
          ))}
          <div className="nav-label lower">Account</div>
          <NavLink to="/settings" className="nav-item">
            <Icon name="settings" />
            <span>Settings</span>
          </NavLink>
          <NavLink to="/support" className="nav-item">
            <Icon name="help" />
            <span>Help & Support</span>
          </NavLink>
        </nav>
        <div className="sidebar-promo">
          <div className="promo-icon">
            <Icon name="gift" size={17} />
          </div>
          <div>
            <strong>Unlock more insights</strong>
            <p>Explore the Growth plan</p>
          </div>
          <Icon name="arrow" size={15} />
        </div>
        <div className="venue-mini">
          <div className="avatar square">SP</div>
          <div>
            <strong>Saffron Plate</strong>
            <span>Indiranagar, Bengaluru</span>
          </div>
          <Icon name="chevron" size={15} />
        </div>
      </aside>
      {mobileOpen && (
        <button
          className="sidebar-scrim"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation"
        />
      )}
      <main className="main">
        <header className="topbar">
          <button
            className="mobile-menu-btn"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation"
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
          <div className="mobile-brand">
            <Brand />
          </div>
          <label className="search-box">
            <Icon name="search" size={18} />
            <input placeholder="Search customers, orders, reservations..." />
            <kbd>⌘ K</kbd>
          </label>
          <div className="top-actions">
            <button className="date-control">
              <Icon name="calendar" size={17} />
              <span>14 May – 20 May</span>
              <Icon name="chevron" size={13} />
            </button>
            <button className="icon-btn hide-mobile" aria-label="Help">
              <Icon name="help" />
            </button>
            <button className="icon-btn notification" aria-label="Notifications">
              <Icon name="bell" />
              <i></i>
            </button>
            <button className="profile-button">
              <div className="avatar">AK</div>
              <div>
                <strong>Arjun Kapoor</strong>
                <span>Owner</span>
              </div>
              <Icon name="chevron" size={14} />
            </button>
          </div>
        </header>
        <div className="content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

const formatMoney = (value: string) => `₹${value}`;

function PageHeading({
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

function StatCard({
  label,
  value,
  delta,
  note,
  icon,
  accent,
}: {
  label: string;
  value: string;
  delta: string;
  note: string;
  icon: IconName;
  accent: string;
}) {
  return (
    <article className="stat-card">
      <div className={`stat-icon ${accent}`}>
        <Icon name={icon} />
      </div>
      <div className="stat-top">
        <span>{label}</span>
        <button aria-label="More options">
          <Icon name="more" />
        </button>
      </div>
      <strong className="stat-value">{value}</strong>
      <div className="stat-foot">
        <span className={delta.startsWith("+") ? "positive" : "neutral"}>{delta}</span>
        <small>{note}</small>
      </div>
    </article>
  );
}

const orders = [
  {
    id: "#RF-2841",
    name: "Kavya Sharma",
    type: "Dine-in",
    items: "Paneer Tikka, Dal Makhani +2",
    time: "12:42 PM",
    total: "2,480",
    status: "Preparing",
    initials: "KS",
    color: "peach",
  },
  {
    id: "#RF-2840",
    name: "Rohan Mehta",
    type: "Delivery",
    items: "Butter Chicken, Garlic Naan +1",
    time: "12:28 PM",
    total: "1,840",
    status: "On the way",
    initials: "RM",
    color: "blue",
  },
  {
    id: "#RF-2839",
    name: "Sneha Iyer",
    type: "Takeaway",
    items: "Veg Biryani, Raita",
    time: "12:15 PM",
    total: "920",
    status: "Ready",
    initials: "SI",
    color: "green",
  },
  {
    id: "#RF-2838",
    name: "Aditya Rao",
    type: "Dine-in",
    items: "Tandoori Platter +3",
    time: "11:56 AM",
    total: "3,260",
    status: "Completed",
    initials: "AR",
    color: "purple",
  },
];

export function OverviewPage() {
  const [chartRange, setChartRange] = useState("Weekly");
  return (
    <div className="page">
      <PageHeading
        eyebrow="Monday, 20 May"
        title="Good morning, Arjun"
        description="Here’s what’s happening at Saffron Plate today."
        action={
          <div className="heading-actions">
            <button className="button secondary">
              <Icon name="download" />
              Export
            </button>
            <Link to="/orders" className="button primary">
              <Icon name="plus" />
              New order
            </Link>
          </div>
        }
      />
      <section className="stats-grid">
        <StatCard
          label="Total Revenue"
          value={formatMoney("4,82,640")}
          delta="+12.5%"
          note="vs last week"
          icon="wallet"
          accent="terracotta"
        />
        <StatCard
          label="Total Orders"
          value="1,284"
          delta="+8.2%"
          note="vs last week"
          icon="orders"
          accent="sage"
        />
        <StatCard
          label="Active Customers"
          value="3,842"
          delta="+6.8%"
          note="vs last week"
          icon="users"
          accent="gold"
        />
        <StatCard
          label="Reservations"
          value="164"
          delta="+16 today"
          note="across 24 tables"
          icon="calendar"
          accent="blue"
        />
        <StatCard
          label="Repeat Rate"
          value="68.4%"
          delta="+3.1%"
          note="vs last month"
          icon="trend"
          accent="violet"
        />
      </section>
      <section className="dashboard-grid">
        <article className="panel chart-panel">
          <div className="panel-head">
            <div>
              <h2>Revenue analytics</h2>
              <p>Revenue performance across all order channels</p>
            </div>
            <div className="segmented">
              {["Daily", "Weekly", "Monthly"].map((x) => (
                <button
                  key={x}
                  className={chartRange === x ? "selected" : ""}
                  onClick={() => setChartRange(x)}
                >
                  {x}
                </button>
              ))}
            </div>
          </div>
          <div className="chart-summary">
            <div>
              <span>Gross revenue</span>
              <strong>{formatMoney("4,82,640")}</strong>
            </div>
            <span className="up-pill">↗ 12.5%</span>
            <div className="legend">
              <i></i>This week <i></i>Last week
            </div>
          </div>
          <div className="revenue-chart">
            <div className="y-labels">
              <span>₹80k</span>
              <span>₹60k</span>
              <span>₹40k</span>
              <span>₹20k</span>
              <span>₹0</span>
            </div>
            <svg viewBox="0 0 700 220" preserveAspectRatio="none" aria-label="Weekly revenue chart">
              <defs>
                <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#fb5735" stopOpacity=".2" />
                  <stop offset="100%" stopColor="#fb5735" stopOpacity="0" />
                </linearGradient>
              </defs>
              {[20, 65, 110, 155, 200].map((y) => (
                <line
                  key={y}
                  x1="0"
                  x2="700"
                  y1={y}
                  y2={y}
                  stroke="#eee9e3"
                  strokeDasharray="4 5"
                />
              ))}
              <path
                d="M0 170 C60 155 75 150 115 158 S190 135 230 144 S305 125 350 130 S435 90 468 105 S550 76 585 88 S650 50 700 62"
                fill="none"
                stroke="#c8bdb2"
                strokeWidth="2"
                strokeDasharray="5 5"
              />
              <path
                d="M0 180 C55 175 82 128 118 138 S185 125 232 105 S305 118 350 86 S420 74 468 82 S535 42 585 57 S650 22 700 33 L700 220 L0 220Z"
                fill="url(#area)"
              />
              <path
                d="M0 180 C55 175 82 128 118 138 S185 125 232 105 S305 118 350 86 S420 74 468 82 S535 42 585 57 S650 22 700 33"
                fill="none"
                stroke="#fb5735"
                strokeWidth="3"
              />
              <circle cx="468" cy="82" r="5" fill="#fff" stroke="#fb5735" strokeWidth="3" />
            </svg>
            <div className="x-labels">
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((x) => (
                <span key={x}>{x}</span>
              ))}
            </div>
          </div>
        </article>
        <article className="panel reservation-panel">
          <div className="panel-head">
            <div>
              <h2>Upcoming reservations</h2>
              <p>Next 4 hours</p>
            </div>
            <Link to="/reservations" className="text-link">
              View all <Icon name="arrow" size={14} />
            </Link>
          </div>
          <div className="reservation-list">
            {[
              ["12:30", "Meera & family", "6 guests", "T-08", "Confirmed"],
              ["1:00", "Vikram Malhotra", "2 guests", "T-12", "Confirmed"],
              ["1:30", "Neha Kulkarni", "4 guests", "T-04", "Pending"],
              ["2:15", "Rahul & friends", "8 guests", "T-18", "Confirmed"],
            ].map((r, i) => (
              <div className="reservation-row" key={r[1]}>
                <div className="time-block">
                  <strong>{r[0]}</strong>
                  <span>{i < 2 ? "PM" : "PM"}</span>
                </div>
                <div className="res-info">
                  <strong>{r[1]}</strong>
                  <span>
                    {r[2]} · {r[3]}
                  </span>
                </div>
                <span className={`status ${r[4].toLowerCase()}`}>{r[4]}</span>
              </div>
            ))}
          </div>
          <Link to="/reservations" className="button secondary full">
            <Icon name="plus" />
            Add reservation
          </Link>
        </article>
      </section>
      <section className="lower-grid">
        <article className="panel orders-panel">
          <div className="panel-head">
            <div>
              <h2>Recent orders</h2>
              <p>Live order activity across channels</p>
            </div>
            <Link to="/orders" className="text-link">
              View all orders <Icon name="arrow" size={14} />
            </Link>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Time</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td>
                      <strong>{o.id}</strong>
                      <span>{o.type}</span>
                    </td>
                    <td>
                      <div className="customer-cell">
                        <div className={`avatar tiny ${o.color}`}>{o.initials}</div>
                        <strong>{o.name}</strong>
                      </div>
                    </td>
                    <td className="muted">{o.items}</td>
                    <td className="muted">{o.time}</td>
                    <td>
                      <strong>{formatMoney(o.total)}</strong>
                    </td>
                    <td>
                      <span className={`status ${o.status.toLowerCase().replaceAll(" ", "-")}`}>
                        {o.status}
                      </span>
                    </td>
                    <td>
                      <Icon name="more" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>
        <article className="panel top-items">
          <div className="panel-head">
            <div>
              <h2>Top-selling items</h2>
              <p>This week</p>
            </div>
            <button className="icon-plain">
              <Icon name="more" />
            </button>
          </div>
          {[
            ["01", "Butter Chicken", "Main course", "248", "₹1,66,160"],
            ["02", "Paneer Tikka", "Starters", "192", "₹1,13,280"],
            ["03", "Veg Biryani", "Rice & Biryani", "167", "₹86,840"],
            ["04", "Dal Makhani", "Main course", "143", "₹68,640"],
          ].map((x, i) => (
            <div className="dish-row" key={x[1]}>
              <span className="rank">{x[0]}</span>
              <div className={`dish-thumb dish-${i + 1}`}></div>
              <div>
                <strong>{x[1]}</strong>
                <span>{x[2]}</span>
              </div>
              <div className="dish-sales">
                <strong>{x[3]}</strong>
                <span>{x[4]}</span>
              </div>
            </div>
          ))}
        </article>
      </section>
      <section className="insights-grid">
        <article className="panel activity-card">
          <div className="panel-head">
            <div>
              <h2>Customer activity</h2>
              <p>Last 7 days</p>
            </div>
            <span className="up-pill">+8.4%</span>
          </div>
          <div className="activity-body">
            <div className="donut">
              <div>
                <strong>684</strong>
                <span>customers</span>
              </div>
            </div>
            <div className="activity-legend">
              <span>
                <i className="new"></i>
                <b>New customers</b>
                <strong>184</strong>
              </span>
              <span>
                <i className="returning"></i>
                <b>Returning</b>
                <strong>392</strong>
              </span>
              <span>
                <i className="inactive"></i>
                <b>Reactivated</b>
                <strong>108</strong>
              </span>
            </div>
          </div>
        </article>
        <article className="panel feedback-card">
          <div className="panel-head">
            <div>
              <h2>Recent feedback</h2>
              <p>
                Average rating <b>4.8</b> / 5
              </p>
            </div>
            <Link to="/customers" className="text-link">
              View all <Icon name="arrow" size={14} />
            </Link>
          </div>
          <div className="feedback">
            <div className="avatar tiny peach">PN</div>
            <div>
              <strong>Priya Nair</strong>
              <span className="stars">★★★★★</span>
              <p>
                “The service was exceptional and the butter chicken was incredible. Will definitely
                visit again!”
              </p>
              <small>2 hours ago · Dine-in</small>
            </div>
          </div>
        </article>
      </section>
    </div>
  );
}

const customers = [
  [
    "Ananya Desai",
    "ananya.d@gmail.com",
    "+91 98765 43120",
    "32",
    "₹42,860",
    "18 May 2025",
    "VIP",
    "AD",
    "peach",
  ],
  [
    "Mohit Khanna",
    "mohit.k@gmail.com",
    "+91 98112 89012",
    "18",
    "₹24,520",
    "17 May 2025",
    "Regular",
    "MK",
    "blue",
  ],
  [
    "Diya Menon",
    "diya.menon@gmail.com",
    "+91 98470 22891",
    "4",
    "₹6,840",
    "16 May 2025",
    "New",
    "DM",
    "green",
  ],
  [
    "Kabir Sethi",
    "kabir.sethi@gmail.com",
    "+91 99876 31094",
    "25",
    "₹31,200",
    "12 May 2025",
    "VIP",
    "KS",
    "purple",
  ],
  [
    "Nisha Patel",
    "nisha.p@gmail.com",
    "+91 97243 81288",
    "11",
    "₹15,730",
    "08 May 2025",
    "Regular",
    "NP",
    "gold",
  ],
  [
    "Varun Joshi",
    "varun.j@gmail.com",
    "+91 97655 69210",
    "2",
    "₹2,960",
    "22 Mar 2025",
    "Inactive",
    "VJ",
    "gray",
  ],
];

export function CustomersPage() {
  return (
    <div className="page">
      <PageHeading
        eyebrow="CRM"
        title="Customers"
        description="Understand your guests, build relationships, and grow loyalty."
        action={
          <button className="button primary">
            <Icon name="plus" />
            Add customer
          </button>
        }
      />
      <div className="mini-stats">
        <div>
          <span>Total customers</span>
          <strong>3,842</strong>
          <small>+184 this month</small>
        </div>
        <div>
          <span>New customers</span>
          <strong>184</strong>
          <small>Last 30 days</small>
        </div>
        <div>
          <span>VIP customers</span>
          <strong>426</strong>
          <small>11.1% of total</small>
        </div>
        <div>
          <span>Avg. lifetime value</span>
          <strong>₹12,560</strong>
          <small>+8.2% this quarter</small>
        </div>
      </div>
      <article className="panel data-panel">
        <div className="toolbar">
          <label className="table-search">
            <Icon name="search" />
            <input placeholder="Search by name, phone or email" />
          </label>
          <button className="button secondary">
            <Icon name="filter" />
            All categories
          </button>
          <button className="button secondary">
            <Icon name="calendar" />
            Last 30 days
          </button>
          <span className="toolbar-spacer"></span>
          <button className="button secondary icon-only">
            <Icon name="download" />
          </button>
        </div>
        <div className="table-wrap">
          <table className="customer-table">
            <thead>
              <tr>
                <th>
                  <input type="checkbox" />
                </th>
                <th>Customer</th>
                <th>Contact</th>
                <th>Total orders</th>
                <th>Total spending</th>
                <th>Last visit</th>
                <th>Category</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c[0]}>
                  <td>
                    <input type="checkbox" />
                  </td>
                  <td>
                    <div className="customer-cell">
                      <div className={`avatar ${c[8]}`}>{c[7]}</div>
                      <div>
                        <strong>{c[0]}</strong>
                        <span>Customer since 2024</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <strong className="normal">{c[1]}</strong>
                    <span>{c[2]}</span>
                  </td>
                  <td>
                    <strong>{c[3]}</strong>
                  </td>
                  <td>
                    <strong>{c[4]}</strong>
                  </td>
                  <td className="muted">{c[5]}</td>
                  <td>
                    <span className={`category ${c[6].toLowerCase()}`}>{c[6]}</span>
                  </td>
                  <td>
                    <Icon name="more" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="pagination">
          <span>Showing 1–6 of 3,842 customers</span>
          <div>
            <button disabled>Previous</button>
            <button className="current">1</button>
            <button>2</button>
            <button>3</button>
            <button>Next</button>
          </div>
        </div>
      </article>
    </div>
  );
}

export function ReservationsPage() {
  const [view, setView] = useState("Calendar");
  const dates = ["Mon 19", "Tue 20", "Wed 21", "Thu 22", "Fri 23", "Sat 24", "Sun 25"];
  return (
    <div className="page">
      <PageHeading
        eyebrow="Front of house"
        title="Reservations"
        description="Manage bookings and maximize table occupancy."
        action={
          <button className="button primary">
            <Icon name="plus" />
            New reservation
          </button>
        }
      />
      <div className="reservation-toolbar">
        <div className="segmented large">
          {["Calendar", "List", "Floor plan"].map((x) => (
            <button key={x} className={view === x ? "selected" : ""} onClick={() => setView(x)}>
              {x}
            </button>
          ))}
        </div>
        <div className="heading-actions">
          <button className="button secondary">Today</button>
          <button className="button secondary icon-only">‹</button>
          <button className="button secondary icon-only">›</button>
          <strong>19 – 25 May 2025</strong>
        </div>
      </div>
      <section className="reservation-layout">
        <article className="panel calendar-card">
          <div className="week-head">
            <span>Time</span>
            {dates.map((d, i) => (
              <div className={i === 1 ? "today" : ""} key={d}>
                <span>{d.split(" ")[0]}</span>
                <strong>{d.split(" ")[1]}</strong>
              </div>
            ))}
          </div>
          <div className="week-body">
            {["11 AM", "12 PM", "1 PM", "2 PM", "3 PM", "4 PM"].map((t, row) => (
              <div className="calendar-row" key={t}>
                <span>{t}</span>
                {dates.map((_, col) => (
                  <div key={col}>
                    {((row + col) % 4 === 0 || (row === 1 && col === 1)) && (
                      <div className={`booking b${(row + col) % 3}`}>
                        <strong>
                          {["R. Mehta", "Meera & family", "D. Menon"][(row + col) % 3]}
                        </strong>
                        <span>
                          {[2, 6, 4][(row + col) % 3]} guests · T-
                          {String(row * 2 + col + 2).padStart(2, "0")}
                        </span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </article>
        <aside className="panel availability">
          <div className="panel-head">
            <div>
              <h2>Table availability</h2>
              <p>Tuesday, 20 May</p>
            </div>
            <span className="status confirmed">Live</span>
          </div>
          <div className="occupancy">
            <div className="ring">
              <strong>72%</strong>
              <span>occupied</span>
            </div>
            <div>
              <strong>18 / 24</strong>
              <span>Tables occupied</span>
              <strong>6</strong>
              <span>Tables available</span>
            </div>
          </div>
          <h3>Next arrivals</h3>
          {[
            ["12:30", "Meera & family", "6 guests · T-08"],
            ["1:00", "Vikram Malhotra", "2 guests · T-12"],
            ["1:30", "Neha Kulkarni", "4 guests · T-04"],
          ].map((x) => (
            <div className="next-arrival" key={x[1]}>
              <strong>{x[0]}</strong>
              <div>
                <b>{x[1]}</b>
                <span>{x[2]}</span>
              </div>
              <Icon name="chevron" />
            </div>
          ))}
        </aside>
      </section>
    </div>
  );
}

const pageData: Record<
  string,
  {
    title: string;
    eyebrow: string;
    description: string;
    action: string;
    metrics: [string, string, string][];
  }
> = {
  orders: {
    title: "Orders",
    eyebrow: "Operations",
    description: "Track and manage every order from kitchen to customer.",
    action: "Create order",
    metrics: [
      ["Today’s orders", "186", "+12.4%"],
      ["Revenue", "₹1,28,420", "+8.7%"],
      ["Avg. order value", "₹690", "+2.1%"],
    ],
  },
  "menu-management": {
    title: "Menu Management",
    eyebrow: "Catalogue",
    description: "Manage dishes, pricing, categories, and availability.",
    action: "Add menu item",
    metrics: [
      ["Menu items", "84", "Across 9 categories"],
      ["Available now", "76", "90.4% of menu"],
      ["Top item", "Butter Chicken", "248 sold this week"],
    ],
  },
  loyalty: {
    title: "Loyalty & Rewards",
    eyebrow: "Retention",
    description: "Build rewarding relationships with your most valuable guests.",
    action: "Create reward",
    metrics: [
      ["Active members", "2,468", "+142 this month"],
      ["Points issued", "84,200", "Last 30 days"],
      ["Rewards redeemed", "342", "18.4% redemption"],
    ],
  },
  marketing: {
    title: "Marketing & Campaigns",
    eyebrow: "Growth",
    description: "Create targeted campaigns that bring guests back.",
    action: "New campaign",
    metrics: [
      ["Active campaigns", "8", "3 scheduled"],
      ["Messages delivered", "18,420", "97.8% delivery"],
      ["Conversion rate", "12.6%", "+2.8% this month"],
    ],
  },
  staff: {
    title: "Staff Management",
    eyebrow: "Team",
    description: "Manage your team, roles, schedules, and performance.",
    action: "Add team member",
    metrics: [
      ["Team members", "38", "32 active today"],
      ["On shift", "24", "Next change at 4 PM"],
      ["Attendance", "96.8%", "This month"],
    ],
  },
  inventory: {
    title: "Inventory",
    eyebrow: "Stock control",
    description: "Stay on top of ingredients, vendors, and purchase orders.",
    action: "Add stock",
    metrics: [
      ["Inventory value", "₹4,28,600", "Across 186 items"],
      ["Low stock", "12", "Requires attention"],
      ["Purchase orders", "6", "3 arriving today"],
    ],
  },
  reports: {
    title: "Reports & Analytics",
    eyebrow: "Intelligence",
    description: "Turn restaurant data into clear business decisions.",
    action: "Export report",
    metrics: [
      ["Net revenue", "₹18.4L", "This month"],
      ["Customer retention", "68.4%", "+3.1%"],
      ["Gross margin", "64.2%", "+1.8%"],
    ],
  },
  settings: {
    title: "Restaurant Settings",
    eyebrow: "Account",
    description: "Manage your restaurant profile, preferences, and integrations.",
    action: "Save changes",
    metrics: [
      ["Profile completion", "92%", "Almost there"],
      ["Integrations", "6", "All connected"],
      ["Locations", "2", "Both active"],
    ],
  },
  support: {
    title: "Help & Support",
    eyebrow: "ReDish support",
    description: "Find answers or get help from our restaurant success team.",
    action: "Contact support",
    metrics: [
      ["Avg. response", "8 min", "During business hours"],
      ["Open tickets", "1", "Awaiting your reply"],
      ["System status", "Operational", "All services online"],
    ],
  },
};

const genericRows = [
  ["#RF-2854", "Aarav Malhotra", "Dine-in", "12:48 PM", "₹1,860", "Preparing"],
  ["#RF-2853", "Sara Fernandes", "Delivery", "12:41 PM", "₹980", "Confirmed"],
  ["#RF-2852", "Vivaan Shah", "Takeaway", "12:32 PM", "₹2,240", "Ready"],
  ["#RF-2851", "Ishita Bose", "Dine-in", "12:20 PM", "₹1,480", "Completed"],
  ["#RF-2850", "Arjun Pillai", "Delivery", "12:08 PM", "₹760", "Completed"],
];

export function ManagementPage() {
  const { section = "orders" } = useParams();
  const data = pageData[section] || pageData.orders;
  return (
    <div className="page">
      <PageHeading
        eyebrow={data.eyebrow}
        title={data.title}
        description={data.description}
        action={
          <button className="button primary">
            <Icon name={data.action.startsWith("Export") ? "download" : "plus"} />
            {data.action}
          </button>
        }
      />
      <div className="mini-stats three">
        {data.metrics.map((m) => (
          <div key={m[0]}>
            <span>{m[0]}</span>
            <strong>{m[1]}</strong>
            <small>{m[2]}</small>
          </div>
        ))}
      </div>
      {section === "menu-management" ? (
        <MenuContent />
      ) : section === "reports" ? (
        <ReportsContent />
      ) : (
        <GenericTable section={section} />
      )}
    </div>
  );
}

function GenericTable({ section }: { section: string }) {
  return (
    <article className="panel data-panel">
      <div className="toolbar">
        <label className="table-search">
          <Icon name="search" />
          <input placeholder={`Search ${pageData[section]?.title.toLowerCase() || "records"}...`} />
        </label>
        <button className="button secondary">
          <Icon name="filter" />
          Filter
        </button>
        <button className="button secondary">
          <Icon name="calendar" />
          This month
        </button>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Reference</th>
              <th>Customer / Name</th>
              <th>Type</th>
              <th>Updated</th>
              <th>Amount</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {genericRows.map((r) => (
              <tr key={r[0]}>
                {r.slice(0, 5).map((v, i) => (
                  <td key={v}>
                    {i === 0 || i === 1 ? <strong>{v}</strong> : <span className="muted">{v}</span>}
                  </td>
                ))}
                <td>
                  <span className={`status ${r[5].toLowerCase()}`}>{r[5]}</span>
                </td>
                <td>
                  <Icon name="more" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </article>
  );
}

function MenuContent() {
  const items = [
    ["Butter Chicken", "Tender chicken, tomato, butter & fenugreek", "₹670", "Popular", "orange"],
    ["Paneer Tikka", "Charred cottage cheese, peppers & spices", "₹590", "Featured", "green"],
    ["Lucknowi Biryani", "Aromatic basmati rice, saffron & spices", "₹520", "Popular", "gold"],
    ["Dal Makhani", "Slow-cooked black lentils, cream & butter", "₹480", "", "brown"],
  ];
  return (
    <>
      <div className="toolbar menu-toolbar">
        <div className="segmented large">
          {["All items", "Starters", "Mains", "Biryani", "Desserts"].map((x, i) => (
            <button className={i === 0 ? "selected" : ""} key={x}>
              {x}
            </button>
          ))}
        </div>
        <label className="table-search">
          <Icon name="search" />
          <input placeholder="Search menu" />
        </label>
      </div>
      <div className="menu-grid">
        {items.map((x, i) => (
          <article className="menu-card" key={x[0]}>
            <div className={`menu-photo food-${i + 1}`}>
              <span>{x[3]}</span>
              <button>
                <Icon name="more" />
              </button>
            </div>
            <div className="menu-copy">
              <div>
                <h3>{x[0]}</h3>
                <p>{x[1]}</p>
              </div>
              <div className="menu-bottom">
                <strong>{x[2]}</strong>
                <label className="toggle">
                  <input type="checkbox" defaultChecked />
                  <span></span>
                </label>
              </div>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}

function ReportsContent() {
  return (
    <section className="dashboard-grid reports">
      <article className="panel chart-panel">
        <div className="panel-head">
          <div>
            <h2>Revenue overview</h2>
            <p>Monthly revenue vs target</p>
          </div>
          <button className="button secondary">Last 6 months</button>
        </div>
        <div className="bar-chart">
          {[52, 68, 61, 78, 74, 91].map((h, i) => (
            <div key={i}>
              <span style={{ height: `${h}%` }}></span>
              <small>{["Dec", "Jan", "Feb", "Mar", "Apr", "May"][i]}</small>
            </div>
          ))}
        </div>
      </article>
      <article className="panel">
        <div className="panel-head">
          <div>
            <h2>Channel split</h2>
            <p>Revenue by order type</p>
          </div>
        </div>
        <div className="channel-donut">
          <div>
            <strong>₹18.4L</strong>
            <span>Total</span>
          </div>
        </div>
        <div className="channel-list">
          <span>
            <i></i>Dine-in <b>54%</b>
          </span>
          <span>
            <i></i>Delivery <b>31%</b>
          </span>
          <span>
            <i></i>Takeaway <b>15%</b>
          </span>
        </div>
      </article>
    </section>
  );
}

export function LoginPage() {
  return (
    <div className="auth-page">
      <div className="auth-visual">
        <Brand />
        <div className="auth-quote">
          <span className="quote-mark">“</span>
          <h1>Running a restaurant should feel less chaotic.</h1>
          <p>
            ReDish brings every guest, order, and insight together—so you can focus on remarkable
            hospitality.
          </p>
          <div className="quote-author">
            <div className="avatar">RS</div>
            <div>
              <strong>Riya Sharma</strong>
              <span>Founder, The Courtyard Kitchen</span>
            </div>
          </div>
        </div>
        <div className="visual-orb orb-one"></div>
        <div className="visual-orb orb-two"></div>
      </div>
      <div className="auth-form-wrap">
        <form className="auth-form" onSubmit={(e) => e.preventDefault()}>
          <div className="mobile-auth-brand">
            <Brand />
          </div>
          <span className="eyebrow">Welcome back</span>
          <h2>Sign in to ReDish</h2>
          <p>Manage your restaurant and stay close to every customer.</p>
          <label>
            Email address
            <input type="email" placeholder="you@restaurant.com" />
          </label>
          <label>
            <span>
              Password <a href="#">Forgot password?</a>
            </span>
            <input type="password" placeholder="Enter your password" />
          </label>
          <Link to="/" className="button primary full large-button">
            Sign in to your workspace <Icon name="arrow" />
          </Link>
          <div className="divider">
            <span>or continue with</span>
          </div>
          <button className="button secondary full large-button">
            <b className="google-g">G</b>Google
          </button>
          <small>
            New to ReDish? <Link to="/onboarding">Create your restaurant account</Link>
          </small>
        </form>
      </div>
    </div>
  );
}

export function OnboardingPage() {
  return (
    <div className="onboard-page">
      <header>
        <Brand />
        <span>Step 1 of 3</span>
        <Link to="/login">Save & exit</Link>
      </header>
      <main>
        <div className="progress">
          <i></i>
          <i></i>
          <i></i>
        </div>
        <span className="eyebrow">Let’s get started</span>
        <h1>Tell us about your restaurant</h1>
        <p>We’ll use these details to personalize your ReDish workspace.</p>
        <form onSubmit={(e) => e.preventDefault()}>
          <label>
            Restaurant name
            <input placeholder="e.g. Saffron Plate" />
          </label>
          <div className="form-row">
            <label>
              Restaurant type
              <select defaultValue="">
                <option value="" disabled>
                  Select type
                </option>
                <option>Casual dining</option>
                <option>Café</option>
                <option>Cloud kitchen</option>
              </select>
            </label>
            <label>
              Number of locations
              <select>
                <option>1 location</option>
                <option>2–5 locations</option>
                <option>6+ locations</option>
              </select>
            </label>
          </div>
          <label>
            Restaurant address
            <input placeholder="Street address" />
          </label>
          <div className="form-row">
            <label>
              City
              <input placeholder="Bengaluru" />
            </label>
            <label>
              PIN code
              <input placeholder="560038" />
            </label>
          </div>
          <Link to="/" className="button primary full large-button">
            Continue to operations <Icon name="arrow" />
          </Link>
        </form>
      </main>
    </div>
  );
}

export function NotFound() {
  return (
    <div className="not-found">
      <Brand />
      <h1>404</h1>
      <p>This page isn’t on today’s menu.</p>
      <Link to="/" className="button primary">
        Return to dashboard
      </Link>
    </div>
  );
}
