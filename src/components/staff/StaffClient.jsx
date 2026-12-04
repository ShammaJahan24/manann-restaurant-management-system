 "use client";

import { useEffect, useMemo, useState } from "react";
import {
  Users, ShieldCheck, Activity, Plus, Search, Edit3, Trash2,
  X, UserCog, Lock, CheckCircle2, Clock
} from "lucide-react";
import { getActivityLog, logActivity } from "@/src/services/activityService";

const STAFF_KEY = "mannan-staff-v1";
const PERMISSION_KEY = "mannan-role-permissions-v1";

const roles = ["Admin", "Manager", "Cashier", "Waiter", "Kitchen Staff"];

const permissionList = [
  { key: "manageStaff", label: "Manage staff accounts", group: "Staff" },
  { key: "managePermissions", label: "Manage role permissions", group: "Staff" },
  { key: "viewReports", label: "View financial reports", group: "Reports" },
  { key: "viewSales", label: "View sales summary", group: "Reports" },
  { key: "applyDiscount", label: "Apply discounts", group: "Orders" },
  { key: "refundOrders", label: "Process refunds", group: "Orders" },
  { key: "cancelOrders", label: "Cancel orders", group: "Orders" },
  { key: "deleteItems", label: "Delete menu items", group: "Menu" },
  { key: "changePrices", label: "Change item prices", group: "Menu" },
  { key: "manageInventory", label: "Manage inventory", group: "Inventory" },
  { key: "adjustStock", label: "Adjust stock quantity", group: "Inventory" },
  { key: "manageTables", label: "Manage tables", group: "Tables" },
  { key: "manageKitchen", label: "Manage kitchen tickets", group: "Kitchen" },
];

const defaultPermissions = {
  Admin: Object.fromEntries(permissionList.map((p) => [p.key, true])),
  Manager: {
    manageStaff: false, managePermissions: false, viewReports: true, viewSales: true,
    applyDiscount: true, refundOrders: true, cancelOrders: true, deleteItems: true,
    changePrices: true, manageInventory: true, adjustStock: true, manageTables: true,
    manageKitchen: true,
  },
  Cashier: {
    manageStaff: false, managePermissions: false, viewReports: false, viewSales: true,
    applyDiscount: true, refundOrders: false, cancelOrders: false, deleteItems: false,
    changePrices: false, manageInventory: false, adjustStock: false, manageTables: false,
    manageKitchen: false,
  },
  Waiter: {
    manageStaff: false, managePermissions: false, viewReports: false, viewSales: false,
    applyDiscount: false, refundOrders: false, cancelOrders: false, deleteItems: false,
    changePrices: false, manageInventory: false, adjustStock: false, manageTables: true,
    manageKitchen: false,
  },
  "Kitchen Staff": {
    manageStaff: false, managePermissions: false, viewReports: false, viewSales: false,
    applyDiscount: false, refundOrders: false, cancelOrders: false, deleteItems: false,
    changePrices: false, manageInventory: false, adjustStock: false, manageTables: false,
    manageKitchen: true,
  },
};

const seedStaff = [
  { id: "EMP-001", name: "Restaurant Admin", email: "admin@mannan.com", phone: "01711000000", role: "Admin", status: "Active" },
  { id: "EMP-002", name: "Rahim Ahmed", email: "rahim@mannan.com", phone: "01822000000", role: "Manager", status: "Active" },
  { id: "EMP-003", name: "Karim Hasan", email: "karim@mannan.com", phone: "01933000000", role: "Cashier", status: "Active" },
  { id: "EMP-004", name: "Nusrat Jahan", email: "nusrat@mannan.com", phone: "01644000000", role: "Waiter", status: "Active" },
  { id: "EMP-005", name: "Sakib Khan", email: "sakib@mannan.com", phone: "01555000000", role: "Kitchen Staff", status: "Active" },
];

const inputClass =
  "mt-1.5 w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm outline-none transition duration-200 focus:border-[#234B3E] focus:ring-4 focus:ring-[#234B3E]/10";
const labelClass = "text-xs font-semibold uppercase tracking-wide text-slate-500";

const tabItems = [
  { label: "Staff", icon: Users },
  { label: "Permissions", icon: ShieldCheck },
  { label: "Activity Log", icon: Activity },
];

