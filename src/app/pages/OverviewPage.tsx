import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { ActionMenu, Icon, Modal, PageHeading, StatCard } from "../components";
import { Order, OrderStatus, Reservation, downloadCSV, formatINR, useAppState } from "../store";

const chartConfigs: Record<
  string,
  {
    gross: string;
    delta: string;
    legendA: string;
    legendB: string;
    yLabels: string[];
    xLabels: string[];
    points: { label: string; value: number; formatted: string; cx: number; cy: number }[];
    areaPath: string;
    linePath: string;
    prevPath: string;
  }
> = {
  Daily: {
    gross: "₹78,420",
    delta: "↗ 9.4%",
    legendA: "Today",
    legendB: "Yesterday",
    yLabels: ["₹20k", "₹15k", "₹10k", "₹5k", "₹0"],
    xLabels: ["10 AM", "12 PM", "2 PM", "4 PM", "6 PM", "8 PM", "10 PM"],
    points: [
      { label: "10 AM", value: 4200, formatted: "₹4,200", cx: 0, cy: 174 },
      { label: "12 PM", value: 11800, formatted: "₹11,800", cx: 117, cy: 108 },
      { label: "2 PM", value: 14600, formatted: "₹14,600", cx: 233, cy: 78 },
      { label: "4 PM", value: 7900, formatted: "₹7,900", cx: 350, cy: 138 },
      { label: "6 PM", value: 12400, formatted: "₹12,400", cx: 467, cy: 96 },
      { label: "8 PM", value: 18100, formatted: "₹18,100", cx: 583, cy: 36 },
      { label: "10 PM", value: 9420, formatted: "₹9,420", cx: 700, cy: 122 },
    ],
    prevPath:
      "M0 182 C70 165 90 132 117 125 S200 102 233 96 S310 148 350 150 S430 120 467 110 S550 62 583 58 S660 118 700 132",
    areaPath:
      "M0 174 C55 152 88 118 117 108 S195 72 233 78 S310 132 350 138 S430 105 467 96 S545 45 583 36 S660 98 700 122 L700 220 L0 220Z",
    linePath:
      "M0 174 C55 152 88 118 117 108 S195 72 233 78 S310 132 350 138 S430 105 467 96 S545 45 583 36 S660 98 700 122",
  },
  Weekly: {
    gross: "₹4,82,640",
    delta: "↗ 12.5%",
    legendA: "This week",
    legendB: "Last week",
    yLabels: ["₹80k", "₹60k", "₹40k", "₹20k", "₹0"],
    xLabels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    points: [
      { label: "Mon", value: 44000, formatted: "₹44,000", cx: 0, cy: 180 },
      { label: "Tue", value: 56200, formatted: "₹56,200", cx: 118, cy: 138 },
      { label: "Wed", value: 64800, formatted: "₹64,800", cx: 232, cy: 105 },
      { label: "Thu", value: 70400, formatted: "₹70,400", cx: 350, cy: 86 },
      { label: "Fri", value: 72100, formatted: "₹72,100", cx: 468, cy: 82 },
      { label: "Sat", value: 84600, formatted: "₹84,600", cx: 585, cy: 57 },
      { label: "Sun", value: 90540, formatted: "₹90,540", cx: 700, cy: 33 },
    ],
    prevPath:
      "M0 170 C60 155 75 150 115 158 S190 135 230 144 S305 125 350 130 S435 90 468 105 S550 76 585 88 S650 50 700 62",
    areaPath:
      "M0 180 C55 175 82 128 118 138 S185 125 232 105 S305 118 350 86 S420 74 468 82 S535 42 585 57 S650 22 700 33 L700 220 L0 220Z",
    linePath:
      "M0 180 C55 175 82 128 118 138 S185 125 232 105 S305 118 350 86 S420 74 468 82 S535 42 585 57 S650 22 700 33",
  },
  Monthly: {
    gross: "₹18,42,900",
    delta: "↗ 16.8%",
    legendA: "This month",
    legendB: "Last month",
    yLabels: ["₹6L", "₹4.5L", "₹3L", "₹1.5L", "₹0"],
    xLabels: ["Dec", "Jan", "Feb", "Mar", "Apr", "May"],
    points: [
      { label: "Dec", value: 215000, formatted: "₹2,15,000", cx: 0, cy: 145 },
      { label: "Jan", value: 268000, formatted: "₹2,68,000", cx: 140, cy: 118 },
      { label: "Feb", value: 252000, formatted: "₹2,52,000", cx: 280, cy: 126 },
      { label: "Mar", value: 334000, formatted: "₹3,34,000", cx: 420, cy: 84 },
      { label: "Apr", value: 368000, formatted: "₹3,68,000", cx: 560, cy: 62 },
      { label: "May", value: 405900, formatted: "₹4,05,900", cx: 700, cy: 38 },
    ],
    prevPath:
      "M0 164 C60 155 100 144 140 138 S230 142 280 145 S370 112 420 108 S510 92 560 88 S650 72 700 68",
    areaPath:
      "M0 145 C55 138 95 124 140 118 S235 129 280 126 S370 96 420 84 S510 70 560 62 S650 45 700 38 L700 220 L0 220Z",
    linePath:
      "M0 145 C55 138 95 124 140 118 S235 129 280 126 S370 96 420 84 S510 70 560 62 S650 45 700 38",
  },
};

