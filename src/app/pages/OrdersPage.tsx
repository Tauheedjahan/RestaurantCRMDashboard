import { useState } from "react";
import { ActionMenu, Icon, Modal, PageHeading } from "../components";
import { Order, OrderChannel, OrderStatus, downloadCSV, formatINR, useAppState } from "../store";

const CHANNELS: ("All" | OrderChannel)[] = ["All", "Dine-in", "Delivery", "Takeaway"];
const STATUSES: ("All" | OrderStatus)[] = [
  "All",
  "Confirmed",
  "Preparing",
  "Ready",
  "On the way",
  "Completed",
  "Cancelled",
];

export function OrdersPage() {
  const { orders, createOrder, updateOrderStatus, deleteOrder, menuItems, customers, showToast } =
    useAppState();

  const [channel, setChannel] = useState<"All" | OrderChannel>("All");
  const [statusFilter, setStatusFilter] = useState<"All" | OrderStatus>("All");
  const [search, setSearch] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const [customerName, setCustomerName] = useState(customers[0]?.name || "");
  const [orderType, setOrderType] = useState<OrderChannel>("Dine-in");
  const [tableOrAddress, setTableOrAddress] = useState("Table T-05");
  const [notes, setNotes] = useState("");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [customItemsText, setCustomItemsText] = useState("");
  const [customTotal, setCustomTotal] = useState(0);

  const filtered = orders.filter((o) => {
    const q = search.trim().toLowerCase();
    const matchQ =
      !q ||
      o.id.toLowerCase().includes(q) ||
      o.customer.toLowerCase().includes(q) ||
      o.items.toLowerCase().includes(q);
    const matchChannel = channel === "All" || o.type === channel;
    const matchStatus = statusFilter === "All" || o.status === statusFilter;
    return matchQ && matchChannel && matchStatus;
  });

  const activeRevenue = orders
    .filter((o) => o.status !== "Cancelled")
    .reduce((sum, o) => sum + o.total, 0);
  const avgOrder = orders.length ? Math.round(activeRevenue / orders.length) : 0;

  const availableMenu = menuItems.filter((m) => m.available);
  const cartEntries = Object.entries(cart)
    .filter(([, qty]) => qty > 0)
    .map(([id, qty]) => {
      const item = menuItems.find((m) => m.id === id);
      return item ? { item, qty } : null;
    })
    .filter(Boolean) as { item: (typeof menuItems)[number]; qty: number }[];

  const cartTotal =
    availableMenu.length > 0
      ? cartEntries.reduce((sum, e) => sum + e.item.price * e.qty, 0)
      : Number(customTotal) || 0;

  const handleCreateOrder = (e: React.FormEvent) => {
    e.preventDefault();
    let itemsSummary = "";
    if (availableMenu.length > 0) {
      if (cartEntries.length === 0) {
        showToast("Select at least one menu item", "error");
        return;
      }
      itemsSummary =
        cartEntries.length === 1
          ? `${cartEntries[0].qty}x ${cartEntries[0].item.name}`
          : `${cartEntries[0].item.name} +${cartEntries.length - 1}`;
    } else {
      if (!customItemsText.trim()) {
        showToast("Enter the ordered items", "error");
        return;
      }
      itemsSummary = customItemsText.trim();
    }

    createOrder({
      customer: customerName.trim() || "Walk-in Guest",
      type: orderType,
      items: itemsSummary,
      total: cartTotal,
      status: "Confirmed",
      tableOrAddress:
        tableOrAddress.trim() || (orderType === "Takeaway" ? "Pickup Counter" : "Table T-05"),
      notes: notes.trim() || undefined,
    });
    setCreateOpen(false);
    setNotes("");
    setCart({});
    setCustomItemsText("");
    setCustomTotal(0);
  };

  const nextStatus = (s: OrderStatus): OrderStatus => {
    if (s === "Confirmed") return "Preparing";
    if (s === "Preparing") return "Ready";
    if (s === "Ready") return "Completed";
    if (s === "On the way") return "Completed";
    return "Completed";
  };

  const handleExport = () => {
    downloadCSV(
      "redish-orders.csv",
      ["Order ID", "Customer", "Channel", "Items", "Time", "Total (INR)", "Status"],
      filtered.map((o) => [o.id, o.customer, o.type, o.items, o.time, o.total, o.status])
    );
    showToast(`Exported ${filtered.length} order(s) to CSV`);
  };

  return (
    <div className="page">
      <PageHeading
        eyebrow="Operations"
        title="Orders"
        description="Track and manage every order from kitchen to customer."
        action={
          <div className="heading-actions">
            <button type="button" className="button secondary" onClick={handleExport}>
              <Icon name="download" />
              Export
            </button>
            <button type="button" className="button primary" onClick={() => setCreateOpen(true)}>
              <Icon name="plus" />
              Create order
            </button>
          </div>
        }
      />

      <div className="mini-stats three">
        <div>
          <span>Total orders</span>
          <strong>{orders.length}</strong>
          <small>Across all channels</small>
        </div>
        <div>
          <span>Revenue</span>
          <strong>{formatINR(activeRevenue)}</strong>
          <small>Excluding cancelled orders</small>
        </div>
        <div>
          <span>Avg. order value</span>
          <strong>{formatINR(avgOrder)}</strong>
          <small>Per order</small>
        </div>
      </div>

      <article className="panel data-panel">
        <div className="toolbar wrap-toolbar">
          <div className="segmented large">
            {CHANNELS.map((ch) => (
              <button
                key={ch}
                type="button"
                className={channel === ch ? "selected" : ""}
                onClick={() => setChannel(ch)}
              >
                {ch}
              </button>
            ))}
          </div>
          <label className="table-search">
            <Icon name="search" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search order #RF-, guest or item..."
            />
          </label>
          <select
            className="toolbar-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as "All" | OrderStatus)}
            aria-label="Filter by order status"
          >
            {STATUSES.map((st) => (
              <option key={st} value={st}>
                {st === "All" ? "All statuses" : st}
              </option>
            ))}
          </select>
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
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="empty-cell">
                    No orders match your filter.
                  </td>
                </tr>
              ) : (
                filtered.map((o) => (
                  <tr key={o.id} className="clickable-row" onClick={() => setSelectedOrder(o)}>
                    <td>
                      <strong>{o.id}</strong>
                      <span>
                        {o.type} · {o.tableOrAddress}
                      </span>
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
                    <td onClick={(e) => e.stopPropagation()}>
                      <ActionMenu
                        items={[
                          { label: "View receipt", onClick: () => setSelectedOrder(o) },
                          ...(o.status !== "Completed" && o.status !== "Cancelled"
                            ? [
                                {
                                  label: `Move to ${nextStatus(o.status)}`,
                                  onClick: () => updateOrderStatus(o.id, nextStatus(o.status)),
                                },
                                ...(o.type === "Delivery" && o.status !== "On the way"
                                  ? [
                                      {
                                        label: "Dispatch rider (On the way)",
                                        onClick: () => updateOrderStatus(o.id, "On the way"),
                                      },
                                    ]
                                  : []),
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

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create new order"
        subtitle="Send a new ticket directly to the kitchen display."
        wide
        footer={
          <>
            <div className="modal-total">
              <span>Order Total:</span>
              <strong>{formatINR(cartTotal)}</strong>
            </div>
            <button type="button" className="button secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="create-order-form" className="button primary">
              Place order
            </button>
          </>
        }
      >
        <form id="create-order-form" className="modal-form" onSubmit={handleCreateOrder}>
          <div className="form-row">
            <label>
              Guest name
              <input
                list="customer-suggestions"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Customer name"
              />
              <datalist id="customer-suggestions">
                {customers.map((c) => (
                  <option key={c.id} value={c.name} />
                ))}
              </datalist>
            </label>
            <label>
              Order channel
              <select
                value={orderType}
                onChange={(e) => {
                  const val = e.target.value as OrderChannel;
                  setOrderType(val);
                  setTableOrAddress(
                    val === "Dine-in"
                      ? "Table T-05"
                      : val === "Delivery"
                        ? "Indiranagar 12th Main"
                        : "Pickup Counter"
                  );
                }}
              >
                <option value="Dine-in">Dine-in</option>
                <option value="Delivery">Delivery</option>
                <option value="Takeaway">Takeaway</option>
              </select>
            </label>
          </div>
          <label>
            {orderType === "Dine-in"
              ? "Table number"
              : orderType === "Delivery"
                ? "Delivery address"
                : "Pickup note"}
            <input
              value={tableOrAddress}
              onChange={(e) => setTableOrAddress(e.target.value)}
            />
          </label>
          {availableMenu.length > 0 ? (
            <div className="menu-picker">
              <span className="picker-label">Select dishes</span>
              <div className="picker-list">
                {availableMenu.map((m) => {
                  const qty = cart[m.id] || 0;
                  return (
                    <div key={m.id} className="picker-row">
                      <div>
                        <strong>{m.name}</strong>
                        <span>
                          {m.category} · {formatINR(m.price)}
                        </span>
                      </div>
                      <div className="qty-stepper">
                        <button
                          type="button"
                          onClick={() =>
                            setCart((prev) => ({
                              ...prev,
                              [m.id]: Math.max(0, (prev[m.id] || 0) - 1),
                            }))
                          }
                        >
                          −
                        </button>
                        <span>{qty}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setCart((prev) => ({ ...prev, [m.id]: (prev[m.id] || 0) + 1 }))
                          }
                        >
                          +
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="form-row">
              <label>
                Ordered items *
                <input
                  required
                  value={customItemsText}
                  onChange={(e) => setCustomItemsText(e.target.value)}
                  placeholder="e.g. 2x Paneer Tikka, Naan"
                />
              </label>
              <label>
                Total amount (₹)
                <input
                  type="number"
                  min={0}
                  value={customTotal}
                  onChange={(e) => setCustomTotal(Number(e.target.value))}
                />
              </label>
            </div>
          )}
          <label>
            Kitchen notes
            <input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Spice level, allergy info, cutlery..."
            />
          </label>
        </form>
      </Modal>

      <Modal
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={`Order ${selectedOrder?.id ?? ""}`}
        subtitle={`${selectedOrder?.type ?? ""} · ${selectedOrder?.tableOrAddress ?? ""}`}
        footer={
          selectedOrder && (
            <>
              <button
                type="button"
                className="button secondary danger-text"
                style={{ marginRight: "auto" }}
                onClick={() => {
                  deleteOrder(selectedOrder.id);
                  setSelectedOrder(null);
                }}
              >
                <Icon name="trash" size={14} />
                Delete
              </button>
              <button type="button" className="button secondary" onClick={() => setSelectedOrder(null)}>
                Close
              </button>
              {selectedOrder.status !== "Completed" && selectedOrder.status !== "Cancelled" && (
                <button
                  type="button"
                  className="button primary"
                  onClick={() => {
                    const next = nextStatus(selectedOrder.status);
                    updateOrderStatus(selectedOrder.id, next);
                    setSelectedOrder({ ...selectedOrder, status: next });
                  }}
                >
                  Advance to {nextStatus(selectedOrder.status)}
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
              <span>Time</span>
              <strong>{selectedOrder.time}</strong>
            </div>
            <div>
              <span>Total</span>
              <strong>{formatINR(selectedOrder.total)}</strong>
            </div>
            <div className="span-2">
              <span>Order items</span>
              <strong>{selectedOrder.items}</strong>
            </div>
            {selectedOrder.notes && (
              <div className="span-2">
                <span>Notes</span>
                <p>{selectedOrder.notes}</p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
