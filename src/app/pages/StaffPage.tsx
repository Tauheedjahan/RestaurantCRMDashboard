import { useState } from "react";
import { ActionMenu, Icon, Modal, PageHeading } from "../components";
import { StaffMember, useAppState } from "../store";

const DEPTS: ("All" | StaffMember["department"])[] = [
  "All",
  "Management",
  "Kitchen",
  "Front of House",
  "Delivery",
];

export function StaffPage() {
  const { staff, addStaff, updateStaffStatus, deleteStaff } = useAppState();
  const [dept, setDept] = useState<"All" | StaffMember["department"]>("All");
  const [search, setSearch] = useState("");
  const [addOpen, setAddOpen] = useState(false);

  const [form, setForm] = useState({
    name: "",
    role: "Server",
    department: "Front of House" as StaffMember["department"],
    shift: "11:00 AM – 8:00 PM",
    phone: "",
    status: "On Shift" as StaffMember["status"],
  });

  const filtered = staff.filter((s) => {
    const q = search.trim().toLowerCase();
    const matchDept = dept === "All" || s.department === dept;
    const matchQ =
      !q || s.name.toLowerCase().includes(q) || s.role.toLowerCase().includes(q);
    return matchDept && matchQ;
  });

  const onShiftCount = staff.filter((s) => s.status === "On Shift").length;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    addStaff({
      name: form.name.trim(),
      role: form.role.trim() || "Team Member",
      department: form.department,
      shift: form.shift,
      phone: form.phone.trim() || "+91 98450 00000",
      status: form.status,
    });
    setForm({
      name: "",
      role: "Server",
      department: "Front of House",
      shift: "11:00 AM – 8:00 PM",
      phone: "",
      status: "On Shift",
    });
    setAddOpen(false);
  };

  return (
    <div className="page">
      <PageHeading
        eyebrow="Team"
        title="Staff Management"
        description="Manage your team, roles, schedules, and performance."
        action={
          <button type="button" className="button primary" onClick={() => setAddOpen(true)}>
            <Icon name="plus" />
            Add team member
          </button>
        }
      />

      <div className="mini-stats three">
        <div>
          <span>Team members</span>
          <strong>{staff.length}</strong>
          <small>Active on roster</small>
        </div>
        <div>
          <span>On shift</span>
          <strong>{onShiftCount}</strong>
          <small>Next shift change at 4 PM</small>
        </div>
        <div>
          <span>Attendance</span>
          <strong>{staff.length > 0 ? "100%" : "0%"}</strong>
          <small>This month</small>
        </div>
      </div>

      <article className="panel data-panel">
        <div className="toolbar wrap-toolbar">
          <div className="segmented large">
            {DEPTS.map((d) => (
              <button
                key={d}
                type="button"
                className={dept === d ? "selected" : ""}
                onClick={() => setDept(d)}
              >
                {d}
              </button>
            ))}
          </div>
          <label className="table-search">
            <Icon name="search" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search staff name or role..."
            />
          </label>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Team Member</th>
                <th>Department</th>
                <th>Shift</th>
                <th>Attendance</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="empty-cell">
                    No staff members added yet. Click “Add team member” to start your roster.
                  </td>
                </tr>
              ) : (
                filtered.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <div className="customer-cell">
                        <div className={`avatar tiny ${s.color}`}>{s.initials}</div>
                        <div>
                          <strong>{s.name}</strong>
                          <span>
                            {s.role} · {s.phone}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="muted">{s.department}</td>
                    <td className="muted">{s.shift}</td>
                    <td>
                      <strong>{s.attendance}</strong>
                    </td>
                    <td>
                      <span
                        className={`status ${
                          s.status === "On Shift"
                            ? "confirmed"
                            : s.status === "Off Duty"
                              ? "pending"
                              : "cancelled"
                        }`}
                      >
                        {s.status}
                      </span>
                    </td>
                    <td>
                      <ActionMenu
                        items={[
                          {
                            label: "Clock in (On Shift)",
                            onClick: () => updateStaffStatus(s.id, "On Shift"),
                          },
                          {
                            label: "Clock out (Off Duty)",
                            onClick: () => updateStaffStatus(s.id, "Off Duty"),
                          },
                          {
                            label: "Mark On Leave",
                            onClick: () => updateStaffStatus(s.id, "On Leave"),
                          },
                          {
                            label: "Delete team member",
                            danger: true,
                            onClick: () => deleteStaff(s.id),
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
        title="Add team member"
        subtitle="Assign role, department, and shift timing."
        footer={
          <>
            <button type="button" className="button secondary" onClick={() => setAddOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="add-staff-form" className="button primary">
              Save member
            </button>
          </>
        }
      >
        <form id="add-staff-form" className="modal-form" onSubmit={handleAdd}>
          <label>
            Full name *
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Nikhil Rao"
            />
          </label>
          <div className="form-row">
            <label>
              Role
              <input
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                placeholder="e.g. Line Chef, Host"
              />
            </label>
            <label>
              Department
              <select
                value={form.department}
                onChange={(e) =>
                  setForm({ ...form, department: e.target.value as StaffMember["department"] })
                }
              >
                <option value="Front of House">Front of House</option>
                <option value="Kitchen">Kitchen</option>
                <option value="Management">Management</option>
                <option value="Delivery">Delivery</option>
              </select>
            </label>
          </div>
          <div className="form-row">
            <label>
              Shift timing
              <input
                value={form.shift}
                onChange={(e) => setForm({ ...form, shift: e.target.value })}
              />
            </label>
            <label>
              Phone number
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 98450 11223"
              />
            </label>
          </div>
        </form>
      </Modal>
    </div>
  );
}