function Modal({ title, onClose, children }) {
  return (
    <div className="modal-backdrop fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm">
      <div className="modal-panel max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-stone-100 px-6 py-4">
          <h2 className="font-bold text-[#234B3E]">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-2 text-slate-400 transition duration-200 hover:rotate-90 hover:bg-stone-100 hover:text-slate-700"
          >
            <X size={18} />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

export default function StaffClient() {
  const [staff, setStaff] = useState(seedStaff);
  const [permissions, setPermissions] = useState(defaultPermissions);
  const [activities, setActivities] = useState([]);
  const [activeTab, setActiveTab] = useState("Staff");
  const [search, setSearch] = useState("");
  const [selectedRole, setSelectedRole] = useState("Admin");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState("");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const savedStaff = localStorage.getItem(STAFF_KEY);
        const savedPermissions = localStorage.getItem(PERMISSION_KEY);

        if (savedStaff) setStaff(JSON.parse(savedStaff));
        if (savedPermissions) {
          const parsed = JSON.parse(savedPermissions);
          setPermissions({
            ...defaultPermissions,
            ...parsed,
          });
        }
        setActivities(getActivityLog());
      } catch (error) {
        console.error("Could not load staff data:", error);
      }
      setHydrated(true);
    }, 0);

    const refresh = () => setActivities(getActivityLog());
    window.addEventListener("activity-log-updated", refresh);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("activity-log-updated", refresh);
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STAFF_KEY, JSON.stringify(staff));
  }, [staff, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(PERMISSION_KEY, JSON.stringify(permissions));
  }, [permissions, hydrated]);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(""), 2800);
    return () => window.clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    if (!modal) return undefined;
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setModal(false);
        setEditing(null);
      }
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [modal]);

  const filteredStaff = useMemo(
    () =>
      staff.filter((person) =>
        `${person.name} ${person.email} ${person.role} ${person.id}`
          .toLowerCase()
          .includes(search.toLowerCase())
      ),
    [staff, search]
  );

  const filteredActivities = useMemo(
    () =>
      activities.filter((activity) =>
        `${activity.action} ${activity.description} ${activity.category} ${activity.performedBy}`
          .toLowerCase()
          .includes(search.toLowerCase())
      ),
    [activities, search]
  );

  function notify(message) {
    setNotice(message);
  }

  function openCreateModal() {
    setEditing(null);
    setModal(true);
  }

  function closeModal() {
    setModal(false);
    setEditing(null);
  }

  function saveStaff(event) {
    event.preventDefault();

    const data = new FormData(event.currentTarget);
    const person = {
      id: editing?.id || `EMP-${Date.now().toString().slice(-6)}`,
      name: String(data.get("name")).trim(),
      email: String(data.get("email")).trim(),
      phone: String(data.get("phone") || "").trim(),
      role: String(data.get("role")),
      status: String(data.get("status")),
    };

    setStaff((current) =>
      editing
        ? current.map((entry) => (entry.id === editing.id ? person : entry))
        : [person, ...current]
    );

    logActivity({
      action: editing ? "Staff updated" : "Staff created",
      description: `${person.name} — ${person.role}`,
      category: "Staff",
    });

    closeModal();
    notify(editing ? "Staff account updated." : "Staff account created.");
  }

  function removeStaff(person) {
    if (
      person.role === "Admin" &&
      staff.filter((member) => member.role === "Admin").length === 1
    ) {
      notify("At least one Admin account must remain.");
      return;
    }

    if (!window.confirm(`Delete ${person.name}'s staff account?`)) return;

    setStaff((current) =>
      current.filter((entry) => entry.id !== person.id)
    );

    logActivity({
      action: "Staff deleted",
      description: `${person.name} (${person.role})`,
      category: "Staff",
    });

    notify("Staff account deleted.");
  }

  function togglePermission(key, checked) {
    if (selectedRole === "Admin") {
      notify("Admin permissions cannot be disabled here.");
      return;
    }

    setPermissions((current) => ({
      ...current,
      [selectedRole]: {
        ...current[selectedRole],
        [key]: checked,
      },
    }));

    const permission = permissionList.find((item) => item.key === key);

    logActivity({
      action: "Permission changed",
      description: `${selectedRole}: ${permission?.label} ${
        checked ? "enabled" : "disabled"
      }`,
      category: "Permissions",
    });
  }

  const groupedPermissions = [
    ...new Set(permissionList.map((permission) => permission.group)),
  ];

  return (
    <main className="staff-page min-h-screen bg-[#F7F6F2] px-4 py-6 sm:px-6 lg:px-8">
      <style jsx global>{`
        @keyframes staffFadeUp {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes staffFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes modalPop {
          from { opacity: 0; transform: translateY(12px) scale(.97); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes noticeSlide {
          from { opacity: 0; transform: translateX(18px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes tabReveal {
          from { opacity: 0; transform: translateY(7px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .staff-page { animation: staffFadeIn .45s ease both; }
        .staff-enter { animation: staffFadeUp .55s cubic-bezier(.2,.7,.2,1) both; }
        .staff-card { transition: transform .25s ease, box-shadow .25s ease, border-color .25s ease; }
        .staff-card:hover { transform: translateY(-3px); box-shadow: 0 12px 28px rgba(35,75,62,.09); border-color: #d8e2dc; }
        .staff-tab-content { animation: tabReveal .3s ease both; }
        .modal-backdrop { animation: staffFadeIn .18s ease both; }
        .modal-panel { animation: modalPop .24s cubic-bezier(.2,.8,.2,1) both; }
        .staff-notice { animation: noticeSlide .28s ease both; }
        .permission-switch { appearance: none; width: 42px; height: 24px; border-radius: 999px; background: #d6d3d1; position: relative; cursor: pointer; flex: none; transition: background .22s ease; }
        .permission-switch::after { content: ""; position: absolute; width: 18px; height: 18px; left: 3px; top: 3px; border-radius: 50%; background: white; box-shadow: 0 1px 3px rgba(0,0,0,.18); transition: transform .22s cubic-bezier(.2,.8,.2,1); }
        .permission-switch:checked { background: #234B3E; }
        .permission-switch:checked::after { transform: translateX(18px); }
        .permission-switch:disabled { cursor: not-allowed; opacity: .55; }
        @media (prefers-reduced-motion: reduce) {
          .staff-page, .staff-enter, .staff-tab-content, .modal-backdrop, .modal-panel, .staff-notice { animation: none !important; }
          .staff-card, .permission-switch, .permission-switch::after { transition: none !important; }
        }
      `}</style>

      <div className="mx-auto max-w-[1500px] space-y-6">
        <div className="staff-enter flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B18A4A]">
              Restaurant operations
            </p>
            <h1 className="mt-1 text-3xl font-bold text-[#234B3E]">
              Staff &amp; Permissions
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage team accounts, role access and important activities.
            </p>
          </div>

          {activeTab === "Staff" && (
            <button
              onClick={openCreateModal}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#234B3E] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-[#19392f] hover:shadow-lg active:translate-y-0"
            >
              <Plus size={17} /> Add Staff
            </button>
          )}
        </div>

        {notice && (
          <div
            role="status"
            className="staff-notice flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
          >
            <CheckCircle2 size={17} />
            {notice}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-3">
          <Summary
            icon={<Users size={19} />}
            label="Total staff"
            value={staff.length}
          />
          <Summary
            icon={<UserCog size={19} />}
            label="Active staff"
            value={staff.filter((person) => person.status === "Active").length}
          />
          <Summary
            icon={<Activity size={19} />}
            label="Logged activities"
            value={activities.length}
          />
        </div>

        <section className="staff-enter overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm [animation-delay:100ms]">
          <div className="flex flex-wrap gap-5 border-b border-stone-100 px-5 pt-4 sm:px-6">
            {tabItems.map(({ label, icon: Icon }) => (
              <button
                key={label}
                onClick={() => {
                  setActiveTab(label);
                  setSearch("");
                }}
                className={`relative inline-flex items-center gap-2 border-b-2 pb-3 text-sm font-semibold transition-colors duration-200 ${
                  activeTab === label
                    ? "border-[#234B3E] text-[#234B3E]"
                    : "border-transparent text-slate-400 hover:text-slate-700"
                }`}
              >
                <Icon size={16} />
                {label}
                {activeTab === label && (
                  <span className="absolute inset-x-0 -bottom-[1px] h-0.5 rounded-full bg-[#234B3E]" />
                )}
              </button>
            ))}
          </div>

          {activeTab !== "Permissions" && (
            <div className="border-b border-stone-100 p-4 sm:px-6">
              <div className="relative max-w-sm">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder={
                    activeTab === "Staff"
                      ? "Search staff..."
                      : "Search activity..."
                  }
                  className="w-full rounded-xl border border-stone-200 py-2.5 pl-9 pr-3 text-sm outline-none transition duration-200 focus:border-[#234B3E] focus:ring-4 focus:ring-[#234B3E]/10"
                />
              </div>
            </div>
          )}

          {activeTab === "Staff" && (
            <div key="staff-tab" className="staff-tab-content overflow-x-auto">
              <table className="w-full min-w-[800px] text-left">
                <thead className="bg-[#FAFAF8] text-[11px] uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-6 py-3">Employee</th>
                    <th className="px-4 py-3">Contact</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-6 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {filteredStaff.map((person) => (
                    <tr
                      key={person.id}
                      className="transition-colors duration-200 hover:bg-[#FAFAF8]"
                    >
                      <td className="px-6 py-4">
                        <p className="font-semibold text-slate-800">
                          {person.name}
                        </p>
                        <p className="text-xs text-slate-400">
                          {person.id} · {person.email}
                        </p>
                      </td>
                      <td className="px-4 py-4 text-sm text-slate-600">
                        {person.phone || "—"}
                      </td>
                      <td className="px-4 py-4">
                        <span className="rounded-full bg-[#234B3E]/10 px-2.5 py-1 text-xs font-semibold text-[#234B3E]">
                          {person.role}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                            person.status === "Active"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {person.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-end gap-1">
                          <button
                            type="button"
                            title="Edit staff"
                            aria-label={`Edit ${person.name}`}
                            onClick={() => {
                              setEditing(person);
                              setModal(true);
                            }}
                            className="rounded-lg p-2 text-slate-500 transition duration-200 hover:-translate-y-0.5 hover:bg-[#234B3E]/10 hover:text-[#234B3E]"
                          >
                            <Edit3 size={16} />
                          </button>
                          <button
                            type="button"
                            title="Delete staff"
                            aria-label={`Delete ${person.name}`}
                            onClick={() => removeStaff(person)}
                            className="rounded-lg p-2 text-rose-500 transition duration-200 hover:-translate-y-0.5 hover:bg-rose-50 hover:text-rose-700"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredStaff.length === 0 && (
                    <Empty colSpan={5} text="No staff members found." />
                  )}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === "Permissions" && (
            <div key="permissions-tab" className="staff-tab-content p-5 sm:p-6">
              <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="font-bold text-slate-800">
                    Role permission matrix
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Select a role to configure its allowed actions.
                  </p>
                </div>
                <select
                  value={selectedRole}
                  onChange={(event) => setSelectedRole(event.target.value)}
                  className="rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm font-semibold text-[#234B3E] outline-none transition focus:border-[#234B3E] focus:ring-4 focus:ring-[#234B3E]/10"
                >
                  {roles.map((role) => (
                    <option key={role}>{role}</option>
                  ))}
                </select>
              </div>

              {selectedRole === "Admin" && (
                <div className="mb-4 flex items-center gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
                  <Lock size={16} />
                  Admin has full access. These permissions are protected.
                </div>
              )}

              <div className="grid gap-4 md:grid-cols-2">
                {groupedPermissions.map((group, groupIndex) => (
                  <div
                    key={group}
                    style={{ animationDelay: `${groupIndex * 55}ms` }}
                    className="staff-card rounded-xl border border-stone-200 p-4"
                  >
                    <h4 className="mb-3 text-sm font-bold text-[#234B3E]">
                      {group}
                    </h4>
                    <div className="space-y-3">
                      {permissionList
                        .filter((permission) => permission.group === group)
                        .map((permission) => (
                          <label
                            key={permission.key}
                            className="flex cursor-pointer items-center justify-between gap-3 text-sm text-slate-600"
                          >
                            <span>{permission.label}</span>
                            <input
                              type="checkbox"
                              checked={Boolean(
                                permissions[selectedRole]?.[permission.key]
                              )}
                              disabled={selectedRole === "Admin"}
                              onChange={(event) =>
                                togglePermission(
                                  permission.key,
                                  event.target.checked
                                )
                              }
                              className="permission-switch"
                              aria-label={`${permission.label} for ${selectedRole}`}
                            />
                          </label>
                        ))}
                    </div>
                  </div>
                ))}
              </div>

              <p className="mt-4 text-xs text-slate-400">
                These settings are saved in this browser for the frontend
                prototype. Enforce the same permissions on your backend before
                production.
              </p>
            </div>
          )}

          {activeTab === "Activity Log" && (
            <div key="activity-tab" className="staff-tab-content overflow-x-auto">
              <table className="w-full min-w-[750px] text-left">
                <thead className="bg-[#FAFAF8] text-[11px] uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-6 py-3">Activity</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Performed by</th>
                    <th className="px-6 py-3">Date &amp; time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {filteredActivities.map((activity) => (
                    <tr
                      key={activity.id}
                      className="transition-colors duration-200 hover:bg-[#FAFAF8]"
                    >
                      <td className="px-6 py-4">
                        <p className="font-semibold text-slate-800">
                          {activity.action}
                        </p>
                        <p className="text-xs text-slate-500">
                          {activity.description}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <span className="rounded-full bg-stone-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                          {activity.category}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-sm text-slate-600">
                        {activity.performedBy || "System"}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-500">
                        {activity.createdAt
                          ? new Date(activity.createdAt).toLocaleString()
                          : "—"}
                      </td>
                    </tr>
                  ))}
                  {filteredActivities.length === 0 && (
                    <Empty
                      colSpan={4}
                      text="No activities recorded yet. Important actions will appear here."
                    />
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {modal && (
        <Modal
          title={editing ? "Edit Staff Account" : "Create Staff Account"}
          onClose={closeModal}
        >
          <form onSubmit={saveStaff} className="space-y-4">
            <div>
              <label className={labelClass} htmlFor="staff-name">
                Full name *
              </label>
              <input
                id="staff-name"
                name="name"
                required
                defaultValue={editing?.name || ""}
                className={inputClass}
                placeholder="Enter staff name"
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="staff-email">
                Email address *
              </label>
              <input
                id="staff-email"
                name="email"
                type="email"
                required
                defaultValue={editing?.email || ""}
                className={inputClass}
                placeholder="name@example.com"
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="staff-phone">
                Phone number
              </label>
              <input
                id="staff-phone"
                name="phone"
                defaultValue={editing?.phone || ""}
                className={inputClass}
                placeholder="01XXXXXXXXX"
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="staff-role">
                Role *
              </label>
              <select
                id="staff-role"
                name="role"
                defaultValue={editing?.role || "Cashier"}
                className={inputClass}
              >
                {roles.map((role) => (
                  <option key={role}>{role}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass} htmlFor="staff-status">
                Account status
              </label>
              <select
                id="staff-status"
                name="status"
                defaultValue={editing?.status || "Active"}
                className={inputClass}
              >
                <option>Active</option>
                <option>Inactive</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-3">
              <button
                type="button"
                onClick={closeModal}
                className="rounded-xl border border-stone-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-stone-50"
              >
                Cancel
              </button>
              <button className="rounded-xl bg-[#234B3E] px-5 py-2.5 text-sm font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-[#19392f] hover:shadow-lg active:translate-y-0">
                {editing ? "Save Changes" : "Create Account"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </main>
  );
}

function Summary({ icon, label, value }) {
  return (
    <div className="staff-card rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
          {label}
        </p>
        <span className="rounded-xl bg-[#234B3E]/10 p-2.5 text-[#234B3E] transition duration-200">
          {icon}
        </span>
      </div>
      <p className="mt-3 text-2xl font-bold text-slate-800">{value}</p>
    </div>
  );
}

function Empty({ colSpan, text }) {
  return (
    <tr>
      <td
        colSpan={colSpan}
        className="px-6 py-12 text-center text-sm text-slate-400"
      >
        {text}
      </td>
    </tr>
  );
}