export function OverviewPage() {
  const navigate = useNavigate();
  const {
    authUser,
    orders,
    updateOrderStatus,
    deleteOrder,
    reservations,
    updateReservationStatus,
    deleteReservation,
    customers,
    menuItems,
    tables,
    profile,
    dateRange,
    activeLocationId,
    locations,
    showToast,
  } = useAppState();
  const firstName = (authUser?.name || "Arjun").split(" ")[0];

  const [chartRange, setChartRange] = useState<"Daily" | "Weekly" | "Monthly">("Weekly");
  const [hoveredIdx, setHoveredIdx] = useState<number>(4);
  const [topSort, setTopSort] = useState<"units" | "revenue">("units");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null);

  const liveRevenue = orders
    .filter((o) => o.status !== "Cancelled")
    .reduce((sum, o) => sum + o.total, 0);

  const baseChart = chartConfigs[chartRange];
  const hasOrderData = liveRevenue > 0;
  const chart = hasOrderData
    ? {
        ...baseChart,
        gross: formatINR(liveRevenue),
        delta: `${orders.length} order${orders.length === 1 ? "" : "s"}`,
      }
    : {
        ...baseChart,
        gross: "₹0",
        delta: "0%",
        points: baseChart.points.map((pt) => ({ ...pt, value: 0, formatted: "₹0", cy: 200 })),
        prevPath: "M0 200 L700 200",
        areaPath: "M0 200 L700 200 L700 220 L0 220Z",
        linePath: "M0 200 L700 200",
      };
  const activePoint = chart.points[Math.min(hoveredIdx, chart.points.length - 1)];

  const activeLocName =
    activeLocationId === "all"
      ? `${profile.name} (All Locations)`
      : `${profile.name} (${locations.find((l) => l.id === activeLocationId)?.area.split(",")[0] ?? "Indiranagar"})`;

  const upcomingReservations = reservations
    .filter((r) => r.status !== "Cancelled" && r.status !== "Completed")
    .slice(0, 4);

  const recentOrders = orders.slice(0, 4);

  const sortedMenu = [...menuItems]
    .sort((a, b) =>
      topSort === "units"
        ? b.soldThisWeek - a.soldThisWeek
        : b.soldThisWeek * b.price - a.soldThisWeek * a.price
    )
    .slice(0, 4);

  const repeatCustomers = customers.filter((c) => c.orders > 1).length;
  const repeatRate =
    customers.length > 0 ? `${((repeatCustomers / customers.length) * 100).toFixed(1)}%` : "0%";
  const newCustomersCount = customers.filter((c) => c.category === "New").length;
  const returningCustomersCount = customers.filter(
    (c) => c.category === "Regular" || c.category === "VIP"
  ).length;
  const inactiveCustomersCount = customers.filter((c) => c.category === "Inactive").length;
  const totalCust = customers.length;
  const newPct = totalCust ? Math.round((newCustomersCount / totalCust) * 100) : 0;
  const retPct = totalCust ? Math.round((returningCustomersCount / totalCust) * 100) : 0;
  const activityDonutBg =
    totalCust > 0
      ? `conic-gradient(var(--terra) 0 ${newPct}%, #dca986 ${newPct}% ${newPct + retPct}%, #e9e1d8 ${newPct + retPct}%)`
      : `conic-gradient(#eee9e3 0 100%)`;

  const handleExportOverview = () => {
    downloadCSV(
      `redish-overview-${dateRange.replace(/\s+/g, "-").toLowerCase()}.csv`,
      ["Order ID", "Customer", "Channel", "Items", "Time", "Total (INR)", "Status"],
      orders.map((o) => [o.id, o.customer, o.type, o.items, o.time, o.total, o.status])
    );
    showToast("Overview report exported to CSV");
  };

  const nextOrderStatus = (current: OrderStatus): OrderStatus => {
    if (current === "Confirmed") return "Preparing";
    if (current === "Preparing") return "Ready";
    if (current === "Ready" || current === "On the way") return "Completed";
    return "Completed";
  };

  return (
    <div className="page">
      <PageHeading
        eyebrow={`Monday, 20 May · ${dateRange}`}
        title={`Good morning, ${firstName}`}
        description={`Here’s what’s happening at ${activeLocName} today.`}
        action={
          <div className="heading-actions">
            <button type="button" className="button secondary" onClick={handleExportOverview}>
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
          value={formatINR(liveRevenue)}
          delta={orders.length > 0 ? "Live" : "0%"}
          note="from recorded orders"
          icon="wallet"
          accent="terracotta"
          menuItems={[
            { label: "View revenue reports", onClick: () => navigate("/reports") },
            { label: "Export CSV summary", onClick: handleExportOverview },
          ]}
        />
        <StatCard
          label="Total Orders"
          value={orders.length.toLocaleString("en-IN")}
          delta={orders.length > 0 ? "Active" : "0"}
          note="across channels"
          icon="orders"
          accent="sage"
          menuItems={[
            { label: "Open Orders", onClick: () => navigate("/orders") },
            { label: "View channel split", onClick: () => navigate("/reports") },
          ]}
        />
        <StatCard
          label="Active Customers"
          value={customers.length.toLocaleString("en-IN")}
          delta={`${newCustomersCount} new`}
          note="in CRM directory"
          icon="users"
          accent="gold"
          menuItems={[
            { label: "View customer directory", onClick: () => navigate("/customers") },
            { label: "Launch win-back campaign", onClick: () => navigate("/marketing") },
          ]}
        />
        <StatCard
          label="Reservations"
          value={String(reservations.length)}
          delta={`${upcomingReservations.length} upcoming`}
          note={`across ${tables.length} tables`}
          icon="calendar"
          accent="blue"
          menuItems={[
            { label: "Open reservation calendar", onClick: () => navigate("/reservations") },
          ]}
        />
        <StatCard
          label="Repeat Rate"
          value={repeatRate}
          delta={`${repeatCustomers} repeat`}
          note="of total guests"
          icon="trend"
          accent="violet"
          menuItems={[
            { label: "Manage Loyalty & Rewards", onClick: () => navigate("/loyalty") },
          ]}
        />
      </section>

      <section className="dashboard-grid">
        <article className="panel chart-panel">
          <div className="panel-head">
            <div>
              <h2>Revenue analytics</h2>
              <p>Revenue performance across all order channels (hover points to inspect)</p>
            </div>
            <div className="segmented">
              {(["Daily", "Weekly", "Monthly"] as const).map((x) => (
                <button
                  key={x}
                  type="button"
                  className={chartRange === x ? "selected" : ""}
                  onClick={() => {
                    setChartRange(x);
                    setHoveredIdx(x === "Monthly" ? 5 : 4);
                  }}
                >
                  {x}
                </button>
              ))}
            </div>
          </div>
          <div className="chart-summary">
            <div>
              <span>Gross revenue ({chartRange.toLowerCase()})</span>
              <strong>{chart.gross}</strong>
            </div>
            <span className="up-pill">{chart.delta}</span>
            {activePoint && (
              <span className="chart-hover-badge">
                {activePoint.label}: <b>{activePoint.formatted}</b>
              </span>
            )}
            <div className="legend">
              <i></i>
              {chart.legendA} <i></i>
              {chart.legendB}
            </div>
          </div>
          <div className="revenue-chart">
            <div className="y-labels">
              {chart.yLabels.map((lbl) => (
                <span key={lbl}>{lbl}</span>
              ))}
            </div>
            <svg viewBox="0 0 700 220" preserveAspectRatio="none" aria-label={`${chartRange} revenue chart`}>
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
                d={chart.prevPath}
                fill="none"
                stroke="#c8bdb2"
                strokeWidth="2"
                strokeDasharray="5 5"
              />
              <path d={chart.areaPath} fill="url(#area)" />
              <path d={chart.linePath} fill="none" stroke="#fb5735" strokeWidth="3" />
              {chart.points.map((pt, idx) => (
                <g key={pt.label} className="chart-point-hit" onMouseEnter={() => setHoveredIdx(idx)}>
                  <circle cx={pt.cx} cy={pt.cy} r="14" fill="transparent" />
                  <circle
                    cx={pt.cx}
                    cy={pt.cy}
                    r={hoveredIdx === idx ? 5.5 : 3.5}
                    fill="#fff"
                    stroke="#fb5735"
                    strokeWidth={hoveredIdx === idx ? 3 : 2}
                  />
                </g>
              ))}
            </svg>
            <div className="x-labels">
              {chart.xLabels.map((x) => (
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
            {upcomingReservations.length === 0 ? (
              <div className="empty-panel" style={{ padding: "26px 10px" }}>
                No upcoming reservations yet.
              </div>
            ) : (
              upcomingReservations.map((r) => (
                <button
                  type="button"
                  className="reservation-row interactive-row"
                  key={r.id}
                  onClick={() => setSelectedReservation(r)}
                >
                  <div className="time-block">
                    <strong>{r.time}</strong>
                    <span>{r.period}</span>
                  </div>
                  <div className="res-info">
                    <strong>{r.guestName}</strong>
                    <span>
                      {r.guests} guests · {r.table}
                    </span>
                  </div>
                  <span className={`status ${r.status.toLowerCase()}`}>{r.status}</span>
                </button>
              ))
            )}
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
                {recentOrders.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="empty-cell">
                      No orders yet.{" "}
                      <Link to="/orders" className="text-link inline-btn">
                        Create your first order
                      </Link>
                    </td>
                  </tr>
                ) : (
                  recentOrders.map((o) => (
                    <tr
                      key={o.id}
                      className="clickable-row"
                      onClick={() => setSelectedOrder(o)}
                    >
                      <td>
                        <strong>{o.id}</strong>
                        <span>{o.type}</span>
                      </td>
                      <td>
                        <div className="customer-cell">
                          <div className={`avatar tiny ${o.color}`}>{o.initials}</div>
                          <strong>{o.customer}</strong>
                        </div>
                      </td>
                      <td className="muted">{o.items}</td>
                      <td className="muted">{o.time}</td>
                      <td>
                        <strong>{formatINR(o.total)}</strong>
                      </td>
                      <td>
                        <span className={`status ${o.status.toLowerCase().replace(/ /g, "-")}`}>
                          {o.status}
                        </span>
                      </td>
                      <td>
                        <ActionMenu
                          items={[
                            { label: "View order details", onClick: () => setSelectedOrder(o) },
                            ...(o.status !== "Completed" && o.status !== "Cancelled"
                              ? [
                                  {
                                    label: `Mark ${nextOrderStatus(o.status)}`,
                                    onClick: () => updateOrderStatus(o.id, nextOrderStatus(o.status)),
                                  },
                                ]
                              : []),
                            ...(o.status !== "Cancelled" && o.status !== "Completed"
                              ? [
                                  {
                                    label: "Cancel order",
                                    danger: true,
                                    onClick: () => updateOrderStatus(o.id, "Cancelled"),
                                  },
                                ]
                              : []),
                            {
                              label: "Delete order",
                              danger: true,
                              onClick: () => deleteOrder(o.id),
                            },
                          ]}
                        />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </article>

        <article className="panel top-items">
          <div className="panel-head">
            <div>
              <h2>Top-selling items</h2>
              <p>This week · sorted by {topSort === "units" ? "units" : "revenue"}</p>
            </div>
            <ActionMenu
              items={[
                { label: "Sort by units sold", onClick: () => setTopSort("units") },
                { label: "Sort by revenue", onClick: () => setTopSort("revenue") },
                { label: "Manage menu items", onClick: () => navigate("/menu-management") },
              ]}
            />
          </div>
          {sortedMenu.length === 0 ? (
            <div className="empty-panel" style={{ padding: "28px 16px" }}>
              No menu dishes added yet.{" "}
              <Link to="/menu-management" className="text-link inline-btn">
                Add dishes
              </Link>
            </div>
          ) : (
            sortedMenu.map((item, i) => (
              <div
                className="dish-row clickable-row"
                key={item.id}
                onClick={() => navigate("/menu-management")}
              >
                <span className="rank">{String(i + 1).padStart(2, "0")}</span>
                <div className={`dish-thumb dish-${item.photoVariant}`}></div>
                <div>
                  <strong>{item.name}</strong>
                  <span>{item.category}</span>
                </div>
                <div className="dish-sales">
                  <strong>{item.soldThisWeek}</strong>
                  <span>{formatINR(item.soldThisWeek * item.price)}</span>
                </div>
              </div>
            ))
          )}
        </article>
      </section>

      <section className="insights-grid">
        <article className="panel activity-card">
          <div className="panel-head">
            <div>
              <h2>Customer activity</h2>
              <p>Directory breakdown</p>
            </div>
            <span className="up-pill">{customers.length} total</span>
          </div>
          <div className="activity-body">
            <div className="donut" style={{ background: activityDonutBg }}>
              <div>
                <strong>{customers.length}</strong>
                <span>customers</span>
              </div>
            </div>
            <div className="activity-legend">
              <span>
                <i className="new"></i>
                <b>New customers</b>
                <strong>{newCustomersCount}</strong>
              </span>
              <span>
                <i className="returning"></i>
                <b>Regular & VIP</b>
                <strong>{returningCustomersCount}</strong>
              </span>
              <span>
                <i className="inactive"></i>
                <b>Inactive</b>
                <strong>{inactiveCustomersCount}</strong>
              </span>
            </div>
          </div>
        </article>

        <article className="panel feedback-card">
          <div className="panel-head">
            <div>
              <h2>Recent feedback</h2>
              <p>{customers.length > 0 ? "Latest guest notes" : "No reviews recorded yet"}</p>
            </div>
            <Link to="/customers" className="text-link">
              View all <Icon name="arrow" size={14} />
            </Link>
          </div>
          {customers.length === 0 ? (
            <div className="empty-panel" style={{ padding: "28px 18px" }}>
              Add customers or orders to track guest feedback here.
            </div>
          ) : (
            <div className="feedback">
              <div className={`avatar tiny ${customers[0].color}`}>{customers[0].initials}</div>
              <div>
                <strong>{customers[0].name}</strong>
                <span className="stars">★★★★★</span>
                <p>
                  {customers[0].notes
                    ? `“${customers[0].notes}”`
                    : `Favorite dish: ${customers[0].favoriteDish}`}
                </p>
                <small>
                  {customers[0].lastVisit} · {customers[0].category}
                </small>
              </div>
            </div>
          )}
        </article>
      </section>

      <Modal
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={`Order ${selectedOrder?.id ?? ""}`}
        subtitle={`${selectedOrder?.type ?? ""} · ${selectedOrder?.tableOrAddress ?? ""}`}
        footer={
          selectedOrder && (
            <>
              <button type="button" className="button secondary" onClick={() => setSelectedOrder(null)}>
                Close
              </button>
              {selectedOrder.status !== "Completed" && selectedOrder.status !== "Cancelled" && (
                <button
                  type="button"
                  className="button primary"
                  onClick={() => {
                    const next = nextOrderStatus(selectedOrder.status);
                    updateOrderStatus(selectedOrder.id, next);
                    setSelectedOrder({ ...selectedOrder, status: next });
                  }}
                >
                  Mark as {nextOrderStatus(selectedOrder.status)}
                </button>
              )}
            </>
          )
        }
      >
        {selectedOrder && (
          <div className="detail-grid">
            <div>
              <span>Customer</span>
              <strong>{selectedOrder.customer}</strong>
            </div>
            <div>
              <span>Status</span>
              <span className={`status ${selectedOrder.status.toLowerCase().replace(/ /g, "-")}`}>
                {selectedOrder.status}
              </span>
            </div>
            <div>
              <span>Ordered at</span>
              <strong>{selectedOrder.time}</strong>
            </div>
            <div>
              <span>Total</span>
              <strong>{formatINR(selectedOrder.total)}</strong>
            </div>
            <div className="span-2">
              <span>Items</span>
              <strong>{selectedOrder.items}</strong>
            </div>
            {selectedOrder.notes && (
              <div className="span-2">
                <span>Kitchen note</span>
                <p>{selectedOrder.notes}</p>
              </div>
            )}
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(selectedReservation)}
        onClose={() => setSelectedReservation(null)}
        title={selectedReservation?.guestName ?? "Reservation"}
        subtitle={`${selectedReservation?.time ?? ""} ${selectedReservation?.period ?? ""} · ${selectedReservation?.table ?? ""}`}
        footer={
          selectedReservation && (
            <>
              <button
                type="button"
                className="button secondary danger-text"
                style={{ marginRight: "auto" }}
                onClick={() => {
                  deleteReservation(selectedReservation.id);
                  setSelectedReservation(null);
                }}
              >
                <Icon name="trash" size={14} />
                Delete
              </button>
              <button
                type="button"
                className="button secondary"
                onClick={() => {
                  updateReservationStatus(selectedReservation.id, "Cancelled");
                  setSelectedReservation(null);
                }}
              >
                Cancel booking
              </button>
              {selectedReservation.status === "Pending" && (
                <button
                  type="button"
                  className="button secondary"
                  onClick={() => {
                    updateReservationStatus(selectedReservation.id, "Confirmed");
                    setSelectedReservation(null);
                  }}
                >
                  Confirm
                </button>
              )}
              <button
                type="button"
                className="button primary"
                onClick={() => {
                  updateReservationStatus(selectedReservation.id, "Seated");
                  setSelectedReservation(null);
                }}
              >
                Seat guests
              </button>
            </>
          )
        }
      >
        {selectedReservation && (
          <div className="detail-grid">
            <div>
              <span>Party size</span>
              <strong>{selectedReservation.guests} guests</strong>
            </div>
            <div>
              <span>Phone</span>
              <strong>{selectedReservation.phone}</strong>
            </div>
            <div>
              <span>Table</span>
              <strong>{selectedReservation.table}</strong>
            </div>
            <div>
              <span>Status</span>
              <span className={`status ${selectedReservation.status.toLowerCase()}`}>
                {selectedReservation.status}
              </span>
            </div>
            {selectedReservation.notes && (
              <div className="span-2">
                <span>Special requests</span>
                <p>{selectedReservation.notes}</p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
