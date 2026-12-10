import { useState } from "react";
import { ActionMenu, Icon, Modal, PageHeading } from "../components";
import { FloorTable, Reservation, ReservationStatus, useAppState } from "../store";

const HOURS = ["11 AM", "12 PM", "1 PM", "2 PM", "3 PM", "4 PM"];
const BASE_MONDAY = new Date(2025, 4, 19); // Mon 19 May 2025

function getWeekDates(weekOffset: number) {
  const days = [];
  const start = new Date(BASE_MONDAY);
  start.setDate(start.getDate() + weekOffset * 7);
  for (let i = 0; i < 7; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const weekday = d.toLocaleDateString("en-US", { weekday: "short" });
    const dayNum = d.getDate();
    days.push({ weekday, dayNum, date: d });
  }
  const end = days[6].date;
  const label = `${days[0].dayNum} ${days[0].date.toLocaleDateString("en-US", { month: "short" })} – ${end.getDate()} ${end.toLocaleDateString("en-US", { month: "short", year: "numeric" })}`;
  return { days, label };
}

export function ReservationsPage() {
  const {
    reservations,
    addReservation,
    updateReservationStatus,
    deleteReservation,
    tables,
    updateTableStatus,
  } = useAppState();

  const [view, setView] = useState<"Calendar" | "List" | "Floor plan">("Calendar");
  const [weekOffset, setWeekOffset] = useState(0);
  const [listFilter, setListFilter] = useState<"All" | ReservationStatus>("All");
  const [listSearch, setListSearch] = useState("");
  const [zoneFilter, setZoneFilter] = useState<"All" | FloorTable["zone"]>("All");

  const [newOpen, setNewOpen] = useState(false);
  const [selectedRes, setSelectedRes] = useState<Reservation | null>(null);
  const [selectedTable, setSelectedTable] = useState<FloorTable | null>(null);
  const [walkinName, setWalkinName] = useState("");

  const [form, setForm] = useState({
    guestName: "",
    phone: "",
    guests: 4,
    dayIndex: 1,
    hourIndex: 1,
    table: "T-05",
    notes: "",
  });

  const { days, label: weekLabel } = getWeekDates(weekOffset);
  const weekBookings = reservations.filter(
    (r) => r.weekOffset === weekOffset && r.status !== "Cancelled"
  );

  const occupiedCount = tables.filter((t) => t.status === "Occupied").length;
  const reservedCount = tables.filter((t) => t.status === "Reserved").length;
  const availableCount = tables.filter((t) => t.status === "Available").length;
  const occupancyPct = Math.round(((occupiedCount + reservedCount) / tables.length) * 100);

  const nextArrivals = reservations
    .filter((r) => r.weekOffset === 0 && r.dayIndex === 1 && r.status !== "Cancelled" && r.status !== "Completed")
    .slice(0, 4);

  const openNewAtSlot = (dayIndex: number, hourIndex: number) => {
    const freeTable = tables.find((t) => t.status === "Available")?.id || "T-05";
    setForm({
      guestName: "",
      phone: "",
      guests: 4,
      dayIndex,
      hourIndex,
      table: freeTable,
      notes: "",
    });
    setNewOpen(true);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.guestName.trim()) return;
    const hourStr = HOURS[form.hourIndex];
    const [num, period] = hourStr.split(" ");
    addReservation({
      guestName: form.guestName.trim(),
      phone: form.phone.trim() || "+91 98450 00000",
      guests: Number(form.guests) || 2,
      weekOffset,
      dayIndex: form.dayIndex,
      hourIndex: form.hourIndex,
      time: `${num}:00`,
      period: period as "AM" | "PM",
      table: form.table,
      status: "Confirmed",
      notes: form.notes.trim(),
    });
    setNewOpen(false);
  };

  const filteredList = reservations.filter((r) => {
    const q = listSearch.trim().toLowerCase();
    const matchQ =
      !q ||
      r.guestName.toLowerCase().includes(q) ||
      r.table.toLowerCase().includes(q) ||
      r.phone.toLowerCase().includes(q);
    const matchStatus = listFilter === "All" || r.status === listFilter;
    return matchQ && matchStatus;
  });

  const filteredTables = tables.filter((t) => zoneFilter === "All" || t.zone === zoneFilter);

  return (
    <div className="page">
      <PageHeading
        eyebrow="Front of house"
        title="Reservations"
        description="Manage bookings and maximize table occupancy."
        action={
          <button
            type="button"
            className="button primary"
            onClick={() => openNewAtSlot(1, 1)}
          >
            <Icon name="plus" />
            New reservation
          </button>
        }
      />

      <div className="reservation-toolbar">
        <div className="segmented large">
          {(["Calendar", "List", "Floor plan"] as const).map((x) => (
            <button
              key={x}
              type="button"
              className={view === x ? "selected" : ""}
              onClick={() => setView(x)}
            >
              {x}
            </button>
          ))}
        </div>
        <div className="heading-actions">
          <button type="button" className="button secondary" onClick={() => setWeekOffset(0)}>
            Today
          </button>
          <button
            type="button"
            className="button secondary icon-only"
            aria-label="Previous week"
            onClick={() => setWeekOffset((w) => w - 1)}
          >
            ‹
          </button>
          <button
            type="button"
            className="button secondary icon-only"
            aria-label="Next week"
            onClick={() => setWeekOffset((w) => w + 1)}
          >
            ›
          </button>
          <strong>{weekLabel}</strong>
        </div>
      </div>

      <section className="reservation-layout">
        {view === "Calendar" && (
          <article className="panel calendar-card">
            <div className="week-head">
              <span>Time</span>
              {days.map((d, i) => (
                <div className={weekOffset === 0 && i === 1 ? "today" : ""} key={d.weekday + d.dayNum}>
                  <span>{d.weekday}</span>
                  <strong>{d.dayNum}</strong>
                </div>
              ))}
            </div>
            <div className="week-body">
              {HOURS.map((t, row) => (
                <div className="calendar-row" key={t}>
                  <span>{t}</span>
                  {days.map((_, col) => {
                    const slotBookings = weekBookings.filter(
                      (b) => b.hourIndex === row && b.dayIndex === col
                    );
                    return (
                      <div
                        key={col}
                        className="calendar-cell"
                        onClick={() => {
                          if (slotBookings.length === 0) openNewAtSlot(col, row);
                        }}
                        title={slotBookings.length === 0 ? "Click to add reservation" : undefined}
                      >
                        {slotBookings.slice(0, 2).map((b, bIdx) => (
                          <button
                            type="button"
                            key={b.id}
                            className={`booking b${(row + col + bIdx) % 3} booking-btn`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedRes(b);
                            }}
                          >
                            <strong>{b.guestName}</strong>
                            <span>
                              {b.guests} guests · {b.table}
                            </span>
                          </button>
                        ))}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </article>
        )}

        {view === "List" && (
          <article className="panel data-panel">
            <div className="toolbar">
              <label className="table-search">
                <Icon name="search" />
                <input
                  value={listSearch}
                  onChange={(e) => setListSearch(e.target.value)}
                  placeholder="Search guest, phone or table..."
                />
              </label>
              <div className="segmented">
                {(["All", "Confirmed", "Pending", "Seated", "Completed"] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={listFilter === st ? "selected" : ""}
                    onClick={() => setListFilter(st)}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Guest</th>
                    <th>Day & Time</th>
                    <th>Party</th>
                    <th>Table</th>
                    <th>Status</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {filteredList.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="empty-cell">
                        No reservations yet.
                      </td>
                    </tr>
                  ) : (
                    filteredList.map((r) => {
                      const dayObj = getWeekDates(r.weekOffset).days[r.dayIndex];
                      return (
                        <tr key={r.id} className="clickable-row" onClick={() => setSelectedRes(r)}>
                          <td>
                            <strong>{r.guestName}</strong>
                            <span>{r.phone}</span>
                          </td>
                          <td className="muted">
                            {dayObj.weekday} {dayObj.dayNum} · {r.time} {r.period}
                          </td>
                          <td>
                            <strong>{r.guests} guests</strong>
                          </td>
                          <td className="muted">{r.table}</td>
                          <td>
                            <span className={`status ${r.status.toLowerCase()}`}>{r.status}</span>
                          </td>
                          <td onClick={(e) => e.stopPropagation()}>
                            <ActionMenu
                              items={[
                                {
                                  label: "Confirm booking",
                                  onClick: () => updateReservationStatus(r.id, "Confirmed"),
                                },
                                {
                                  label: "Seat guests",
                                  onClick: () => updateReservationStatus(r.id, "Seated"),
                                },
                                {
                                  label: "Mark completed",
                                  onClick: () => updateReservationStatus(r.id, "Completed"),
                                },
                                {
                                  label: "Cancel booking",
                                  danger: true,
                                  onClick: () => updateReservationStatus(r.id, "Cancelled"),
                                },
                                {
                                  label: "Delete reservation",
                                  danger: true,
                                  onClick: () => deleteReservation(r.id),
                                },
                              ]}
                            />
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </article>
        )}

        {view === "Floor plan" && (
          <article className="panel floor-panel">
            <div className="toolbar">
              <div className="segmented large">
                {(["All", "Main Hall", "Patio", "Private"] as const).map((z) => (
                  <button
                    key={z}
                    type="button"
                    className={zoneFilter === z ? "selected" : ""}
                    onClick={() => setZoneFilter(z)}
                  >
                    {z}
                  </button>
                ))}
              </div>
              <span className="toolbar-spacer" />
              <div className="floor-legend">
                <span><i className="dot-avail" /> Available ({availableCount})</span>
                <span><i className="dot-occ" /> Occupied ({occupiedCount})</span>
                <span><i className="dot-res" /> Reserved ({reservedCount})</span>
              </div>
            </div>
            <div className="floor-grid">
              {filteredTables.map((t) => (
                <button
                  type="button"
                  key={t.id}
                  className={`table-tile ${t.status.toLowerCase()}`}
                  onClick={() => {
                    setSelectedTable(t);
                    setWalkinName(t.guestName || "");
                  }}
                >
                  <div className="table-tile-top">
                    <strong>{t.id}</strong>
                    <span>{t.seats} seats</span>
                  </div>
                  <div className="table-tile-mid">
                    <span className={`status ${t.status === "Occupied" ? "preparing" : t.status === "Reserved" ? "ready" : "confirmed"}`}>
                      {t.status}
                    </span>
                  </div>
                  <small>{t.guestName || t.zone}</small>
                </button>
              ))}
            </div>
          </article>
        )}

        <aside className="panel availability">
          <div className="panel-head">
            <div>
              <h2>Table availability</h2>
              <p>Tuesday, 20 May</p>
            </div>
            <span className="status confirmed">Live</span>
          </div>
          <div className="occupancy">
            <div
              className="ring"
              style={{
                background: `conic-gradient(var(--terra) 0 ${occupancyPct}%, #eee9e3 ${occupancyPct}%)`,
              }}
            >
              <strong>{occupancyPct}%</strong>
              <span>occupied</span>
            </div>
            <div>
              <strong>
                {occupiedCount + reservedCount} / {tables.length}
              </strong>
              <span>Occupied & reserved</span>
              <strong>{availableCount}</strong>
              <span>Tables available</span>
            </div>
          </div>
          <h3>Next arrivals</h3>
          {nextArrivals.length === 0 ? (
            <div className="empty-panel" style={{ padding: "18px 14px" }}>
              No upcoming arrivals today.
            </div>
          ) : (
            nextArrivals.map((x) => (
              <button
                type="button"
                className="next-arrival interactive-row"
                key={x.id}
                onClick={() => setSelectedRes(x)}
              >
                <strong>{x.time}</strong>
                <div>
                  <b>{x.guestName}</b>
                  <span>
                    {x.guests} guests · {x.table}
                  </span>
                </div>
                <Icon name="chevron" />
              </button>
            ))
          )}
        </aside>
      </section>

      <Modal
        open={newOpen}
        onClose={() => setNewOpen(false)}
        title="New reservation"
        subtitle={`Week of ${weekLabel}`}
        footer={
          <>
            <button type="button" className="button secondary" onClick={() => setNewOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="new-res-form" className="button primary">
              Confirm booking
            </button>
          </>
        }
      >
        <form id="new-res-form" className="modal-form" onSubmit={handleCreate}>
          <label>
            Guest name *
            <input
              required
              value={form.guestName}
              onChange={(e) => setForm({ ...form, guestName: e.target.value })}
              placeholder="e.g. Aarav & family"
            />
          </label>
          <div className="form-row">
            <label>
              Phone number
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 98450 11223"
              />
            </label>
            <label>
              Party size
              <input
                type="number"
                min={1}
                max={20}
                value={form.guests}
                onChange={(e) => setForm({ ...form, guests: Number(e.target.value) })}
              />
            </label>
          </div>
          <div className="form-row">
            <label>
              Day
              <select
                value={form.dayIndex}
                onChange={(e) => setForm({ ...form, dayIndex: Number(e.target.value) })}
              >
                {days.map((d, idx) => (
                  <option key={d.weekday + d.dayNum} value={idx}>
                    {d.weekday} {d.dayNum}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Time slot
              <select
                value={form.hourIndex}
                onChange={(e) => setForm({ ...form, hourIndex: Number(e.target.value) })}
              >
                {HOURS.map((h, idx) => (
                  <option key={h} value={idx}>
                    {h}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label>
            Assign table
            <select
              value={form.table}
              onChange={(e) => setForm({ ...form, table: e.target.value })}
            >
              {tables.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.id} ({t.seats} seats · {t.zone} · {t.status})
                </option>
              ))}
            </select>
          </label>
          <label>
            Special requests
            <input
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="High chair, birthday cake, patio preference..."
            />
          </label>
        </form>
      </Modal>

      <Modal
        open={Boolean(selectedRes)}
        onClose={() => setSelectedRes(null)}
        title={selectedRes?.guestName ?? "Reservation"}
        subtitle={`${selectedRes?.time ?? ""} ${selectedRes?.period ?? ""} · ${selectedRes?.table ?? ""}`}
        footer={
          selectedRes && (
            <>
              <button
                type="button"
                className="button secondary danger-text"
                style={{ marginRight: "auto" }}
                onClick={() => {
                  deleteReservation(selectedRes.id);
                  setSelectedRes(null);
                }}
              >
                <Icon name="trash" size={14} />
                Delete
              </button>
              <button
                type="button"
                className="button secondary"
                onClick={() => {
                  updateReservationStatus(selectedRes.id, "Cancelled");
                  setSelectedRes(null);
                }}
              >
                Cancel
              </button>
              {selectedRes.status !== "Seated" && (
                <button
                  type="button"
                  className="button secondary"
                  onClick={() => {
                    updateReservationStatus(selectedRes.id, "Seated");
                    setSelectedRes(null);
                  }}
                >
                  Seat guests
                </button>
              )}
              <button
                type="button"
                className="button primary"
                onClick={() => {
                  updateReservationStatus(selectedRes.id, "Completed");
                  setSelectedRes(null);
                }}
              >
                Mark completed
              </button>
            </>
          )
        }
      >
        {selectedRes && (
          <div className="detail-grid">
            <div>
              <span>Party size</span>
              <strong>{selectedRes.guests} guests</strong>
            </div>
            <div>
              <span>Phone</span>
              <strong>{selectedRes.phone}</strong>
            </div>
            <div>
              <span>Table</span>
              <strong>{selectedRes.table}</strong>
            </div>
            <div>
              <span>Status</span>
              <span className={`status ${selectedRes.status.toLowerCase()}`}>
                {selectedRes.status}
              </span>
            </div>
            {selectedRes.notes && (
              <div className="span-2">
                <span>Notes</span>
                <p>{selectedRes.notes}</p>
              </div>
            )}
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(selectedTable)}
        onClose={() => setSelectedTable(null)}
        title={`Table ${selectedTable?.id ?? ""}`}
        subtitle={`${selectedTable?.seats ?? 2} seats · ${selectedTable?.zone ?? ""}`}
        footer={
          selectedTable && (
            <>
              <button
                type="button"
                className="button secondary"
                onClick={() => {
                  updateTableStatus(selectedTable.id, "Available", undefined);
                  setSelectedTable(null);
                }}
              >
                Mark Available
              </button>
              <button
                type="button"
                className="button secondary"
                onClick={() => {
                  updateTableStatus(
                    selectedTable.id,
                    "Reserved",
                    walkinName.trim() || "Reserved Guest"
                  );
                  setSelectedTable(null);
                }}
              >
                Mark Reserved
              </button>
              <button
                type="button"
                className="button primary"
                onClick={() => {
                  updateTableStatus(
                    selectedTable.id,
                    "Occupied",
                    walkinName.trim() || "Walk-in Party"
                  );
                  setSelectedTable(null);
                }}
              >
                Seat Party
              </button>
            </>
          )
        }
      >
        {selectedTable && (
          <div className="modal-form">
            <div className="detail-grid">
              <div>
                <span>Current status</span>
                <strong>{selectedTable.status}</strong>
              </div>
              <div>
                <span>Zone</span>
                <strong>{selectedTable.zone}</strong>
              </div>
            </div>
            <label>
              Guest / party name
              <input
                value={walkinName}
                onChange={(e) => setWalkinName(e.target.value)}
                placeholder="Walk-in party or guest name"
              />
            </label>
          </div>
        )}
      </Modal>
    </div>
  );
}
