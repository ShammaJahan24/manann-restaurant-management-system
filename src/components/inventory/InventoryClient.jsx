"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowDownToLine,
  Boxes,
  Edit3,
  Plus,
  Search,
  ShoppingCart,
  Trash2,
  Truck,
  X,
  Package,
  RefreshCw,
  Filter,
} from "lucide-react";

const STORAGE_KEY = "mannan-inventory-v1";

const initialItems = [
  { id: "STK-001", name: "Basmati Rice", category: "Grains", unit: "kg", quantity: 24, minimum: 10, unitCost: 145, supplier: "Fresh Foods Ltd", updatedAt: "2026-12-01" },
  { id: "STK-002", name: "Chicken", category: "Meat", unit: "kg", quantity: 8, minimum: 12, unitCost: 280, supplier: "City Poultry", updatedAt: "2026-12-01" },
  { id: "STK-003", name: "Cooking Oil", category: "Grocery", unit: "liter", quantity: 18, minimum: 8, unitCost: 185, supplier: "Fresh Foods Ltd", updatedAt: "2026-11-30" },
  { id: "STK-004", name: "Onion", category: "Vegetables", unit: "kg", quantity: 5, minimum: 8, unitCost: 65, supplier: "Green Basket", updatedAt: "2026-12-02" },
  { id: "STK-005", name: "Potato", category: "Vegetables", unit: "kg", quantity: 32, minimum: 10, unitCost: 35, supplier: "Green Basket", updatedAt: "2026-12-01" },
  { id: "STK-006", name: "Cheese", category: "Dairy", unit: "kg", quantity: 0, minimum: 3, unitCost: 620, supplier: "Dairy Corner", updatedAt: "2026-11-29" },
  { id: "STK-007", name: "Milk", category: "Dairy", unit: "liter", quantity: 14, minimum: 6, unitCost: 95, supplier: "Dairy Corner", updatedAt: "2026-12-02" },
  { id: "STK-008", name: "Tomato", category: "Vegetables", unit: "kg", quantity: 7, minimum: 5, unitCost: 80, supplier: "Green Basket", updatedAt: "2026-12-02" },
];

const initialSuppliers = [
  { id: "SUP-001", name: "Fresh Foods Ltd", contact: "01711-000111", email: "sales@freshfoods.com", address: "Karwan Bazar, Dhaka" },
  { id: "SUP-002", name: "City Poultry", contact: "01822-000222", email: "orders@citypoultry.com", address: "Mirpur, Dhaka" },
  { id: "SUP-003", name: "Green Basket", contact: "01933-000333", email: "greenbasket@example.com", address: "Mohammadpur, Dhaka" },
  { id: "SUP-004", name: "Dairy Corner", contact: "01644-000444", email: "dairy@example.com", address: "Dhanmondi, Dhaka" },
];

const initialMovements = [
  { id: "MOV-001", itemId: "STK-001", itemName: "Basmati Rice", type: "Purchase", quantity: 20, unit: "kg", date: "2026-12-01", note: "Weekly stock purchase", supplier: "Fresh Foods Ltd" },
  { id: "MOV-002", itemId: "STK-002", itemName: "Chicken", type: "Usage", quantity: 4, unit: "kg", date: "2026-12-01", note: "Kitchen usage", supplier: "—" },
  { id: "MOV-003", itemId: "STK-004", itemName: "Onion", type: "Wastage", quantity: 2, unit: "kg", date: "2026-12-02", note: "Damaged stock", supplier: "—" },
];

const tabs = ["Stock Items", "Stock Movements", "Suppliers"];

const currency = (value) =>
  `Rs. ${new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(Number(value || 0))}`;

function statusFor(item) {
  if (Number(item.quantity) <= 0) return "Out of Stock";
  if (Number(item.quantity) <= Number(item.minimum)) return "Low Stock";
  return "In Stock";
}

