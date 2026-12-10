import { useState } from "react";
import { Icon, Modal, PageHeading } from "../components";
import { SupportTicket, useAppState } from "../store";

const FAQS = [
  {
    q: "How do I sync menu availability with Zomato & Swiggy?",
    a: "Go to Settings → Integrations and ensure Zomato Partner and Swiggy Partner are connected. Toggling any dish off in Menu Management pushes an update within 30 seconds.",
  },
  {
    q: "How are Loyalty points calculated for guests?",
    a: "By default guests earn 10 points per ₹100 spent across Dine-in and Direct Delivery. You can adjust rewards and point tiers anytime under Loyalty & Rewards.",
  },
  {
    q: "Can I manage multiple outlets from one login?",
    a: "Yes! Click the venue card at the bottom of the left sidebar to switch between Indiranagar, Koramangala, or view combined metrics across All Locations.",
  },
  {
    q: "How do I export GST-ready order reports?",
    a: "Navigate to Reports & Analytics or Orders and click Export. A formatted CSV file downloads immediately.",
  },
];

export function SupportPage() {
  const { tickets, createTicket, replyTicket, resolveTicket, deleteTicket } = useAppState();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [contactOpen, setContactOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [replyText, setReplyText] = useState("");

  const [form, setForm] = useState({
    subject: "",
    category: "POS & Billing" as SupportTicket["category"],
    priority: "Medium" as SupportTicket["priority"],
    message: "",
  });

  const openCount = tickets.filter((t) => t.status !== "Resolved").length;

  const handleSubmitTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.subject.trim() || !form.message.trim()) return;
    createTicket(
      {
        subject: form.subject.trim(),
        category: form.category,
        priority: form.priority,
      },
      form.message.trim()
    );
    setForm({ subject: "", category: "POS & Billing", priority: "Medium", message: "" });
    setContactOpen(false);
  };

  const activeTicketLive = selectedTicket
    ? tickets.find((t) => t.id === selectedTicket.id) ?? selectedTicket
    : null;

  return (
    <div className="page">
      <PageHeading
        eyebrow="ReDish support"
        title="Help & Support"
        description="Find answers or get help from our restaurant success team."
        action={
          <button type="button" className="button primary" onClick={() => setContactOpen(true)}>
            <Icon name="plus" />
            Contact support
          </button>
        }
      />

      <div className="mini-stats three">
        <div>
          <span>Avg. response</span>
          <strong>8 min</strong>
          <small>During business hours</small>
        </div>
        <div>
          <span>Open tickets</span>
          <strong>{openCount}</strong>
          <small>{openCount > 0 ? "Awaiting team follow-up" : "All caught up"}</small>
        </div>
        <div>
          <span>System status</span>
          <strong>Operational</strong>
          <small>All POS & sync services online</small>
        </div>
      </div>

      <section className="dashboard-grid reports">
        <article className="panel data-panel">
          <div className="panel-head" style={{ paddingBottom: "12px" }}>
            <div>
              <h2>Your support tickets</h2>
              <p>Click any ticket to view conversation or reply</p>
            </div>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Ticket</th>
                  <th>Category</th>
                  <th>Priority</th>
                  <th>Updated</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {tickets.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="empty-cell">
                      No support tickets yet.
                    </td>
                  </tr>
                ) : (
                  tickets.map((tk) => (
                    <tr
                      key={tk.id}
                      className="clickable-row"
                      onClick={() => {
                        setSelectedTicket(tk);
                        setReplyText("");
                      }}
                    >
                      <td>
                        <strong>{tk.id}</strong>
                        <span>{tk.subject}</span>
                      </td>
                      <td className="muted">{tk.category}</td>
                      <td className="muted">{tk.priority}</td>
                      <td className="muted">{tk.updated}</td>
                      <td>
                        <span
                          className={`status ${
                            tk.status === "Resolved"
                              ? "completed"
                              : tk.status === "In Progress"
                                ? "ready"
                                : "pending"
                          }`}
                        >
                          {tk.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </article>

        <article className="panel faq-panel">
          <div className="panel-head">
            <div>
              <h2>Quick answers</h2>
              <p>Common questions from restaurant teams</p>
            </div>
          </div>
          <div className="faq-list">
            {FAQS.map((item, idx) => (
              <div key={item.q} className="faq-item">
                <button
                  type="button"
                  className="faq-question"
                  onClick={() => setOpenFaq((cur) => (cur === idx ? null : idx))}
                >
                  <span>{item.q}</span>
                  <Icon name="chevron" size={14} />
                </button>
                {openFaq === idx && <p className="faq-answer">{item.a}</p>}
              </div>
            ))}
          </div>
        </article>
      </section>

      <Modal
        open={contactOpen}
        onClose={() => setContactOpen(false)}
        title="Contact ReDish Support"
        subtitle="Our restaurant success engineers respond within 10 minutes."
        footer={
          <>
            <button type="button" className="button secondary" onClick={() => setContactOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="support-ticket-form" className="button primary">
              Submit ticket
            </button>
          </>
        }
      >
        <form id="support-ticket-form" className="modal-form" onSubmit={handleSubmitTicket}>
          <label>
            Subject *
            <input
              required
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              placeholder="Briefly describe what you need help with"
            />
          </label>
          <div className="form-row">
            <label>
              Category
              <select
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value as SupportTicket["category"] })
                }
              >
                <option value="POS & Billing">POS & Billing</option>
                <option value="Reservations">Reservations</option>
                <option value="Menu Sync">Menu Sync</option>
                <option value="Account">Account</option>
              </select>
            </label>
            <label>
              Priority
              <select
                value={form.priority}
                onChange={(e) =>
                  setForm({ ...form, priority: e.target.value as SupportTicket["priority"] })
                }
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </label>
          </div>
          <label>
            Message *
            <textarea
              required
              rows={4}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="Share order IDs, outlet name, or details..."
            />
          </label>
        </form>
      </Modal>

      <Modal
        open={Boolean(activeTicketLive)}
        onClose={() => setSelectedTicket(null)}
        title={`${activeTicketLive?.id ?? ""} · ${activeTicketLive?.subject ?? ""}`}
        subtitle={`${activeTicketLive?.category ?? ""} · ${activeTicketLive?.status ?? ""}`}
        footer={
          activeTicketLive && (
            <>
              <button
                type="button"
                className="button secondary danger-text"
                style={{ marginRight: "auto" }}
                onClick={() => {
                  deleteTicket(activeTicketLive.id);
                  setSelectedTicket(null);
                }}
              >
                <Icon name="trash" size={14} />
                Delete ticket
              </button>
              {activeTicketLive.status !== "Resolved" && (
                <button
                  type="button"
                  className="button secondary"
                  onClick={() => resolveTicket(activeTicketLive.id)}
                >
                  Mark resolved
                </button>
              )}
              <button
                type="button"
                className="button primary"
                onClick={() => setSelectedTicket(null)}
              >
                Close
              </button>
            </>
          )
        }
      >
        {activeTicketLive && (
          <div className="modal-form">
            <div className="ticket-thread">
              {activeTicketLive.messages.map((m, i) => (
                <div key={i} className={`ticket-msg ${m.sender === "You" ? "mine" : "theirs"}`}>
                  <div className="ticket-msg-head">
                    <strong>{m.sender}</strong>
                    <small>{m.time}</small>
                  </div>
                  <p>{m.text}</p>
                </div>
              ))}
            </div>
            <form
              className="ticket-reply-row"
              onSubmit={(e) => {
                e.preventDefault();
                if (!replyText.trim()) return;
                replyTicket(activeTicketLive.id, replyText.trim());
                setReplyText("");
              }}
            >
              <input
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Write a reply..."
              />
              <button type="submit" className="button primary">
                Send
              </button>
            </form>
          </div>
        )}
      </Modal>
    </div>
  );
}
