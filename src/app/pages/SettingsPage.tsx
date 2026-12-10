import { useState } from "react";
import { Icon, Modal, PageHeading } from "../components";
import { useAppState } from "../store";

export function SettingsPage() {
  const {
    profile,
    updateProfile,
    integrations,
    toggleIntegration,
    locations,
    toggleLocationActive,
    addLocation,
  } = useAppState();

  const [tab, setTab] = useState<"profile" | "integrations" | "locations">("profile");
  const [form, setForm] = useState(profile);
  const [addLocOpen, setAddLocOpen] = useState(false);
  const [locForm, setLocForm] = useState({
    name: profile.name,
    area: "",
    address: "",
    tables: 16,
    manager: "",
  });

  const handleSaveProfile = (e?: React.FormEvent) => {
    e?.preventDefault();
    updateProfile(form);
  };

  const handleAddLocation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!locForm.area.trim()) return;
    addLocation({
      name: locForm.name.trim() || profile.name,
      area: locForm.area.trim(),
      address: locForm.address.trim() || "Bengaluru",
      tables: Number(locForm.tables) || 16,
      manager: locForm.manager.trim() || "Store Manager",
    });
    setLocForm({ name: profile.name, area: "", address: "", tables: 16, manager: "" });
    setAddLocOpen(false);
  };

  const connectedCount = integrations.filter((i) => i.connected).length;
  const activeLocCount = locations.filter((l) => l.active).length;

  return (
    <div className="page">
      <PageHeading
        eyebrow="Account"
        title="Restaurant Settings"
        description="Manage your restaurant profile, preferences, and integrations."
        action={
          tab === "locations" ? (
            <button type="button" className="button primary" onClick={() => setAddLocOpen(true)}>
              <Icon name="plus" />
              Add location
            </button>
          ) : (
            <button type="button" className="button primary" onClick={() => handleSaveProfile()}>
              <Icon name="check" />
              Save changes
            </button>
          )
        }
      />

      <div className="mini-stats three">
        <div>
          <span>Profile completion</span>
          <strong>96%</strong>
          <small>GSTIN & timings verified</small>
        </div>
        <div>
          <span>Integrations</span>
          <strong>
            {connectedCount} / {integrations.length}
          </strong>
          <small>Connected apps</small>
        </div>
        <div>
          <span>Locations</span>
          <strong>{locations.length}</strong>
          <small>{activeLocCount} active outlets</small>
        </div>
      </div>

      <div className="toolbar menu-toolbar">
        <div className="segmented large">
          <button
            type="button"
            className={tab === "profile" ? "selected" : ""}
            onClick={() => setTab("profile")}
          >
            Restaurant Profile
          </button>
          <button
            type="button"
            className={tab === "integrations" ? "selected" : ""}
            onClick={() => setTab("integrations")}
          >
            Integrations ({connectedCount})
          </button>
          <button
            type="button"
            className={tab === "locations" ? "selected" : ""}
            onClick={() => setTab("locations")}
          >
            Locations ({locations.length})
          </button>
        </div>
      </div>

      {tab === "profile" && (
        <article className="panel settings-panel">
          <form className="settings-form" onSubmit={handleSaveProfile}>
            <div className="form-row">
              <label>
                Restaurant name
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </label>
              <label>
                Restaurant type
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                >
                  <option>Casual dining</option>
                  <option>Fine dining</option>
                  <option>Café</option>
                  <option>Cloud kitchen</option>
                </select>
              </label>
            </div>
            <div className="form-row">
              <label>
                Primary cuisine
                <input
                  value={form.cuisine}
                  onChange={(e) => setForm({ ...form, cuisine: e.target.value })}
                />
              </label>
              <label>
                GSTIN
                <input
                  value={form.gstin}
                  onChange={(e) => setForm({ ...form, gstin: e.target.value })}
                />
              </label>
            </div>
            <div className="form-row">
              <label>
                Contact phone
                <input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </label>
              <label>
                Contact email
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </label>
            </div>
            <label>
              Flagship street address
              <input
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            </label>
            <div className="form-row">
              <label>
                Opening time
                <input
                  type="time"
                  value={form.openTime}
                  onChange={(e) => setForm({ ...form, openTime: e.target.value })}
                />
              </label>
              <label>
                Closing time
                <input
                  type="time"
                  value={form.closeTime}
                  onChange={(e) => setForm({ ...form, closeTime: e.target.value })}
                />
              </label>
            </div>
            <div className="settings-toggles">
              <div className="setting-toggle-row">
                <div>
                  <strong>Auto-confirm online reservations</strong>
                  <span>Automatically confirm table requests up to 6 guests</span>
                </div>
                <label className="toggle">
                  <input
                    type="checkbox"
                    checked={form.autoConfirmReservations}
                    onChange={(e) =>
                      setForm({ ...form, autoConfirmReservations: e.target.checked })
                    }
                  />
                  <span></span>
                </label>
              </div>
            </div>
            <div className="settings-actions">
              <button type="submit" className="button primary">
                Save profile settings
              </button>
            </div>
          </form>
        </article>
      )}

      {tab === "integrations" && (
        <div className="integrations-grid">
          {integrations.map((intg) => (
            <article className="panel integration-card" key={intg.id}>
              <div className="integration-top">
                <div>
                  <span className="eyebrow">{intg.category}</span>
                  <h3>{intg.name}</h3>
                </div>
                <span className={`status ${intg.connected ? "confirmed" : "pending"}`}>
                  {intg.connected ? "Connected" : "Disconnected"}
                </span>
              </div>
              <p>{intg.description}</p>
              <div className="integration-foot">
                <small>Sync: {intg.lastSync}</small>
                <button
                  type="button"
                  className={`button ${intg.connected ? "secondary" : "primary"}`}
                  onClick={() => toggleIntegration(intg.id)}
                >
                  {intg.connected ? "Disconnect" : "Connect"}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {tab === "locations" && (
        <article className="panel data-panel">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Outlet</th>
                  <th>Address</th>
                  <th>Tables</th>
                  <th>Manager</th>
                  <th>Status</th>
                  <th>Active</th>
                </tr>
              </thead>
              <tbody>
                {locations.map((loc) => (
                  <tr key={loc.id}>
                    <td>
                      <div className="customer-cell">
                        <div className="avatar square tiny">{loc.shortCode}</div>
                        <div>
                          <strong>{loc.name}</strong>
                          <span>{loc.area}</span>
                        </div>
                      </div>
                    </td>
                    <td className="muted">{loc.address}</td>
                    <td>
                      <strong>{loc.tables}</strong>
                    </td>
                    <td className="muted">{loc.manager}</td>
                    <td>
                      <span className={`status ${loc.active ? "confirmed" : "cancelled"}`}>
                        {loc.active ? "Active" : "Paused"}
                      </span>
                    </td>
                    <td>
                      <label className="toggle">
                        <input
                          type="checkbox"
                          checked={loc.active}
                          onChange={() => toggleLocationActive(loc.id)}
                        />
                        <span></span>
                      </label>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>
      )}

      <Modal
        open={addLocOpen}
        onClose={() => setAddLocOpen(false)}
        title="Add restaurant outlet"
        subtitle="Expand your ReDish workspace to a new branch."
        footer={
          <>
            <button type="button" className="button secondary" onClick={() => setAddLocOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="add-loc-form" className="button primary">
              Add outlet
            </button>
          </>
        }
      >
        <form id="add-loc-form" className="modal-form" onSubmit={handleAddLocation}>
          <label>
            Area / City *
            <input
              required
              value={locForm.area}
              onChange={(e) => setLocForm({ ...locForm, area: e.target.value })}
              placeholder="e.g. Whitefield, Bengaluru"
            />
          </label>
          <label>
            Street address
            <input
              value={locForm.address}
              onChange={(e) => setLocForm({ ...locForm, address: e.target.value })}
              placeholder="ITPL Main Road, Whitefield"
            />
          </label>
          <div className="form-row">
            <label>
              Table count
              <input
                type="number"
                min={1}
                value={locForm.tables}
                onChange={(e) => setLocForm({ ...locForm, tables: Number(e.target.value) })}
              />
            </label>
            <label>
              Outlet manager
              <input
                value={locForm.manager}
                onChange={(e) => setLocForm({ ...locForm, manager: e.target.value })}
                placeholder="Manager name"
              />
            </label>
          </div>
        </form>
      </Modal>
    </div>
  );
}
