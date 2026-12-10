import { useState } from "react";
import { ActionMenu, Icon, Modal, PageHeading } from "../components";
import { Campaign, formatINR, useAppState } from "../store";

const CHANNELS: ("All" | Campaign["channel"])[] = ["All", "WhatsApp", "SMS", "Email"];

export function MarketingPage() {
  const { campaigns, addCampaign, toggleCampaignStatus, deleteCampaign } = useAppState();
  const [channel, setChannel] = useState<"All" | Campaign["channel"]>("All");
  const [search, setSearch] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [previewCampaign, setPreviewCampaign] = useState<Campaign | null>(null);

  const [form, setForm] = useState({
    name: "",
    channel: "WhatsApp" as Campaign["channel"],
    audience: "All Active Guests (1,840)",
    status: "Active" as Campaign["status"],
    message: "",
  });

  const filtered = campaigns.filter((c) => {
    const q = search.trim().toLowerCase();
    const matchCh = channel === "All" || c.channel === channel;
    const matchQ =
      !q || c.name.toLowerCase().includes(q) || c.audience.toLowerCase().includes(q);
    return matchCh && matchQ;
  });

  const activeCount = campaigns.filter((c) => c.status === "Active").length;
  const totalDelivered = campaigns.reduce((acc, c) => acc + c.delivered, 0);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    addCampaign({
      name: form.name.trim(),
      channel: form.channel,
      audience: form.audience,
      status: form.status,
      message:
        form.message.trim() ||
        "Enjoy an exclusive dining offer at Saffron Plate this week. Book your table today!",
    });
    setForm({
      name: "",
      channel: "WhatsApp",
      audience: "All Active Guests (1,840)",
      status: "Active",
      message: "",
    });
    setCreateOpen(false);
  };

  return (
    <div className="page">
      <PageHeading
        eyebrow="Growth"
        title="Marketing & Campaigns"
        description="Create targeted campaigns that bring guests back."
        action={
          <button type="button" className="button primary" onClick={() => setCreateOpen(true)}>
            <Icon name="plus" />
            New campaign
          </button>
        }
      />

      <div className="mini-stats three">
        <div>
          <span>Active campaigns</span>
          <strong>{activeCount}</strong>
          <small>{campaigns.filter((c) => c.status === "Scheduled").length} scheduled</small>
        </div>
        <div>
          <span>Messages delivered</span>
          <strong>{totalDelivered.toLocaleString("en-IN")}</strong>
          <small>Across all channels</small>
        </div>
        <div>
          <span>Conversion rate</span>
          <strong>{campaigns.length > 0 ? "8.5%" : "0%"}</strong>
          <small>{campaigns.length} total campaigns</small>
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
              placeholder="Search campaigns or audiences..."
            />
          </label>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Campaign</th>
                <th>Channel</th>
                <th>Delivered</th>
                <th>Conversion</th>
                <th>Attributed Revenue</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="empty-cell">
                    No campaigns yet. Click “New campaign” to create one.
                  </td>
                </tr>
              ) : (
                filtered.map((c) => (
                  <tr key={c.id} className="clickable-row" onClick={() => setPreviewCampaign(c)}>
                    <td>
                      <strong>{c.name}</strong>
                      <span>{c.audience}</span>
                    </td>
                    <td className="muted">{c.channel}</td>
                    <td>
                      <strong>{c.delivered.toLocaleString("en-IN")}</strong>
                    </td>
                    <td className="muted">{c.conversion}</td>
                    <td>
                      <strong>{formatINR(c.revenue)}</strong>
                    </td>
                    <td>
                      <span
                        className={`status ${
                          c.status === "Active"
                            ? "confirmed"
                            : c.status === "Scheduled"
                              ? "ready"
                              : c.status === "Completed"
                                ? "completed"
                                : "pending"
                        }`}
                      >
                        {c.status}
                      </span>
                    </td>
                    <td onClick={(e) => e.stopPropagation()}>
                      <ActionMenu
                        items={[
                          { label: "Preview message", onClick: () => setPreviewCampaign(c) },
                          ...(c.status !== "Completed"
                            ? [
                                {
                                  label: c.status === "Active" ? "Pause campaign" : "Launch / Resume",
                                  onClick: () => toggleCampaignStatus(c.id),
                                },
                              ]
                            : []),
                          {
                            label: "Delete campaign",
                            danger: true,
                            onClick: () => deleteCampaign(c.id),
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
        title="Launch new campaign"
        subtitle="Reach guests via WhatsApp, SMS, or Email."
        footer={
          <>
            <button type="button" className="button secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="campaign-form" className="button primary">
              {form.status === "Active" ? "Launch now" : "Schedule campaign"}
            </button>
          </>
        }
      >
        <form id="campaign-form" className="modal-form" onSubmit={handleCreate}>
          <label>
            Campaign name *
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Father's Day Family Feast"
            />
          </label>
          <div className="form-row">
            <label>
              Channel
              <select
                value={form.channel}
                onChange={(e) =>
                  setForm({ ...form, channel: e.target.value as Campaign["channel"] })
                }
              >
                <option value="WhatsApp">WhatsApp</option>
                <option value="SMS">SMS</option>
                <option value="Email">Email</option>
              </select>
            </label>
            <label>
              Delivery timing
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value as Campaign["status"] })
                }
              >
                <option value="Active">Send immediately</option>
                <option value="Scheduled">Schedule for weekend</option>
              </select>
            </label>
          </div>
          <label>
            Target audience
            <select
              value={form.audience}
              onChange={(e) => setForm({ ...form, audience: e.target.value })}
            >
              <option>All Active Guests (1,840)</option>
              <option>VIP Tier (426)</option>
              <option>Inactive 45+ Days (310)</option>
              <option>Indiranagar Regulars (690)</option>
            </select>
          </label>
          <label>
            Message copy
            <textarea
              rows={3}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="Write your guest offer..."
            />
          </label>
        </form>
      </Modal>

      <Modal
        open={Boolean(previewCampaign)}
        onClose={() => setPreviewCampaign(null)}
        title={previewCampaign?.name ?? "Campaign"}
        subtitle={`${previewCampaign?.channel ?? ""} · ${previewCampaign?.audience ?? ""}`}
        footer={
          <button
            type="button"
            className="button primary"
            onClick={() => setPreviewCampaign(null)}
          >
            Close
          </button>
        }
      >
        {previewCampaign && (
          <div className="modal-form">
            <div className="campaign-preview-bubble">{previewCampaign.message}</div>
            <div className="detail-grid">
              <div>
                <span>Delivered</span>
                <strong>{previewCampaign.delivered.toLocaleString("en-IN")}</strong>
              </div>
              <div>
                <span>Conversion</span>
                <strong>{previewCampaign.conversion}</strong>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
