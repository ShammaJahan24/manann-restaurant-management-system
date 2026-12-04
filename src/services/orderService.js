const API_URL = process.env.NEXT_PUBLIC_API_URL || "";
const USE_MOCK_DATA = process.env.NEXT_PUBLIC_USE_MOCK_DATA !== "false";

async function apiRequest(endpoint, options = {}) {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is missing. Set it in .env.local and restart the dev server.");
  }
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...options.headers },
    cache: "no-store",
  });
  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      message = body.message || body.error || message;
    } catch {
      const body = await response.text();
      if (body) message = body;
    }
    throw new Error(message);
  }
  if (response.status === 204) return null;
  return response.json();
}

export const orderService = {
  useMockData: USE_MOCK_DATA,
  getOrders() {
    return apiRequest("/api/orders");
  },
  deleteAllOrders() {
    return apiRequest("/api/orders", { method: "DELETE" });
  },
  createOrder(payload) {
    return apiRequest("/api/orders", { method: "POST", body: JSON.stringify(payload) });
  },
  updateOrderStatus(orderId, status) {
    return apiRequest(`/api/orders/${encodeURIComponent(orderId)}/status`, {
      method: "PATCH", body: JSON.stringify({ status }),
    });
  },
  updateKitchenStatus(orderId, kitchenStatus) {
    return apiRequest(`/api/orders/${encodeURIComponent(orderId)}/kitchen-status`, {
      method: "PATCH", body: JSON.stringify({ kitchenStatus }),
    });
  },
  updateKitchenItem(orderId, itemId, completed) {
    return apiRequest(`/api/orders/${encodeURIComponent(orderId)}/items/${encodeURIComponent(itemId)}`, {
      method: "PATCH", body: JSON.stringify({ completed }),
    });
  },
};
