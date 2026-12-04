const STORAGE_KEY = "mannan-inventory-v2";

const seedData = {
  items: [
    { id: "STK-001", name: "Basmati Rice", category: "Grains", unit: "kg", quantity: 24, minimum: 10, unitCost: 145, supplierId: "SUP-001", supplierName: "Fresh Foods Ltd", updatedAt: "2026-12-01" },
    { id: "STK-002", name: "Chicken", category: "Meat", unit: "kg", quantity: 8, minimum: 12, unitCost: 280, supplierId: "SUP-002", supplierName: "City Poultry", updatedAt: "2026-12-01" },
    { id: "STK-003", name: "Cooking Oil", category: "Grocery", unit: "liter", quantity: 18, minimum: 8, unitCost: 185, supplierId: "SUP-001", supplierName: "Fresh Foods Ltd", updatedAt: "2026-11-30" },
    { id: "STK-004", name: "Onion", category: "Vegetables", unit: "kg", quantity: 5, minimum: 8, unitCost: 65, supplierId: "SUP-003", supplierName: "Green Basket", updatedAt: "2026-12-02" },
    { id: "STK-005", name: "Potato", category: "Vegetables", unit: "kg", quantity: 32, minimum: 10, unitCost: 35, supplierId: "SUP-003", supplierName: "Green Basket", updatedAt: "2026-12-01" },
    { id: "STK-006", name: "Cheese", category: "Dairy", unit: "kg", quantity: 0, minimum: 3, unitCost: 620, supplierId: "SUP-004", supplierName: "Dairy Corner", updatedAt: "2026-11-29" },
    { id: "STK-007", name: "Milk", category: "Dairy", unit: "liter", quantity: 14, minimum: 6, unitCost: 95, supplierId: "SUP-004", supplierName: "Dairy Corner", updatedAt: "2026-12-02" },
    { id: "STK-008", name: "Tomato", category: "Vegetables", unit: "kg", quantity: 7, minimum: 5, unitCost: 80, supplierId: "SUP-003", supplierName: "Green Basket", updatedAt: "2026-12-02" },
  ],
  suppliers: [
    { id: "SUP-001", name: "Fresh Foods Ltd", contact: "01711-000111", email: "sales@freshfoods.com", address: "Karwan Bazar, Dhaka" },
    { id: "SUP-002", name: "City Poultry", contact: "01822-000222", email: "orders@citypoultry.com", address: "Mirpur, Dhaka" },
    { id: "SUP-003", name: "Green Basket", contact: "01933-000333", email: "greenbasket@example.com", address: "Mohammadpur, Dhaka" },
    { id: "SUP-004", name: "Dairy Corner", contact: "01644-000444", email: "dairy@example.com", address: "Dhanmondi, Dhaka" },
  ],
  movements: [
    { id: "MOV-001", itemId: "STK-001", itemName: "Basmati Rice", type: "Purchase", quantity: 20, unit: "kg", date: "2026-12-01", note: "Weekly stock purchase", supplierId: "SUP-001", supplierName: "Fresh Foods Ltd" },
    { id: "MOV-002", itemId: "STK-002", itemName: "Chicken", type: "Usage", quantity: 4, unit: "kg", date: "2026-12-01", note: "Kitchen usage", supplierId: null, supplierName: "—" },
    { id: "MOV-003", itemId: "STK-004", itemName: "Onion", type: "Wastage", quantity: 2, unit: "kg", date: "2026-12-02", note: "Damaged stock", supplierId: null, supplierName: "—" },
  ],
};

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");
const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK_DATA !== "false";

function readMock() {
  if (typeof window === "undefined") return seedData;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? { ...seedData, ...JSON.parse(saved) } : seedData;
  } catch {
    return seedData;
  }
}

function writeMock(data) {
  if (typeof window !== "undefined") localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  return data;
}

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
  const payload = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(payload?.message || payload?.error || `Request failed (${response.status})`);
  }
  return payload?.data ?? payload;
}

