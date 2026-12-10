import { useEffect, useRef, useState } from "react";
import { Navigate, NavLink, Outlet, useNavigate } from "react-router";
import {
  Brand,
  CommandSearchModal,
  GrowthPlanModal,
  Icon,
  IconName,
  ToastContainer,
} from "../components";
import { getInitials, useAppState } from "../store";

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

const DATE_RANGES = ["Today", "14 May – 20 May", "This Month", "Last 30 Days"];

export function AppShell() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<"venue" | "date" | "notif" | "profile" | null>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const asideRef = useRef<HTMLElement>(null);
  const navigate = useNavigate();

  const {
    authUser,
    authLoading,
    supabaseReady,
    localSignedIn,
    signOut,
    activeLocationId,
    setActiveLocationId,
    locations,
    profile,
    dateRange,
    setDateRange,
    setSearchOpen,
    setGrowthModalOpen,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    resetDemoData,
    showToast,
  } = useAppState();

  const displayName = authUser?.name || "Arjun Kapoor";
  const displayEmail = authUser?.email || profile.email;
  const displayInitials = getInitials(displayName) || "AK";

  const unreadCount = notifications.filter((n) => n.unread).length;
  const activeLocation =
    activeLocationId === "all"
      ? { shortCode: "AL", name: profile.name, area: `All ${locations.length} locations` }
      : locations.find((l) => l.id === activeLocationId) ?? locations[0];

  useEffect(() => {
    if (!openMenu) return;
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        headerRef.current &&
        !headerRef.current.contains(target) &&
        asideRef.current &&
        !asideRef.current.contains(target)
      ) {
        setOpenMenu(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenMenu(null);
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [openMenu]);

  if (authLoading) {
    return (
      <div className="auth-loading">
        <Brand />
        <p>Loading your workspace...</p>
      </div>
    );
  }

  if ((supabaseReady && !authUser) || (!supabaseReady && !localSignedIn)) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="app-shell">
      <aside ref={asideRef} className={`sidebar ${mobileOpen ? "open" : ""}`}>
        <div className="sidebar-top">
          <Brand />
          <button
            type="button"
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
          <NavLink
            to="/settings"
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
          >
            <Icon name="settings" />
            <span>Settings</span>
          </NavLink>
          <NavLink
            to="/support"
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
          >
            <Icon name="help" />
            <span>Help & Support</span>
          </NavLink>
        </nav>

        <button
          type="button"
          className="sidebar-promo interactive"
          onClick={() => {
            setMobileOpen(false);
            setGrowthModalOpen(true);
          }}
        >
          <div className="promo-icon">
            <Icon name="gift" size={17} />
          </div>
          <div>
            <strong>Unlock more insights</strong>
            <p>Explore the Growth plan</p>
          </div>
          <Icon name="arrow" size={15} />
        </button>

        <div className="venue-switcher-wrap">
          <button
            type="button"
            className="venue-mini interactive"
            onClick={() => setOpenMenu((m) => (m === "venue" ? null : "venue"))}
          >
            <div className="avatar square">{activeLocation?.shortCode || "SP"}</div>
            <div>
              <strong>{profile.name}</strong>
              <span>{activeLocation?.area}</span>
            </div>
            <Icon name="chevron" size={15} />
          </button>
          {openMenu === "venue" && (
            <div className="popover-menu venue-popover">
              <div className="popover-title">Switch outlet</div>
              {locations.map((loc) => (
                <button
                  key={loc.id}
                  type="button"
                  className={`popover-row ${activeLocationId === loc.id ? "selected" : ""}`}
                  onClick={() => {
                    setActiveLocationId(loc.id);
                    setOpenMenu(null);
                    showToast(`Switched outlet to ${loc.area}`, "info");
                  }}
                >
                  <div className="avatar square tiny">{loc.shortCode}</div>
                  <div>
                    <strong>{loc.name}</strong>
                    <span>{loc.area}</span>
                  </div>
                  {activeLocationId === loc.id && <Icon name="check" size={14} />}
                </button>
              ))}
              <button
                type="button"
                className={`popover-row ${activeLocationId === "all" ? "selected" : ""}`}
                onClick={() => {
                  setActiveLocationId("all");
                  setOpenMenu(null);
                  showToast("Viewing combined metrics across all outlets", "info");
                }}
              >
                <div className="avatar square tiny">AL</div>
                <div>
                  <strong>All Locations</strong>
                  <span>Combined view ({locations.length})</span>
                </div>
                {activeLocationId === "all" && <Icon name="check" size={14} />}
              </button>
              <div className="popover-divider" />
              <button
                type="button"
                className="popover-link"
                onClick={() => {
                  setOpenMenu(null);
                  setMobileOpen(false);
                  navigate("/settings");
                }}
              >
                Manage locations in Settings
              </button>
            </div>
          )}
        </div>
      </aside>

      {mobileOpen && (
        <button
          type="button"
          className="sidebar-scrim"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation"
        />
      )}

      <main className="main">
        <header className="topbar" ref={headerRef}>
          <button
            type="button"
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

          <button
            type="button"
            className="search-box search-trigger"
            onClick={() => setSearchOpen(true)}
          >
            <Icon name="search" size={18} />
            <span className="search-placeholder">Search customers, orders, reservations...</span>
            <kbd>⌘ K</kbd>
          </button>

          <div className="top-actions">
            <div className="popover-anchor">
              <button
                type="button"
                className="date-control"
                onClick={() => setOpenMenu((m) => (m === "date" ? null : "date"))}
              >
                <Icon name="calendar" size={17} />
                <span>{dateRange}</span>
                <Icon name="chevron" size={13} />
              </button>
              {openMenu === "date" && (
                <div className="dropdown-menu right">
                  {DATE_RANGES.map((range) => (
                    <button
                      key={range}
                      type="button"
                      className={`dropdown-item ${dateRange === range ? "active-item" : ""}`}
                      onClick={() => {
                        setDateRange(range);
                        setOpenMenu(null);
                        showToast(`Date range set to ${range}`, "info");
                      }}
                    >
                      <span>{range}</span>
                      {dateRange === range && <Icon name="check" size={13} />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              className="icon-btn hide-mobile"
              aria-label="Help & Support"
              onClick={() => navigate("/support")}
            >
              <Icon name="help" />
            </button>

            <div className="popover-anchor">
              <button
                type="button"
                className="icon-btn notification"
                aria-label="Notifications"
                onClick={() => setOpenMenu((m) => (m === "notif" ? null : "notif"))}
              >
                <Icon name="bell" />
                {unreadCount > 0 && <i></i>}
              </button>
              {openMenu === "notif" && (
                <div className="popover-menu notif-popover">
                  <div className="notif-head">
                    <strong>Notifications ({unreadCount} unread)</strong>
                    {unreadCount > 0 && (
                      <button type="button" onClick={markAllNotificationsRead}>
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="notif-list">
                    {notifications.length === 0 ? (
                      <div className="empty-panel" style={{ padding: "22px 14px" }}>
                        No notifications yet.
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          className={`notif-item ${n.unread ? "unread" : ""}`}
                          onClick={() => {
                            markNotificationRead(n.id);
                            setOpenMenu(null);
                            navigate(n.route);
                          }}
                        >
                          <div className="notif-dot" />
                          <div>
                            <strong>{n.title}</strong>
                            <p>{n.detail}</p>
                            <small>{n.time}</small>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="popover-anchor">
              <button
                type="button"
                className="profile-button"
                onClick={() => setOpenMenu((m) => (m === "profile" ? null : "profile"))}
              >
                <div className="avatar">{displayInitials}</div>
                <div>
                  <strong>{displayName}</strong>
                  <span>Owner</span>
                </div>
                <Icon name="chevron" size={14} />
              </button>
              {openMenu === "profile" && (
                <div className="dropdown-menu right profile-dropdown">
                  <div className="profile-meta">
                    <strong>{displayName}</strong>
                    <span>{displayEmail}</span>
                  </div>
                  <button
                    type="button"
                    className="dropdown-item"
                    onClick={() => {
                      setOpenMenu(null);
                      navigate("/settings");
                    }}
                  >
                    Restaurant Settings
                  </button>
                  <button
                    type="button"
                    className="dropdown-item"
                    onClick={() => {
                      setOpenMenu(null);
                      navigate("/onboarding");
                    }}
                  >
                    Setup Wizard
                  </button>
                  <button
                    type="button"
                    className="dropdown-item"
                    onClick={() => {
                      setOpenMenu(null);
                      resetDemoData();
                    }}
                  >
                    Clear All Data
                  </button>
                  <div className="popover-divider" />
                  <button
                    type="button"
                    className="dropdown-item danger"
                    onClick={async () => {
                      setOpenMenu(null);
                      await signOut();
                      navigate("/login");
                    }}
                  >
                    Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="content">
          <Outlet />
        </div>
      </main>

      <CommandSearchModal />
      <GrowthPlanModal />
      <ToastContainer />
    </div>
  );
}