function StatusBadge({ status }) {
  const styles = {
    "In Stock": "bg-emerald-50 text-emerald-700 ring-emerald-200",
    "Low Stock": "bg-amber-50 text-amber-700 ring-amber-200",
    "Out of Stock": "bg-rose-50 text-rose-700 ring-rose-200",
  };

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
        styles[status] || "bg-slate-50 text-slate-600 ring-slate-200"
      }`}
    >
      {status}
    </span>
  );
}

function Modal({ title, onClose, children, wide = false }) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm">
      <div
        className={`max-h-[92vh] w-full ${
          wide ? "max-w-2xl" : "max-w-lg"
        } overflow-y-auto rounded-2xl bg-white shadow-2xl`}
      >
        <div className="sticky top-0 flex items-center justify-between border-b border-stone-100 bg-white px-6 py-4">
          <h2 className="text-lg font-bold text-[#234B3E]">{title}</h2>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-stone-100 hover:text-slate-700"
          >
            <X size={19} />
          </button>
        </div>

        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

const inputClass =
  "mt-1.5 w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 outline-none transition focus:border-[#234B3E] focus:ring-2 focus:ring-[#234B3E]/10";

const labelClass =
  "text-xs font-semibold uppercase tracking-wide text-slate-500";

export default function InventoryClient() {
  const [items, setItems] = useState(initialItems);
  const [suppliers, setSuppliers] = useState(initialSuppliers);
  const [movements, setMovements] = useState(initialMovements);

  const [activeTab, setActiveTab] = useState("Stock Items");
  const [search, setSearch] = useState("");
  const [stockFilter, setStockFilter] = useState("All");

  const [modal, setModal] = useState("");
  const [editingItem, setEditingItem] = useState(null);
  const [editingSupplier, setEditingSupplier] = useState(null);
  const [movementType, setMovementType] = useState("Purchase");

  const [notice, setNotice] = useState("");
  const [hydrated, setHydrated] = useState(false);

  // Load saved inventory data
  useEffect(() => {
    const timeout = setTimeout(() => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (saved) {
          const parsed = JSON.parse(saved);

          if (parsed.items) setItems(parsed.items);
          if (parsed.suppliers) setSuppliers(parsed.suppliers);
          if (parsed.movements) setMovements(parsed.movements);
        }
      } catch (error) {
        console.error("Could not load inventory data:", error);
      }

      setHydrated(true);
    }, 0);

    return () => clearTimeout(timeout);
  }, []);

  // Save inventory data
  useEffect(() => {
    if (!hydrated) return;

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ items, suppliers, movements })
    );
  }, [items, suppliers, movements, hydrated]);

  const lowStock = items.filter(
    (item) => Number(item.quantity) <= Number(item.minimum)
  );

  const outOfStock = items.filter(
    (item) => Number(item.quantity) <= 0
  );

  const stockValue = items.reduce(
    (sum, item) =>
      sum + Number(item.quantity) * Number(item.unitCost),
    0
  );

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesSearch = `${item.name} ${item.category} ${item.id}`
        .toLowerCase()
        .includes(search.toLowerCase());

      const status = statusFor(item);

      const matchesFilter =
        stockFilter === "All" || status === stockFilter;

      return matchesSearch && matchesFilter;
    });
  }, [items, search, stockFilter]);

  const filteredMovements = useMemo(
    () =>
      movements.filter((movement) =>
        `${movement.itemName} ${movement.type} ${movement.id} ${movement.supplier}`
          .toLowerCase()
          .includes(search.toLowerCase())
      ),
    [movements, search]
  );

  function showNotice(message) {
    setNotice(message);
    setTimeout(() => setNotice(""), 3000);
  }

  // Add or update stock item
  function saveItem(event) {
    event.preventDefault();

    const form = new FormData(event.currentTarget);

    const record = {
      id: editingItem?.id || `STK-${String(Date.now()).slice(-6)}`,
      name: String(form.get("name")).trim(),
      category: String(form.get("category")).trim(),
      unit: String(form.get("unit")),
      quantity: Number(form.get("quantity")),
      minimum: Number(form.get("minimum")),
      unitCost: Number(form.get("unitCost")),
      supplier: String(form.get("supplier") || "—"),
      updatedAt: new Date().toISOString().slice(0, 10),
    };

    if (editingItem) {
      setItems((current) =>
        current.map((item) =>
          item.id === editingItem.id ? record : item
        )
      );
    } else {
      setItems((current) => [record, ...current]);
    }

    setModal("");
    setEditingItem(null);

    showNotice(
      editingItem ? "Stock item updated." : "New stock item added."
    );
  }

  // Delete stock item
  function deleteItem(item) {
    if (
      !window.confirm(
        `Delete ${item.name}? Its movement history will remain.`
      )
    ) {
      return;
    }

    setItems((current) =>
      current.filter((entry) => entry.id !== item.id)
    );

    showNotice("Stock item deleted.");
  }

  // Record stock movement
  function recordMovement(event) {
    event.preventDefault();

    const form = new FormData(event.currentTarget);

    const item = items.find(
      (entry) => entry.id === form.get("itemId")
    );

    if (!item) return;

    const type = String(form.get("type"));
    const quantity = Number(form.get("quantity"));

    if (!quantity || quantity <= 0) {
      showNotice("Enter a quantity greater than zero.");
      return;
    }

    let nextQuantity = Number(item.quantity);

    if (type === "Purchase" || type === "Received") {
      nextQuantity += quantity;
    }

    if (type === "Usage" || type === "Wastage") {
      nextQuantity -= quantity;
    }

    if (type === "Adjustment") {
      nextQuantity = quantity;
    }

    if (nextQuantity < 0) {
      showNotice("Not enough stock. Please check the quantity.");
      return;
    }

    const supplier = String(form.get("supplier") || "—");

    const movement = {
      id: `MOV-${String(Date.now()).slice(-7)}`,
      itemId: item.id,
      itemName: item.name,
      type,
      quantity,
      unit: item.unit,
      date: String(
        form.get("date") || new Date().toISOString().slice(0, 10)
      ),
      note: String(form.get("note") || "").trim() || "—",
      supplier:
        type === "Purchase" || type === "Received"
          ? supplier
          : "—",
    };

    setItems((current) =>
      current.map((entry) =>
        entry.id === item.id
          ? {
              ...entry,
              quantity: nextQuantity,
              supplier:
                movement.supplier !== "—"
                  ? supplier
                  : entry.supplier,
              updatedAt: movement.date,
            }
          : entry
      )
    );

    setMovements((current) => [movement, ...current]);

    setModal("");
    showNotice(`${type} recorded successfully.`);
  }

  // Add or update supplier
  function saveSupplier(event) {
    event.preventDefault();

    const form = new FormData(event.currentTarget);

    const record = {
      id: editingSupplier?.id || `SUP-${String(Date.now()).slice(-6)}`,
      name: String(form.get("name")).trim(),
      contact: String(form.get("contact") || "").trim(),
      email: String(form.get("email") || "").trim(),
      address: String(form.get("address") || "").trim(),
    };

    if (editingSupplier) {
      setSuppliers((current) =>
        current.map((entry) =>
          entry.id === editingSupplier.id ? record : entry
        )
      );
    } else {
      setSuppliers((current) => [record, ...current]);
    }

    setModal("");
    setEditingSupplier(null);

    showNotice(
      editingSupplier ? "Supplier updated." : "Supplier added."
    );
  }

  // Delete supplier
  function deleteSupplier(supplier) {
    if (!window.confirm(`Delete supplier ${supplier.name}?`)) {
      return;
    }

    setSuppliers((current) =>
      current.filter((entry) => entry.id !== supplier.id)
    );

    showNotice("Supplier deleted.");
  }

  return (
    <main className="min-h-screen bg-[#F7F6F2] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1500px] space-y-6">

        {/* Page Header */}
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B18A4A]">
              Restaurant operations
            </p>

            <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#234B3E]">
              Inventory & Stock
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Manage ingredients, stock movements and suppliers.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => {
                setMovementType("Purchase");
                setModal("movement");
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-[#234B3E]/20 bg-white px-4 py-2.5 text-sm font-semibold text-[#234B3E] shadow-sm hover:bg-[#234B3E]/5"
            >
              <ArrowDownToLine size={17} />
              Record Stock
            </button>

            <button
              onClick={() => {
                setEditingItem(null);
                setModal("item");
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-[#234B3E] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#19392f]"
            >
              <Plus size={17} />
              Add Stock Item
            </button>
          </div>
        </div>

        {/* Notification */}
        {notice && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
            {notice}
          </div>
        )}

        {/* Low Stock Alert */}
        {lowStock.length > 0 && (
          <div className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-amber-100 p-2 text-amber-700">
                <AlertTriangle size={20} />
              </div>

              <div>
                <p className="font-bold text-amber-900">
                  Stock needs attention
                </p>

                <p className="mt-0.5 text-sm text-amber-800">
                  {lowStock.length} item
                  {lowStock.length > 1 ? "s are" : " is"} at or below
                  the minimum stock level.
                </p>
              </div>
            </div>

            <button
              onClick={() => {
                setActiveTab("Stock Items");
                setStockFilter("Low Stock");
              }}
              className="rounded-lg border border-amber-300 bg-white px-3 py-2 text-sm font-semibold text-amber-800 hover:bg-amber-100"
            >
              View low stock
            </button>
          </div>
        )}

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            icon={<Boxes size={19} />}
            label="Total stock items"
            value={items.length}
            detail="Ingredients & supplies"
          />

          <StatCard
            icon={<AlertTriangle size={19} />}
            label="Low stock"
            value={lowStock.length}
            detail="At or below minimum"
            tone="amber"
          />

          <StatCard
            icon={<Package size={19} />}
            label="Out of stock"
            value={outOfStock.length}
            detail="Items need restocking"
            tone="rose"
          />

          <StatCard
            icon={<ShoppingCart size={19} />}
            label="Stock value"
            value={currency(stockValue)}
            detail="Based on current quantity"
          />
        </div>

        {/* Main Inventory Section */}
        <section className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-stone-100 px-5 pt-4 sm:px-6">

            {/* Tabs */}
            <div className="flex flex-wrap gap-5">
              {tabs.map((tab) => (
                <button
                  key={tab}
                  onClick={() => {
                    setActiveTab(tab);
                    setSearch("");
                  }}
                  className={`border-b-2 pb-3 text-sm font-semibold transition ${
                    activeTab === tab
                      ? "border-[#234B3E] text-[#234B3E]"
                      : "border-transparent text-slate-400 hover:text-slate-700"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Search and Filters */}
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative w-full sm:max-w-sm">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder={`Search ${activeTab.toLowerCase()}...`}
                  className="w-full rounded-xl border border-stone-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#234B3E]"
                />
              </div>

              {activeTab === "Stock Items" && (
                <div className="flex items-center gap-2">
                  <Filter size={16} className="text-slate-400" />

                  <select
                    value={stockFilter}
                    onChange={(event) =>
                      setStockFilter(event.target.value)
                    }
                    className="rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm text-slate-600 outline-none focus:border-[#234B3E]"
                  >
                    <option>All</option>
                    <option>In Stock</option>
                    <option>Low Stock</option>
                    <option>Out of Stock</option>
                  </select>
                </div>
              )}

              {activeTab === "Suppliers" && (
                <button
                  onClick={() => {
                    setEditingSupplier(null);
                    setModal("supplier");
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#234B3E] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#19392f]"
                >
                  <Plus size={16} />
                  Add Supplier
                </button>
              )}
            </div>
          </div>

          {/* Stock Items Table */}
          {activeTab === "Stock Items" && (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left">
                <thead className="bg-[#FAFAF8] text-[11px] uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-6 py-3 font-bold">Stock item</th>
                    <th className="px-4 py-3 font-bold">Category</th>
                    <th className="px-4 py-3 font-bold">Current quantity</th>
                    <th className="px-4 py-3 font-bold">Minimum level</th>
                    <th className="px-4 py-3 font-bold">Unit cost</th>
                    <th className="px-4 py-3 font-bold">Status</th>
                    <th className="px-6 py-3 text-right font-bold">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-stone-100">
                  {filteredItems.map((item) => {
                    const status = statusFor(item);

                    const percent = Math.min(
                      100,
                      item.minimum > 0
                        ? (item.quantity / (item.minimum * 2)) * 100
                        : 100
                    );

                    return (
                      <tr
                        key={item.id}
                        className="transition hover:bg-[#FAFAF8]"
                      >
                        <td className="px-6 py-4">
                          <p className="font-semibold text-slate-800">
                            {item.name}
                          </p>

                          <p className="mt-0.5 text-xs text-slate-400">
                            {item.id} · {item.supplier}
                          </p>
                        </td>

                        <td className="px-4 py-4 text-sm text-slate-600">
                          {item.category}
                        </td>

                        <td className="px-4 py-4">
                          <p className="font-bold tabular-nums text-slate-800">
                            {item.quantity}{" "}
                            <span className="text-xs font-medium text-slate-400">
                              {item.unit}
                            </span>
                          </p>

                          <div className="mt-2 h-1.5 w-24 overflow-hidden rounded-full bg-stone-100">
                            <div
                              className={`h-full rounded-full ${
                                status === "In Stock"
                                  ? "bg-emerald-500"
                                  : status === "Low Stock"
                                  ? "bg-amber-500"
                                  : "bg-rose-500"
                              }`}
                              style={{ width: `${percent}%` }}
                            />
                          </div>
                        </td>

                        <td className="px-4 py-4 text-sm text-slate-600">
                          {item.minimum} {item.unit}
                        </td>

                        <td className="px-4 py-4 text-sm font-medium text-slate-700">
                          {currency(item.unitCost)}
                        </td>

                        <td className="px-4 py-4">
                          <StatusBadge status={status} />
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex justify-end gap-1">
                            <button
                              title="Record movement"
                              onClick={() => {
                                setMovementType("Purchase");
                                setModal("movement");
                              }}
                              className="rounded-lg p-2 text-[#234B3E] hover:bg-emerald-50"
                            >
                              <RefreshCw size={16} />
                            </button>

                            <button
                              title="Edit item"
                              onClick={() => {
                                setEditingItem(item);
                                setModal("item");
                              }}
                              className="rounded-lg p-2 text-slate-500 hover:bg-stone-100"
                            >
                              <Edit3 size={16} />
                            </button>

                            <button
                              title="Delete item"
                              onClick={() => deleteItem(item)}
                              className="rounded-lg p-2 text-rose-500 hover:bg-rose-50"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}

                  {filteredItems.length === 0 && (
                    <EmptyRow colSpan={7} text="No stock items found." />
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* Stock Movements Table */}
          {activeTab === "Stock Movements" && (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-[#FAFAF8] text-[11px] uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-6 py-3 font-bold">Movement</th>
                    <th className="px-4 py-3 font-bold">Stock item</th>
                    <th className="px-4 py-3 font-bold">Type</th>
                    <th className="px-4 py-3 font-bold">Quantity</th>
                    <th className="px-4 py-3 font-bold">Supplier</th>
                    <th className="px-4 py-3 font-bold">Date</th>
                    <th className="px-6 py-3 font-bold">Note</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-stone-100">
                  {filteredMovements.map((movement) => (
                    <tr key={movement.id} className="hover:bg-[#FAFAF8]">
                      <td className="px-6 py-4 text-xs font-semibold text-slate-500">
                        {movement.id}
                      </td>

                      <td className="px-4 py-4 font-semibold text-slate-800">
                        {movement.itemName}
                      </td>

                      <td className="px-4 py-4">
                        <MovementBadge type={movement.type} />
                      </td>

                      <td className="px-4 py-4 font-semibold tabular-nums text-slate-700">
                        {movement.type === "Usage" ||
                        movement.type === "Wastage"
                          ? "−"
                          : "+"}
                        {movement.quantity} {movement.unit}
                        {movement.type === "Adjustment" ? " (set)" : ""}
                      </td>

                      <td className="px-4 py-4 text-sm text-slate-600">
                        {movement.supplier}
                      </td>

                      <td className="px-4 py-4 text-sm text-slate-600">
                        {movement.date}
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-500">
                        {movement.note}
                      </td>
                    </tr>
                  ))}

                  {filteredMovements.length === 0 && (
                    <EmptyRow
                      colSpan={7}
                      text="No stock movements found."
                    />
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* Suppliers Table */}
          {activeTab === "Suppliers" && (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] text-left">
                <thead className="bg-[#FAFAF8] text-[11px] uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-6 py-3 font-bold">Supplier</th>
                    <th className="px-4 py-3 font-bold">Contact</th>
                    <th className="px-4 py-3 font-bold">Email</th>
                    <th className="px-4 py-3 font-bold">Address</th>
                    <th className="px-6 py-3 text-right font-bold">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-stone-100">
                  {suppliers
                    .filter((supplier) =>
                      `${supplier.name} ${supplier.contact} ${supplier.email}`
                        .toLowerCase()
                        .includes(search.toLowerCase())
                    )
                    .map((supplier) => (
                      <tr key={supplier.id} className="hover:bg-[#FAFAF8]">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="rounded-xl bg-[#234B3E]/10 p-2 text-[#234B3E]">
                              <Truck size={18} />
                            </div>

                            <div>
                              <p className="font-semibold text-slate-800">
                                {supplier.name}
                              </p>

                              <p className="text-xs text-slate-400">
                                {supplier.id}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-4 text-sm text-slate-600">
                          {supplier.contact || "—"}
                        </td>

                        <td className="px-4 py-4 text-sm text-slate-600">
                          {supplier.email || "—"}
                        </td>

                        <td className="px-4 py-4 text-sm text-slate-600">
                          {supplier.address || "—"}
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex justify-end gap-1">
                            <button
                              onClick={() => {
                                setEditingSupplier(supplier);
                                setModal("supplier");
                              }}
                              className="rounded-lg p-2 text-slate-500 hover:bg-stone-100"
                            >
                              <Edit3 size={16} />
                            </button>

                            <button
                              onClick={() => deleteSupplier(supplier)}
                              className="rounded-lg p-2 text-rose-500 hover:bg-rose-50"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}

                  {suppliers.length === 0 && (
                    <EmptyRow colSpan={5} text="No suppliers added yet." />
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {/* Add / Edit Stock Item Modal */}
      {modal === "item" && (
        <Modal
          title={editingItem ? "Edit Stock Item" : "Add Stock Item"}
          onClose={() => {
            setModal("");
            setEditingItem(null);
          }}
        >
          <form onSubmit={saveItem} className="space-y-4">
            <div>
              <label className={labelClass}>Item name *</label>
              <input
                name="name"
                required
                defaultValue={editingItem?.name || ""}
                placeholder="e.g. Basmati Rice"
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Category *</label>
                <input
                  name="category"
                  required
                  defaultValue={editingItem?.category || ""}
                  placeholder="e.g. Grains"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Unit *</label>
                <select
                  name="unit"
                  defaultValue={editingItem?.unit || "kg"}
                  className={inputClass}
                >
                  <option value="kg">Kilogram (kg)</option>
                  <option value="gram">Gram (g)</option>
                  <option value="liter">Liter</option>
                  <option value="ml">Milliliter (ml)</option>
                  <option value="piece">Piece</option>
                  <option value="pack">Pack</option>
                  <option value="bottle">Bottle</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>Current quantity *</label>
                <input
                  name="quantity"
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  defaultValue={editingItem?.quantity ?? 0}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Minimum stock level *</label>
                <input
                  name="minimum"
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  defaultValue={editingItem?.minimum ?? 1}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Unit cost (Rs.) *</label>
                <input
                  name="unitCost"
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  defaultValue={editingItem?.unitCost ?? 0}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Supplier</label>
                <select
                  name="supplier"
                  defaultValue={editingItem?.supplier || ""}
                  className={inputClass}
                >
                  <option value="">Select supplier</option>
                  {suppliers.map((supplier) => (
                    <option key={supplier.id} value={supplier.name}>
                      {supplier.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3">
              <button
                type="button"
                onClick={() => {
                  setModal("");
                  setEditingItem(null);
                }}
                className="rounded-xl border border-stone-200 px-4 py-2.5 text-sm font-semibold text-slate-600"
              >
                Cancel
              </button>

              <button className="rounded-xl bg-[#234B3E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#19392f]">
                {editingItem ? "Save Changes" : "Add Item"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Stock Movement Modal */}
      {modal === "movement" && (
        <Modal
          title="Record Stock Movement"
          onClose={() => setModal("")}
        >
          <form onSubmit={recordMovement} className="space-y-4">
            <div>
              <label className={labelClass}>Movement type *</label>
              <select
                name="type"
                value={movementType}
                onChange={(event) => setMovementType(event.target.value)}
                className={inputClass}
              >
                <option>Purchase</option>
                <option>Received</option>
                <option>Usage</option>
                <option>Wastage</option>
                <option>Adjustment</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>Stock item *</label>
              <select
                name="itemId"
                required
                className={inputClass}
                defaultValue=""
              >
                <option value="" disabled>
                  Select an item
                </option>

                {items.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} — Current: {item.quantity} {item.unit}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>
                {movementType === "Adjustment"
                  ? "New actual quantity *"
                  : "Quantity *"}
              </label>

              <input
                name="quantity"
                type="number"
                min="0.01"
                step="0.01"
                required
                className={inputClass}
                placeholder="Enter quantity"
              />

              <p className="mt-1 text-xs text-slate-400">
                {movementType === "Adjustment"
                  ? "Adjustment sets the stock to this exact quantity."
                  : movementType === "Usage" ||
                    movementType === "Wastage"
                  ? "This amount will be deducted from current stock."
                  : "This amount will be added to current stock."}
              </p>
            </div>

            {(movementType === "Purchase" ||
              movementType === "Received") && (
              <div>
                <label className={labelClass}>Supplier</label>
                <select name="supplier" className={inputClass}>
                  <option value="">Select supplier</option>

                  {suppliers.map((supplier) => (
                    <option key={supplier.id}>
                      {supplier.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className={labelClass}>Date *</label>
              <input
                name="date"
                type="date"
                required
                defaultValue={new Date().toISOString().slice(0, 10)}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Note</label>
              <textarea
                name="note"
                rows="2"
                className={inputClass}
                placeholder="Add a note (optional)"
              />
            </div>

            <div className="flex justify-end gap-2 pt-3">
              <button
                type="button"
                onClick={() => setModal("")}
                className="rounded-xl border border-stone-200 px-4 py-2.5 text-sm font-semibold text-slate-600"
              >
                Cancel
              </button>

              <button className="rounded-xl bg-[#234B3E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#19392f]">
                Save Movement
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Add / Edit Supplier Modal */}
      {modal === "supplier" && (
        <Modal
          title={editingSupplier ? "Edit Supplier" : "Add Supplier"}
          onClose={() => {
            setModal("");
            setEditingSupplier(null);
          }}
        >
          <form onSubmit={saveSupplier} className="space-y-4">
            <div>
              <label className={labelClass}>Supplier name *</label>
              <input
                name="name"
                required
                defaultValue={editingSupplier?.name || ""}
                className={inputClass}
                placeholder="Supplier/company name"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Contact number</label>
                <input
                  name="contact"
                  defaultValue={editingSupplier?.contact || ""}
                  className={inputClass}
                  placeholder="01XXXXXXXXX"
                />
              </div>

              <div>
                <label className={labelClass}>Email</label>
                <input
                  name="email"
                  type="email"
                  defaultValue={editingSupplier?.email || ""}
                  className={inputClass}
                  placeholder="supplier@example.com"
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>Address</label>
              <textarea
                name="address"
                rows="2"
                defaultValue={editingSupplier?.address || ""}
                className={inputClass}
                placeholder="Supplier address"
              />
            </div>

            <div className="flex justify-end gap-2 pt-3">
              <button
                type="button"
                onClick={() => {
                  setModal("");
                  setEditingSupplier(null);
                }}
                className="rounded-xl border border-stone-200 px-4 py-2.5 text-sm font-semibold text-slate-600"
              >
                Cancel
              </button>

              <button className="rounded-xl bg-[#234B3E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#19392f]">
                {editingSupplier ? "Save Changes" : "Add Supplier"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </main>
  );
}

function StatCard({
  icon,
  label,
  value,
  detail,
  tone = "green",
}) {
  const tones = {
    green: "bg-[#234B3E]/10 text-[#234B3E]",
    amber: "bg-amber-50 text-amber-700",
    rose: "bg-rose-50 text-rose-600",
  };

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
          {label}
        </div>

        <div className={`rounded-xl p-2.5 ${tones[tone]}`}>
          {icon}
        </div>
      </div>

      <div className="mt-3 text-2xl font-bold tracking-tight text-slate-800">
        {value}
      </div>

      <p className="mt-1 text-xs text-slate-400">{detail}</p>
    </div>
  );
}

function MovementBadge({ type }) {
  const isIn = type === "Purchase" || type === "Received";
  const isOut = type === "Usage" || type === "Wastage";

  const style = isIn
    ? "bg-emerald-50 text-emerald-700"
    : isOut
    ? "bg-rose-50 text-rose-700"
    : "bg-blue-50 text-blue-700";

  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${style}`}>
      {type}
    </span>
  );
}

function EmptyRow({ colSpan, text }) {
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