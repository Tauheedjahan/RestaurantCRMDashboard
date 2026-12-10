import { useState } from "react";
import { Icon, PageHeading } from "../components";
import { downloadCSV, formatINR, useAppState } from "../store";

const PERIOD_LABELS = ["Last 6 months", "This quarter", "Last 12 months"] as const;

export function ReportsPage() {
  const { orders, customers, menuItems, showToast } = useAppState();
  const [period, setPeriod] = useState<(typeof PERIOD_LABELS)[number]>("Last 6 months");
  const [hoveredBar, setHoveredBar] = useState<number | null>(null);

  const activeOrders = orders.filter((o) => o.status !== "Cancelled");
  const totalRevenue = activeOrders.reduce((acc, o) => acc + o.total, 0);

  const repeatCustomers = customers.filter((c) => c.orders > 1).length;
  const retentionPct =
    customers.length > 0 ? `${((repeatCustomers / customers.length) * 100).toFixed(1)}%` : "0%";
  const marginPct = totalRevenue > 0 ? "64.2%" : "0%";

  const dineInTotal = activeOrders.filter((o) => o.type === "Dine-in").reduce((s, o) => s + o.total, 0);
  const deliveryTotal = activeOrders.filter((o) => o.type === "Delivery").reduce((s, o) => s + o.total, 0);
  const takeawayTotal = activeOrders.filter((o) => o.type === "Takeaway").reduce((s, o) => s + o.total, 0);

  const dineInPct = totalRevenue > 0 ? Math.round((dineInTotal / totalRevenue) * 100) : 0;
  const deliveryPct = totalRevenue > 0 ? Math.round((deliveryTotal / totalRevenue) * 100) : 0;
  const takeawayPct = totalRevenue > 0 ? Math.max(0, 100 - dineInPct - deliveryPct) : 0;

  const donutGradient =
    totalRevenue > 0
      ? `conic-gradient(var(--terra) 0 ${dineInPct}%, #dba78f ${dineInPct}% ${dineInPct + deliveryPct}%, #eaded4 ${dineInPct + deliveryPct}%)`
      : `conic-gradient(#eee9e3 0 100%)`;

  const monthLabels =
    period === "This quarter"
      ? ["Mar", "Apr", "May"]
      : period === "Last 12 months"
        ? ["Jun", "Aug", "Oct", "Dec", "Feb", "May"]
        : ["Dec", "Jan", "Feb", "Mar", "Apr", "May"];

  const bars = monthLabels.map((label, idx) => {
    const isLatest = idx === monthLabels.length - 1;
    const val = isLatest ? totalRevenue : 0;
    return {
      label,
      height: isLatest && totalRevenue > 0 ? 85 : 4,
      value: formatINR(val),
      target: formatINR(0),
    };
  });

  const handleExport = () => {
    downloadCSV(
      `redish-analytics-${period.toLowerCase().replace(/\s+/g, "-")}.csv`,
      ["Month", "Revenue", "Target", "Period"],
      bars.map((b) => [b.label, b.value, b.target, period])
    );
    showToast(`Exported ${period} report to CSV`);
  };

  const categoryMap = menuItems.reduce<Record<string, { units: number; revenue: number }>>(
    (acc, m) => {
      if (!acc[m.category]) acc[m.category] = { units: 0, revenue: 0 };
      acc[m.category].units += m.soldThisWeek;
      acc[m.category].revenue += m.soldThisWeek * m.price;
      return acc;
    },
    {}
  );

  return (
    <div className="page">
      <PageHeading
        eyebrow="Intelligence"
        title="Reports & Analytics"
        description="Turn restaurant data into clear business decisions."
        action={
          <button type="button" className="button primary" onClick={handleExport}>
            <Icon name="download" />
            Export report
          </button>
        }
      />

      <div className="mini-stats three">
        <div>
          <span>Net revenue</span>
          <strong>{formatINR(totalRevenue)}</strong>
          <small>{period}</small>
        </div>
        <div>
          <span>Customer retention</span>
          <strong>{retentionPct}</strong>
          <small>{repeatCustomers} repeat guests</small>
        </div>
        <div>
          <span>Gross margin</span>
          <strong>{marginPct}</strong>
          <small>{activeOrders.length} active orders</small>
        </div>
      </div>

      <section className="dashboard-grid reports">
        <article className="panel chart-panel">
          <div className="panel-head">
            <div>
              <h2>Revenue overview</h2>
              <p>
                {hoveredBar !== null
                  ? `${bars[hoveredBar].label}: ${bars[hoveredBar].value}`
                  : "Monthly revenue from recorded orders"}
              </p>
            </div>
            <div className="segmented">
              {PERIOD_LABELS.map((p) => (
                <button
                  key={p}
                  type="button"
                  className={period === p ? "selected" : ""}
                  onClick={() => {
                    setPeriod(p);
                    setHoveredBar(null);
                  }}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
          <div className="bar-chart">
            {bars.map((bar, i) => (
              <div
                key={bar.label}
                className="bar-col"
                onMouseEnter={() => setHoveredBar(i)}
                onMouseLeave={() => setHoveredBar(null)}
              >
                <b className="bar-value-tag">{bar.value}</b>
                <span style={{ height: `${bar.height}%` }}></span>
                <small>{bar.label}</small>
              </div>
            ))}
          </div>
        </article>

        <article className="panel">
          <div className="panel-head">
            <div>
              <h2>Channel split</h2>
              <p>Revenue by order type ({period.toLowerCase()})</p>
            </div>
          </div>
          <div className="channel-donut" style={{ background: donutGradient }}>
            <div>
              <strong>{formatINR(totalRevenue)}</strong>
              <span>Total</span>
            </div>
          </div>
          <div className="channel-list">
            <span>
              <i></i>Dine-in <b>{dineInPct}%</b>
            </span>
            <span>
              <i></i>Delivery <b>{deliveryPct}%</b>
            </span>
            <span>
              <i></i>Takeaway <b>{takeawayPct}%</b>
            </span>
          </div>
        </article>
      </section>

      <article className="panel data-panel">
        <div className="panel-head" style={{ paddingBottom: "14px" }}>
          <div>
            <h2>Category performance</h2>
            <p>Dish sales aggregated from your menu catalogue</p>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Menu Category</th>
                <th>Units Sold</th>
                <th>Weekly Revenue</th>
                <th>Avg. Ticket Contribution</th>
              </tr>
            </thead>
            <tbody>
              {Object.keys(categoryMap).length === 0 ? (
                <tr>
                  <td colSpan={4} className="empty-cell">
                    No menu performance data yet. Add menu items and orders to view breakdown.
                  </td>
                </tr>
              ) : (
                Object.entries(categoryMap).map(([cat, stats]) => (
                  <tr key={cat}>
                    <td>
                      <strong>{cat}</strong>
                    </td>
                    <td>{stats.units}</td>
                    <td>
                      <strong>{formatINR(stats.revenue)}</strong>
                    </td>
                    <td className="muted">
                      {formatINR(Math.round(stats.revenue / Math.max(1, stats.units)))} / dish
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </article>
    </div>
  );
}
