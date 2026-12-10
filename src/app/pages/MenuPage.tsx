import { useState } from "react";
import { ActionMenu, Icon, Modal, PageHeading } from "../components";
import { MenuItem, formatINR, useAppState } from "../store";

const MENU_CATEGORIES: ("All items" | MenuItem["category"])[] = [
  "All items",
  "Starters",
  "Mains",
  "Biryani",
  "Desserts",
];

export function MenuPage() {
  const { menuItems, addMenuItem, updateMenuItem, toggleMenuAvailability, deleteMenuItem } =
    useAppState();

  const [category, setCategory] = useState<"All items" | MenuItem["category"]>("All items");
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<MenuItem | null>(null);

  const [form, setForm] = useState({
    name: "",
    description: "",
    category: "Mains" as MenuItem["category"],
    price: 450,
    badge: "Popular",
    veg: true,
    available: true,
  });

  const filtered = menuItems.filter((item) => {
    const q = search.trim().toLowerCase();
    const matchCat = category === "All items" || item.category === category;
    const matchQ =
      !q || item.name.toLowerCase().includes(q) || item.description.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  const availableCount = menuItems.filter((m) => m.available).length;
  const availablePct = menuItems.length
    ? ((availableCount / menuItems.length) * 100).toFixed(1)
    : "0";
  const topDish = [...menuItems].sort((a, b) => b.soldThisWeek - a.soldThisWeek)[0];

  const openAdd = () => {
    setEditing(null);
    setForm({
      name: "",
      description: "",
      category: "Mains",
      price: 450,
      badge: "Popular",
      veg: true,
      available: true,
    });
    setModalOpen(true);
  };

  const openEdit = (item: MenuItem) => {
    setEditing(item);
    setForm({
      name: item.name,
      description: item.description,
      category: item.category,
      price: item.price,
      badge: item.badge,
      veg: item.veg,
      available: item.available,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    if (editing) {
      updateMenuItem(editing.id, {
        ...form,
        name: form.name.trim(),
        description: form.description.trim(),
        price: Number(form.price) || 100,
      });
    } else {
      addMenuItem({
        ...form,
        name: form.name.trim(),
        description: form.description.trim() || "Prepared fresh to order",
        price: Number(form.price) || 100,
      });
    }
    setModalOpen(false);
  };

  return (
    <div className="page">
      <PageHeading
        eyebrow="Catalogue"
        title="Menu Management"
        description="Manage dishes, pricing, categories, and availability."
        action={
          <button type="button" className="button primary" onClick={openAdd}>
            <Icon name="plus" />
            Add menu item
          </button>
        }
      />

      <div className="mini-stats three">
        <div>
          <span>Menu items</span>
          <strong>{menuItems.length}</strong>
          <small>Across 4 active categories</small>
        </div>
        <div>
          <span>Available now</span>
          <strong>{availableCount}</strong>
          <small>{availablePct}% of menu</small>
        </div>
        <div>
          <span>Top item</span>
          <strong>{topDish?.name ?? "—"}</strong>
          <small>{topDish ? `${topDish.soldThisWeek} sold this week` : ""}</small>
        </div>
      </div>

      <div className="toolbar menu-toolbar">
        <div className="segmented large">
          {MENU_CATEGORIES.map((x) => (
            <button
              key={x}
              type="button"
              className={category === x ? "selected" : ""}
              onClick={() => setCategory(x)}
            >
              {x}
            </button>
          ))}
        </div>
        <label className="table-search">
          <Icon name="search" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search menu"
          />
        </label>
      </div>

      {filtered.length === 0 ? (
        <article className="panel empty-panel">
          <p>No dishes match your search or category filter.</p>
        </article>
      ) : (
        <div className="menu-grid">
          {filtered.map((item) => (
            <article className={`menu-card ${!item.available ? "unavailable" : ""}`} key={item.id}>
              <div className={`menu-photo food-${item.photoVariant}`}>
                <span>{item.badge}</span>
                <ActionMenu
                  buttonClassName="menu-card-more"
                  items={[
                    { label: "Edit dish", onClick: () => openEdit(item) },
                    {
                      label: item.badge === "Featured" ? "Clear badge" : "Mark as Featured",
                      onClick: () =>
                        updateMenuItem(item.id, {
                          badge: item.badge === "Featured" ? "" : "Featured",
                        }),
                    },
                    {
                      label: item.available ? "Mark sold out" : "Mark available",
                      onClick: () => toggleMenuAvailability(item.id),
                    },
                    {
                      label: "Delete dish",
                      danger: true,
                      onClick: () => deleteMenuItem(item.id),
                    },
                  ]}
                />
              </div>
              <div className="menu-copy">
                <div>
                  <div className="menu-title-row">
                    <h3>{item.name}</h3>
                    <span className={`diet-dot ${item.veg ? "veg" : "nonveg"}`} title={item.veg ? "Veg" : "Non-veg"} />
                  </div>
                  <p>{item.description}</p>
                </div>
                <div className="menu-bottom">
                  <strong>{formatINR(item.price)}</strong>
                  <label className="toggle" title={item.available ? "Available" : "Unavailable"}>
                    <input
                      type="checkbox"
                      checked={item.available}
                      onChange={() => toggleMenuAvailability(item.id)}
                    />
                    <span></span>
                  </label>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit ${editing.name}` : "Add menu item"}
        subtitle="Changes sync immediately to dine-in and online menus."
        footer={
          <>
            {editing && (
              <button
                type="button"
                className="button secondary danger-text"
                style={{ marginRight: "auto" }}
                onClick={() => {
                  deleteMenuItem(editing.id);
                  setModalOpen(false);
                }}
              >
                <Icon name="trash" size={14} />
                Delete dish
              </button>
            )}
            <button type="button" className="button secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="menu-item-form" className="button primary">
              {editing ? "Save changes" : "Add dish"}
            </button>
          </>
        }
      >
        <form id="menu-item-form" className="modal-form" onSubmit={handleSubmit}>
          <label>
            Dish name *
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Palak Paneer"
            />
          </label>
          <div className="form-row">
            <label>
              Category
              <select
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value as MenuItem["category"] })
                }
              >
                <option value="Starters">Starters</option>
                <option value="Mains">Mains</option>
                <option value="Biryani">Biryani</option>
                <option value="Desserts">Desserts</option>
              </select>
            </label>
            <label>
              Price (₹)
              <input
                type="number"
                min={50}
                value={form.price}
                onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
              />
            </label>
          </div>
          <div className="form-row">
            <label>
              Highlight badge
              <select
                value={form.badge}
                onChange={(e) => setForm({ ...form, badge: e.target.value })}
              >
                <option value="">None</option>
                <option value="Popular">Popular</option>
                <option value="Featured">Featured</option>
                <option value="Chef's Special">Chef's Special</option>
              </select>
            </label>
            <label>
              Dietary type
              <select
                value={form.veg ? "veg" : "nonveg"}
                onChange={(e) => setForm({ ...form, veg: e.target.value === "veg" })}
              >
                <option value="veg">Vegetarian</option>
                <option value="nonveg">Non-Vegetarian</option>
              </select>
            </label>
          </div>
          <label>
            Description
            <input
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Key ingredients and preparation style"
            />
          </label>
        </form>
      </Modal>
    </div>
  );
}
