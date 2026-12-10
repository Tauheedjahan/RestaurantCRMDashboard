import { useState } from "react";
import { ActionMenu, Icon, Modal, PageHeading } from "../components";
import { InventoryItem, formatINR, useAppState } from "../store";

const STOCK_STATUSES: ("All" | InventoryItem["status"])[] = [
  "All",
  "In Stock",
  "Low Stock",
  "Out of Stock",
  "Ordered",
];

export function InventoryPage() {
  const {
    inventory,
    addInventoryItem,
    restockInventoryItem,
    orderInventoryItem,
    deleteInventoryItem,
  } = useAppState();
  const [statusFilter, setStatusFilter] = useState<"All" | InventoryItem["status"]>("All");
  const [search, setSearch] = useState("");
  const [addOpen, setAddOpen] = useState(false);

  const [form, setForm] = useState({
    name: "",
    category: "Produce" as InventoryItem["category"],
    stock: 20,
    unit: "kg",
    parLevel: 10,
    supplier: "",
    costPerUnit: 180,
  });

  const filtered = inventory.filter((item) => {
    const q = search.trim().toLowerCase();
    const matchStatus = statusFilter === "All" || item.status === statusFilter;
    const matchQ =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.sku.toLowerCase().includes(q) ||
      item.supplier.toLowerCase().includes(q);
    return matchStatus && matchQ;
  });

  const totalValue = inventory.reduce((acc, i) => acc + i.stock * i.costPerUnit, 0);
  const lowCount = inventory.filter(
    (i) => i.status === "Low Stock" || i.status === "Out of Stock"
  ).length;
  const orderedCount = inventory.filter((i) => i.status === "Ordered").length;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const stock = Number(form.stock) || 0;
    const parLevel = Number(form.parLevel) || 5;
    const status: InventoryItem["status"] =
      stock === 0 ? "Out of Stock" : stock < parLevel ? "Low Stock" : "In Stock";

    addInventoryItem({
      name: form.name.trim(),
      category: form.category,
      stock,
      unit: form.unit,
      parLevel,
      supplier: form.supplier.trim() || "Local Kitchen Supply",
      costPerUnit: Number(form.costPerUnit) || 100,
      status,
    });
    setForm({
      name: "",
      category: "Produce",
      stock: 20,
      unit: "kg",
      parLevel: 10,
      supplier: "",
      costPerUnit: 180,
    });
    setAddOpen(false);
  };

  return (
    <div className="page">
      <PageHeading
        eyebrow="Stock control"
        title="Inventory"
        description="Stay on top of ingredients, vendors, and purchase orders."
        action={
          <button type="button" className="button primary" onClick={() => setAddOpen(true)}>
            <Icon name="plus" />
            Add stock
          </button>
        }
      />

      <div className="mini-stats three">
        <div>
          <span>Inventory value</span>
          <strong>{formatINR(totalValue)}</strong>
          <small>Across {inventory.length} tracked SKUs</small>
        </div>
        <div>
          <span>Low / out of stock</span>
          <strong>{lowCount}</strong>
          <small>{lowCount > 0 ? "Requires attention" : "All items healthy"}</small>
        </div>
        <div>
          <span>Purchase orders</span>
          <strong>{orderedCount}</strong>
          <small>Active with suppliers</small>
        </div>
      </div>

      <article className="panel data-panel">
        <div className="toolbar wrap-toolbar">
          <div className="segmented large">
            {STOCK_STATUSES.map((st) => (
              <button
                key={st}
                type="button"
                className={statusFilter === st ? "selected" : ""}
                onClick={() => setStatusFilter(st)}
              >
                {st}
              </button>
            ))}
          </div>
          <label className="table-search">
            <Icon name="search" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search SKU, ingredient or vendor..."
            />
          </label>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Ingredient</th>
                <th>Category</th>
                <th>In Stock</th>
                <th>Par Level</th>
                <th>Supplier</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="empty-cell">
                    No inventory items added yet. Click “Add stock” to track ingredients.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.name}</strong>
                      <span>
                        {item.sku} · {item.lastUpdated}
                      </span>
                    </td>
                    <td className="muted">{item.category}</td>
                    <td>
                      <strong>
                        {item.stock} {item.unit}
                      </strong>
                    </td>
                    <td className="muted">
                      {item.parLevel} {item.unit}
                    </td>
                    <td className="muted">{item.supplier}</td>
                    <td>
                      <span
                        className={`status ${
                          item.status === "In Stock"
                            ? "confirmed"
                            : item.status === "Low Stock"
                              ? "pending"
                              : item.status === "Ordered"
                                ? "ready"
                                : "cancelled"
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td>
                      <ActionMenu
                        items={[
                          {
                            label: `Receive +10 ${item.unit}`,
                            onClick: () => restockInventoryItem(item.id, 10),
                          },
                          {
                            label: `Receive +25 ${item.unit}`,
                            onClick: () => restockInventoryItem(item.id, 25),
                          },
                          {
                            label: "Send Purchase Order",
                            onClick: () => orderInventoryItem(item.id),
                          },
                          {
                            label: "Delete item",
                            danger: true,
                            onClick: () => deleteInventoryItem(item.id),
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
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add inventory item"
        subtitle="Track a new ingredient or kitchen supply."
        footer={
          <>
            <button type="button" className="button secondary" onClick={() => setAddOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="add-inv-form" className="button primary">
              Save item
            </button>
          </>
        }
      >
        <form id="add-inv-form" className="modal-form" onSubmit={handleAdd}>
          <label>
            Ingredient name *
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Organic Heavy Cream"
            />
          </label>
          <div className="form-row">
            <label>
              Category
              <select
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value as InventoryItem["category"] })
                }
              >
                <option value="Produce">Produce</option>
                <option value="Dairy">Dairy</option>
                <option value="Spices">Spices</option>
                <option value="Poultry">Poultry</option>
                <option value="Dry Goods">Dry Goods</option>
              </select>
            </label>
            <label>
              Supplier
              <input
                value={form.supplier}
                onChange={(e) => setForm({ ...form, supplier: e.target.value })}
                placeholder="Vendor name"
              />
            </label>
          </div>
          <div className="form-row">
            <label>
              Current stock
              <input
                type="number"
                min={0}
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
              />
            </label>
            <label>
              Par level
              <input
                type="number"
                min={1}
                value={form.parLevel}
                onChange={(e) => setForm({ ...form, parLevel: Number(e.target.value) })}
              />
            </label>
          </div>
          <div className="form-row">
            <label>
              Unit
              <select
                value={form.unit}
                onChange={(e) => setForm({ ...form, unit: e.target.value })}
              >
                <option value="kg">kg</option>
                <option value="g">g</option>
                <option value="L">L</option>
                <option value="pcs">pcs</option>
              </select>
            </label>
            <label>
              Unit cost (₹)
              <input
                type="number"
                min={1}
                value={form.costPerUnit}
                onChange={(e) => setForm({ ...form, costPerUnit: Number(e.target.value) })}
              />
            </label>
          </div>
        </form>
      </Modal>
    </div>
  );
}