function makeId(prefix) {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}

export const inventoryService = {
  async getAll() {
    if (USE_MOCK) return readMock();
    const [items, suppliers, movements] = await Promise.all([
      request("/api/inventory/items"),
      request("/api/suppliers"),
      request("/api/inventory/movements"),
    ]);
    return { items: items || [], suppliers: suppliers || [], movements: movements || [] };
  },

  async createItem(payload) {
    if (!USE_MOCK) return request("/api/inventory/items", { method: "POST", body: JSON.stringify(payload) });
    const data = readMock();
    const item = { ...payload, id: makeId("STK"), updatedAt: new Date().toISOString().slice(0, 10) };
    writeMock({ ...data, items: [item, ...data.items] });
    return item;
  },

  async updateItem(id, payload) {
    if (!USE_MOCK) return request(`/api/inventory/items/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify(payload) });
    const data = readMock();
    const item = data.items.find((entry) => entry.id === id);
    if (!item) throw new Error("Stock item not found.");
    const updated = { ...item, ...payload, updatedAt: new Date().toISOString().slice(0, 10) };
    writeMock({ ...data, items: data.items.map((entry) => entry.id === id ? updated : entry) });
    return updated;
  },

  async deleteItem(id) {
    if (!USE_MOCK) return request(`/api/inventory/items/${encodeURIComponent(id)}`, { method: "DELETE" });
    const data = readMock();
    writeMock({ ...data, items: data.items.filter((entry) => entry.id !== id) });
  },

  async createMovement(payload) {
    if (!USE_MOCK) return request("/api/inventory/movements", { method: "POST", body: JSON.stringify(payload) });
    const data = readMock();
    const item = data.items.find((entry) => entry.id === payload.itemId);
    if (!item) throw new Error("Stock item not found.");
    const qty = Number(payload.quantity);
    let nextQty = Number(item.quantity);
    if (payload.type === "Purchase" || payload.type === "Received") nextQty += qty;
    else if (payload.type === "Usage" || payload.type === "Wastage") nextQty -= qty;
    else if (payload.type === "Adjustment") nextQty = qty;
    if (nextQty < 0) throw new Error("Not enough stock for this movement.");
    const movement = {
      ...payload,
      id: makeId("MOV"),
      itemName: item.name,
      unit: item.unit,
      supplierName: data.suppliers.find((supplier) => supplier.id === payload.supplierId)?.name || "—",
    };
    writeMock({
      ...data,
      items: data.items.map((entry) => entry.id === item.id ? {
        ...entry,
        quantity: nextQty,
        updatedAt: payload.date,
        ...(payload.type === "Purchase" && Number(payload.unitCost) > 0 ? { unitCost: Number(payload.unitCost) } : {}),
        ...(movement.supplierName !== "—" ? { supplierId: payload.supplierId, supplierName: movement.supplierName } : {}),
      } : entry),
      movements: [movement, ...data.movements],
    });
    return movement;
  },

  async createSupplier(payload) {
    if (!USE_MOCK) return request("/api/suppliers", { method: "POST", body: JSON.stringify(payload) });
    const data = readMock();
    const supplier = { ...payload, id: makeId("SUP") };
    writeMock({ ...data, suppliers: [supplier, ...data.suppliers] });
    return supplier;
  },

  async updateSupplier(id, payload) {
    if (!USE_MOCK) return request(`/api/suppliers/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify(payload) });
    const data = readMock();
    const supplier = { ...payload, id };
    writeMock({ ...data, suppliers: data.suppliers.map((entry) => entry.id === id ? supplier : entry) });
    return supplier;
  },

  async deleteSupplier(id) {
    if (!USE_MOCK) return request(`/api/suppliers/${encodeURIComponent(id)}`, { method: "DELETE" });
    const data = readMock();
    writeMock({ ...data, suppliers: data.suppliers.filter((entry) => entry.id !== id) });
  },
};

export const inventoryUsesMockData = USE_MOCK;
