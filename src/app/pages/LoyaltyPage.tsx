import { useState } from "react";
import { ActionMenu, Icon, Modal, PageHeading } from "../components";
import { LoyaltyReward, formatINR, useAppState } from "../store";

export function LoyaltyPage() {
  const {
    rewards,
    addReward,
    toggleRewardStatus,
    recordRewardRedemption,
    deleteReward,
    customers,
  } = useAppState();

  const [tab, setTab] = useState<"rewards" | "members">("rewards");
  const [search, setSearch] = useState("");
  const [createOpen, setCreateOpen] = useState(false);

  const [form, setForm] = useState({
    title: "",
    description: "",
    points: 350,
    type: "Free Item" as LoyaltyReward["type"],
  });

  const totalRedemptions = rewards.reduce((acc, r) => acc + r.redemptions, 0);

  const filteredRewards = rewards.filter((r) => {
    const q = search.trim().toLowerCase();
    return !q || r.title.toLowerCase().includes(q) || r.description.toLowerCase().includes(q);
  });

  const filteredMembers = customers.filter((c) => {
    const q = search.trim().toLowerCase();
    return !q || c.name.toLowerCase().includes(q) || c.category.toLowerCase().includes(q);
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    addReward({
      title: form.title.trim(),
      description: form.description.trim() || "Redeemable on dine-in & direct orders",
      points: Number(form.points) || 100,
      type: form.type,
      status: "Active",
    });
    setForm({ title: "", description: "", points: 350, type: "Free Item" });
    setCreateOpen(false);
  };

  return (
    <div className="page">
      <PageHeading
        eyebrow="Retention"
        title="Loyalty & Rewards"
        description="Build rewarding relationships with your most valuable guests."
        action={
          <button type="button" className="button primary" onClick={() => setCreateOpen(true)}>
            <Icon name="plus" />
            Create reward
          </button>
        }
      />

      <div className="mini-stats three">
        <div>
          <span>Active members</span>
          <strong>{customers.length.toLocaleString("en-IN")}</strong>
          <small>Enrolled from CRM</small>
        </div>
        <div>
          <span>Points issued</span>
          <strong>
            {customers.reduce((acc, c) => acc + Math.round(c.spent / 10), 0).toLocaleString("en-IN")}
          </strong>
          <small>Calculated from guest spend</small>
        </div>
        <div>
          <span>Rewards redeemed</span>
          <strong>{totalRedemptions}</strong>
          <small>{rewards.filter((r) => r.status === "Active").length} active perks</small>
        </div>
      </div>

      <article className="panel data-panel">
        <div className="toolbar wrap-toolbar">
          <div className="segmented large">
            <button
              type="button"
              className={tab === "rewards" ? "selected" : ""}
              onClick={() => setTab("rewards")}
            >
              Rewards Catalog
            </button>
            <button
              type="button"
              className={tab === "members" ? "selected" : ""}
              onClick={() => setTab("members")}
            >
              Member Balances
            </button>
          </div>
          <label className="table-search">
            <Icon name="search" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={tab === "rewards" ? "Search rewards..." : "Search member name..."}
            />
          </label>
        </div>

        {tab === "rewards" ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Reward</th>
                  <th>Type</th>
                  <th>Points Cost</th>
                  <th>Redemptions</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filteredRewards.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="empty-cell">
                      No rewards created yet. Click “Create reward” to add one.
                    </td>
                  </tr>
                ) : (
                  filteredRewards.map((r) => (
                    <tr key={r.id}>
                      <td>
                        <strong>{r.title}</strong>
                        <span>{r.description}</span>
                      </td>
                      <td className="muted">{r.type}</td>
                      <td>
                        <strong>{r.points === 0 ? "Birthday perk" : `${r.points} pts`}</strong>
                      </td>
                      <td>
                        <strong>{r.redemptions}</strong>
                      </td>
                      <td>
                        <span className={`status ${r.status === "Active" ? "confirmed" : "pending"}`}>
                          {r.status}
                        </span>
                      </td>
                      <td>
                        <ActionMenu
                          items={[
                            {
                              label: "Log redemption (+1)",
                              onClick: () => recordRewardRedemption(r.id),
                            },
                            {
                              label: r.status === "Active" ? "Pause reward" : "Activate reward",
                              onClick: () => toggleRewardStatus(r.id),
                            },
                            {
                              label: "Delete reward",
                              danger: true,
                              onClick: () => deleteReward(r.id),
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
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Member</th>
                  <th>Tier</th>
                  <th>Total Orders</th>
                  <th>Lifetime Spend</th>
                  <th>Points Balance</th>
                </tr>
              </thead>
              <tbody>
                {filteredMembers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="empty-cell">
                      No loyalty members yet. Add customers in the Customers page first.
                    </td>
                  </tr>
                ) : (
                  filteredMembers.map((c) => {
                    const pts = Math.round(c.spent / 10);
                    const tier = c.category === "VIP" ? "Gold" : c.orders >= 10 ? "Silver" : "Bronze";
                    return (
                      <tr key={c.id}>
                        <td>
                          <div className="customer-cell">
                            <div className={`avatar tiny ${c.color}`}>{c.initials}</div>
                            <div>
                              <strong>{c.name}</strong>
                              <span>{c.phone}</span>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className={`category ${c.category.toLowerCase()}`}>{tier} Tier</span>
                        </td>
                        <td className="muted">{c.orders}</td>
                        <td>
                          <strong>{formatINR(c.spent)}</strong>
                        </td>
                        <td>
                          <strong>{pts.toLocaleString("en-IN")} pts</strong>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </article>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create loyalty reward"
        subtitle="Add a new perk for guests to unlock with points."
        footer={
          <>
            <button type="button" className="button secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="reward-form" className="button primary">
              Publish reward
            </button>
          </>
        }
      >
        <form id="reward-form" className="modal-form" onSubmit={handleCreate}>
          <label>
            Reward title *
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Free Masala Chai & Samosa"
            />
          </label>
          <div className="form-row">
            <label>
              Reward type
              <select
                value={form.type}
                onChange={(e) =>
                  setForm({ ...form, type: e.target.value as LoyaltyReward["type"] })
                }
              >
                <option value="Free Item">Free Item</option>
                <option value="Discount">Discount</option>
                <option value="Experience">Experience</option>
              </select>
            </label>
            <label>
              Points required
              <input
                type="number"
                min={0}
                value={form.points}
                onChange={(e) => setForm({ ...form, points: Number(e.target.value) })}
              />
            </label>
          </div>
          <label>
            Description / terms
            <input
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Valid on dine-in orders above ₹800"
            />
          </label>
        </form>
      </Modal>
    </div>
  );
}
