import { useEffect, useRef, useState } from "react";
import { ActionMenu, Icon, Modal, PageHeading } from "../components";
import { CategoryType, Customer, downloadCSV, formatINR, useAppState } from "../store";

const CATEGORIES: ("All" | CategoryType)[] = ["All", "VIP", "Regular", "New", "Inactive"];
const TIMEFRAMES = [
  { label: "All time", maxDays: Infinity },
  { label: "Last 7 days", maxDays: 7 },
  { label: "Last 30 days", maxDays: 30 },
  { label: "Last 90 days", maxDays: 90 },
];

export function CustomersPage() {
  const {
    customers,
    addCustomer,
    updateCustomer,
    deleteCustomer,
    bulkUpdateCustomerCategory,
    showToast,
  } = useAppState();

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<"All" | CategoryType>("All");
  const [timeframe, setTimeframe] = useState(TIMEFRAMES[0]); // All time default
  const [openDropdown, setOpenDropdown] = useState<"cat" | "time" | null>(null);
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const [addOpen, setAddOpen] = useState(false);
  const [activeCustomer, setActiveCustomer] = useState<Customer | null>(null);
  const [editMode, setEditMode] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    category: "New" as CategoryType,
    favoriteDish: "",
    notes: "",
  });

  const toolbarRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!openDropdown) return;
    const close = (e: MouseEvent) => {
      if (toolbarRef.current && !toolbarRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [openDropdown]);

  // Apply timeframe only if not "All time" — note seed data has daysAgo 0..105
  const filtered = customers.filter((c) => {
    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.phone.toLowerCase().includes(q);
    const matchesCat = categoryFilter === "All" || c.category === categoryFilter;
    const matchesTime = c.daysAgo <= timeframe.maxDays;
    return matchesQuery && matchesCat && matchesTime;
  });

  const pageSize = 6;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const allOnPageSelected =
    pageItems.length > 0 && pageItems.every((c) => selectedIds.includes(c.id));

  const toggleSelectAll = () => {
    if (allOnPageSelected) {
      const pageSet = new Set(pageItems.map((c) => c.id));
      setSelectedIds((prev) => prev.filter((id) => !pageSet.has(id)));
    } else {
      const merged = new Set([...selectedIds, ...pageItems.map((c) => c.id)]);
      setSelectedIds(Array.from(merged));
    }
  };

  const toggleOne = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleExport = (onlySelected = false) => {
    const list = onlySelected
      ? customers.filter((c) => selectedIds.includes(c.id))
      : filtered;
    downloadCSV(
      "redish-customers.csv",
      ["Name", "Email", "Phone", "Orders", "Total Spent (INR)", "Last Visit", "Category"],
      list.map((c) => [c.name, c.email, c.phone, c.orders, c.spent, c.lastVisit, c.category])
    );
    showToast(`Exported ${list.length} customer(s) to CSV`);
  };

  const handleCreateCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    addCustomer({
      name: form.name.trim(),
      email: form.email.trim() || "guest@example.com",
      phone: form.phone.trim() || "+91 98000 00000",
      orders: 0,
      spent: 0,
      category: form.category,
      favoriteDish: form.favoriteDish.trim() || "—",
      notes: form.notes.trim(),
    });
    setForm({ name: "", email: "", phone: "", category: "New", favoriteDish: "", notes: "" });
    setAddOpen(false);
    setPage(1);
  };

  const vipCount = customers.filter((c) => c.category === "VIP").length;
  const newCount = customers.filter((c) => c.category === "New").length;
  const avgLtv =
    customers.length > 0
      ? Math.round(customers.reduce((acc, c) => acc + c.spent, 0) / customers.length)
      : 0;

  return (
    <div className="page">
      <PageHeading
        eyebrow="CRM"
        title="Customers"
        description="Understand your guests, build relationships, and grow loyalty."
        action={
          <button type="button" className="button primary" onClick={() => setAddOpen(true)}>
            <Icon name="plus" />
            Add customer
          </button>
        }
      />

      <div className="mini-stats">
        <div>
          <span>Total customers</span>
          <strong>{customers.length.toLocaleString("en-IN")}</strong>
          <small>In CRM directory</small>
        </div>
        <div>
          <span>New customers</span>
          <strong>{newCount}</strong>
          <small>Tagged as New</small>
        </div>
        <div>
          <span>VIP customers</span>
          <strong>{vipCount}</strong>
          <small>{Math.round((vipCount / Math.max(1, customers.length)) * 100)}% of total</small>
        </div>
        <div>
          <span>Avg. lifetime value</span>
          <strong>{formatINR(avgLtv)}</strong>
          <small>Across all guests</small>
        </div>
      </div>

      <article className="panel data-panel">
        <div className="toolbar" ref={toolbarRef}>
          <label className="table-search">
            <Icon name="search" />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by name, phone or email"
            />
          </label>

          <div className="popover-anchor">
            <button
              type="button"
              className="button secondary"
              onClick={() => setOpenDropdown((d) => (d === "cat" ? null : "cat"))}
            >
              <Icon name="filter" />
              {categoryFilter === "All" ? "All categories" : categoryFilter}
            </button>
            {openDropdown === "cat" && (
              <div className="dropdown-menu">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`dropdown-item ${categoryFilter === cat ? "active-item" : ""}`}
                    onClick={() => {
                      setCategoryFilter(cat);
                      setOpenDropdown(null);
                      setPage(1);
                    }}
                  >
                    <span>{cat === "All" ? "All categories" : cat}</span>
                    {categoryFilter === cat && <Icon name="check" size={13} />}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="popover-anchor">
            <button
              type="button"
              className="button secondary"
              onClick={() => setOpenDropdown((d) => (d === "time" ? null : "time"))}
            >
              <Icon name="calendar" />
              {timeframe.label}
            </button>
            {openDropdown === "time" && (
              <div className="dropdown-menu">
                {TIMEFRAMES.map((tf) => (
                  <button
                    key={tf.label}
                    type="button"
                    className={`dropdown-item ${timeframe.label === tf.label ? "active-item" : ""}`}
                    onClick={() => {
                      setTimeframe(tf);
                      setOpenDropdown(null);
                      setPage(1);
                    }}
                  >
                    <span>{tf.label}</span>
                    {timeframe.label === tf.label && <Icon name="check" size={13} />}
                  </button>
                ))}
              </div>
            )}
          </div>

          <span className="toolbar-spacer"></span>

          <button
            type="button"
            className="button secondary icon-only"
            title="Export CSV"
            aria-label="Export customers"
            onClick={() => handleExport(false)}
          >
            <Icon name="download" />
          </button>
        </div>

        {selectedIds.length > 0 && (
          <div className="bulk-bar">
            <span>
              <strong>{selectedIds.length}</strong> selected
            </span>
            <div className="bulk-actions">
              <button
                type="button"
                className="button secondary"
                onClick={() => {
                  bulkUpdateCustomerCategory(selectedIds, "VIP");
                  setSelectedIds([]);
                }}
              >
                Mark VIP
              </button>
              <button
                type="button"
                className="button secondary"
                onClick={() => {
                  bulkUpdateCustomerCategory(selectedIds, "Regular");
                  setSelectedIds([]);
                }}
              >
                Mark Regular
              </button>
              <button
                type="button"
                className="button secondary"
                onClick={() => handleExport(true)}
              >
                Export selected
              </button>
              <button
                type="button"
                className="text-link"
                onClick={() => setSelectedIds([])}
              >
                Clear
              </button>
            </div>
          </div>
        )}

        <div className="table-wrap">
          <table className="customer-table">
            <thead>
              <tr>
                <th>
                  <input
                    type="checkbox"
                    checked={allOnPageSelected}
                    onChange={toggleSelectAll}
                    aria-label="Select all customers on page"
                  />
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
              {pageItems.length === 0 ? (
                <tr>
                  <td colSpan={8} className="empty-cell">
                    No customers match your current filters.{" "}
                    <button
                      type="button"
                      className="text-link inline-btn"
                      onClick={() => {
                        setSearch("");
                        setCategoryFilter("All");
                        setTimeframe(TIMEFRAMES[0]);
                      }}
                    >
                      Reset filters
                    </button>
                  </td>
                </tr>
              ) : (
                pageItems.map((c) => (
                  <tr
                    key={c.id}
                    className="clickable-row"
                    onClick={() => {
                      setActiveCustomer(c);
                      setEditMode(false);
                    }}
                  >
                    <td onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(c.id)}
                        onChange={() => toggleOne(c.id)}
                        aria-label={`Select ${c.name}`}
                      />
                    </td>
                    <td>
                      <div className="customer-cell">
                        <div className={`avatar ${c.color}`}>{c.initials}</div>
                        <div>
                          <strong>{c.name}</strong>
                          <span>Customer since {c.since}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <strong className="normal">{c.email}</strong>
                      <span>{c.phone}</span>
                    </td>
                    <td>
                      <strong>{c.orders}</strong>
                    </td>
                    <td>
                      <strong>{formatINR(c.spent)}</strong>
                    </td>
                    <td className="muted">{c.lastVisit}</td>
                    <td>
                      <span className={`category ${c.category.toLowerCase()}`}>{c.category}</span>
                    </td>
                    <td onClick={(e) => e.stopPropagation()}>
                      <ActionMenu
                        items={[
                          {
                            label: "View profile",
                            onClick: () => {
                              setActiveCustomer(c);
                              setEditMode(false);
                            },
                          },
                          {
                            label: "Edit details",
                            onClick: () => {
                              setActiveCustomer(c);
                              setEditMode(true);
                            },
                          },
                          {
                            label: c.category === "VIP" ? "Set as Regular" : "Promote to VIP",
                            onClick: () =>
                              updateCustomer(c.id, {
                                category: c.category === "VIP" ? "Regular" : "VIP",
                              }),
                          },
                          {
                            label: "Remove customer",
                            danger: true,
                            onClick: () => deleteCustomer(c.id),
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

        <div className="pagination">
          <span>
            Showing {filtered.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}–
            {Math.min(currentPage * pageSize, filtered.length)} of {filtered.length} customers
          </span>
          <div>
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                type="button"
                className={currentPage === p ? "current" : ""}
                onClick={() => setPage(p)}
              >
                {p}
              </button>
            ))}
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next
            </button>
          </div>
        </div>
      </article>

      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add new customer"
        subtitle="Create a guest profile in Saffron Plate CRM."
        footer={
          <>
            <button type="button" className="button secondary" onClick={() => setAddOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="add-customer-form" className="button primary">
              Save customer
            </button>
          </>
        }
      >
        <form id="add-customer-form" className="modal-form" onSubmit={handleCreateCustomer}>
          <label>
            Full name *
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Tanvi Rao"
            />
          </label>
          <div className="form-row">
            <label>
              Phone number
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 98450 12345"
              />
            </label>
            <label>
              Email address
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="tanvi@example.com"
              />
            </label>
          </div>
          <div className="form-row">
            <label>
              Category
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as CategoryType })}
              >
                <option value="New">New</option>
                <option value="Regular">Regular</option>
                <option value="VIP">VIP</option>
                <option value="Inactive">Inactive</option>
              </select>
            </label>
            <label>
              Favorite dish
              <input
                value={form.favoriteDish}
                onChange={(e) => setForm({ ...form, favoriteDish: e.target.value })}
                placeholder="e.g. Paneer Tikka"
              />
            </label>
          </div>
          <label>
            Dietary / seating notes
            <input
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Corner table, mild spice, allergies..."
            />
          </label>
        </form>
      </Modal>

      <Modal
        open={Boolean(activeCustomer)}
        onClose={() => setActiveCustomer(null)}
        title={activeCustomer?.name ?? "Customer Profile"}
        subtitle={`Customer since ${activeCustomer?.since ?? ""} · ${activeCustomer?.category ?? ""}`}
        footer={
          activeCustomer && (
            <>
              <button
                type="button"
                className="button secondary danger-text"
                style={{ marginRight: "auto" }}
                onClick={() => {
                  deleteCustomer(activeCustomer.id);
                  setActiveCustomer(null);
                }}
              >
                <Icon name="trash" size={14} />
                Delete
              </button>
              <button
                type="button"
                className="button secondary"
                onClick={() => setEditMode((v) => !v)}
              >
                <Icon name="edit" size={14} />
                {editMode ? "View summary" : "Edit profile"}
              </button>
              <button
                type="button"
                className="button primary"
                onClick={() => setActiveCustomer(null)}
              >
                Done
              </button>
            </>
          )
        }
      >
        {activeCustomer && !editMode && (
          <div className="detail-grid">
            <div>
              <span>Email</span>
              <strong>{activeCustomer.email}</strong>
            </div>
            <div>
              <span>Phone</span>
              <strong>{activeCustomer.phone}</strong>
            </div>
            <div>
              <span>Total orders</span>
              <strong>{activeCustomer.orders}</strong>
            </div>
            <div>
              <span>Lifetime spend</span>
              <strong>{formatINR(activeCustomer.spent)}</strong>
            </div>
            <div>
              <span>Last visit</span>
              <strong>{activeCustomer.lastVisit}</strong>
            </div>
            <div>
              <span>Favorite dish</span>
              <strong>{activeCustomer.favoriteDish}</strong>
            </div>
            <div className="span-2">
              <span>Guest notes</span>
              <p>{activeCustomer.notes || "No special notes recorded."}</p>
            </div>
          </div>
        )}
        {activeCustomer && editMode && (
          <form
            className="modal-form"
            onSubmit={(e) => {
              e.preventDefault();
              updateCustomer(activeCustomer.id, activeCustomer);
              setEditMode(false);
            }}
          >
            <label>
              Name
              <input
                value={activeCustomer.name}
                onChange={(e) => setActiveCustomer({ ...activeCustomer, name: e.target.value })}
              />
            </label>
            <div className="form-row">
              <label>
                Phone
                <input
                  value={activeCustomer.phone}
                  onChange={(e) => setActiveCustomer({ ...activeCustomer, phone: e.target.value })}
                />
              </label>
              <label>
                Category
                <select
                  value={activeCustomer.category}
                  onChange={(e) =>
                    setActiveCustomer({
                      ...activeCustomer,
                      category: e.target.value as CategoryType,
                    })
                  }
                >
                  <option value="New">New</option>
                  <option value="Regular">Regular</option>
                  <option value="VIP">VIP</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </label>
            </div>
            <label>
              Favorite dish
              <input
                value={activeCustomer.favoriteDish}
                onChange={(e) =>
                  setActiveCustomer({ ...activeCustomer, favoriteDish: e.target.value })
                }
              />
            </label>
            <label>
              Notes
              <input
                value={activeCustomer.notes}
                onChange={(e) => setActiveCustomer({ ...activeCustomer, notes: e.target.value })}
              />
            </label>
            <button type="submit" className="button primary">
              Save changes
            </button>
          </form>
        )}
      </Modal>
    </div>
  );
}
