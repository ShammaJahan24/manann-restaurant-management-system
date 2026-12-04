"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { orderService } from "@/src/services/orderService";

const OrderContext = createContext(null);

const ORDER_TO_KITCHEN = {
  New: "New",
  Confirmed: "New",
  "Sent to Kitchen": "Accepted",
  Preparing: "Preparing",
  Ready: "Ready",
  "Served / Picked Up": "Ready",
  Completed: "Ready",
  Cancelled: "Cancelled",
};

function addHistory(order, status, note = "") {
  const now = new Date();
  const entry = {
    status,
    note,
    changedAt: now.toISOString(),
    displayTime: now.toLocaleString("en-GB"),
  };
  return [...(Array.isArray(order.statusHistory) ? order.statusHistory : []), entry];
}

function normalizeOrder(order = {}) {
  const id = String(order.id ?? order.orderNumber ?? "UNKNOWN-ORDER");
  const status = order.status || "Confirmed";
  const createdAt = order.createdAt || null;
  const items = Array.isArray(order.items) ? order.items : [];

  return {
    ...order,
    id,
    orderNumber: order.orderNumber || `#${id}`,
    customer: order.customer || "Walk-in Customer",
    phone: order.phone || "",
    type: order.type || order.orderType || "Takeaway",
    table: order.table || "-",
    payment: order.payment || order.paymentMethod || "Cash",
    paymentStatus: order.paymentStatus || "Unpaid",
    status,
    kitchenStatus: order.kitchenStatus || ORDER_TO_KITCHEN[status] || "New",
    createdAt,
    date: order.date || (createdAt ? new Date(createdAt).toLocaleDateString("en-GB") : ""),
    time: order.time || (createdAt ? new Date(createdAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) : ""),
    amount: Number(order.amount ?? order.total ?? 0),
    items: items.map((item, index) => ({
      ...item,
      id: String(item.id ?? `${id}-ITEM-${index + 1}`),
      productId: item.productId ?? item.id ?? null,
      quantity: Number(item.quantity || 1),
      price: Number(item.price || 0),
      notes: item.notes || "",
      completed: Boolean(item.completed),
    })),
    statusHistory: Array.isArray(order.statusHistory) && order.statusHistory.length
      ? order.statusHistory
      : [{ status, note: "Order created", changedAt: createdAt || null, displayTime: createdAt ? new Date(createdAt).toLocaleString("en-GB") : "" }],
  };
}

function createMockOrder(details) {
  // Called only from the POS checkout event, never while rendering.
  const now = new Date();
  const id = `ORD-${now.getTime()}`;
  const order = {
    id,
    orderNumber: `#${id}`,
    customer: details.customer || "Walk-in Customer",
    phone: details.phone || "",
    type: details.orderType || "Takeaway",
    table: details.orderType === "Dine In" ? `Table ${details.tableNumber}` : "-",
    payment: details.paymentMethod || "Cash",
    paymentStatus: details.paymentStatus || "Unpaid",
    date: now.toLocaleDateString("en-GB"),
    time: now.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }),
    createdAt: now.toISOString(),
    subtotal: Number(details.subtotal || 0),
    tax: Number(details.tax || 0),
    amount: Number(details.total || 0),
    status: "Confirmed",
    kitchenStatus: "New",
    items: (details.items || []).map((item, index) => ({
      id: `${id}-ITEM-${index + 1}`,
      productId: item.id,
      name: item.name,
      price: Number(item.price || 0),
      quantity: Number(item.quantity || 1),
      notes: item.notes || "",
      completed: false,
    })),
  };
  return normalizeOrder({ ...order, statusHistory: [{ status: "Confirmed", note: "Order placed from POS", changedAt: now.toISOString(), displayTime: now.toLocaleString("en-GB") }] });
}

function unwrapOrder(response) {
  return response?.data || response?.order || response;
}

function unwrapOrders(response) {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.orders)) return response.orders;
  return [];
}

export function OrderProvider({ children }) {
  // Start with empty Orders and Kitchen screens. Orders are created only from POS.
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(!orderService.useMockData);
  const [error, setError] = useState(null);
  const [currentTime, setCurrentTime] = useState(null);

  // Start the clock asynchronously to avoid a synchronous state update inside an effect.
  // The initial null value also keeps server and client rendering consistent.
  useEffect(() => {
    const initialTimeout = setTimeout(() => {
      setCurrentTime(Date.now());
    }, 0);

    const timer = setInterval(() => {
      setCurrentTime(Date.now());
    }, 60000);

    return () => {
      clearTimeout(initialTimeout);
      clearInterval(timer);
    };
  }, []);

  const refreshOrders = useCallback(async () => {
    if (orderService.useMockData) return;
    try {
      const response = await orderService.getOrders();
      setOrders(unwrapOrders(response).map(normalizeOrder));
      setError(null);
    } catch (err) {
      setError(err.message || "Could not load orders.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial fetch and lightweight polling keep separate counter/kitchen screens in sync.
  useEffect(() => {
    if (orderService.useMockData) return;
    let active = true;
    const load = async () => {
      try {
        const response = await orderService.getOrders();
        if (active) {
          setOrders(unwrapOrders(response).map(normalizeOrder));
          setError(null);
        }
      } catch (err) {
        if (active) setError(err.message || "Could not load orders.");
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    const interval = setInterval(load, 5000);
    return () => { active = false; clearInterval(interval); };
  }, []);

  const addOrder = useCallback(async (details) => {
    if (orderService.useMockData) {
      const newOrder = createMockOrder(details);
      setOrders((current) => [newOrder, ...current]);
      return newOrder;
    }
    const payload = {
      customer: details.customer || "Walk-in Customer",
      phone: details.phone || "",
      type: details.orderType || "Takeaway",
      table: details.orderType === "Dine In" ? `Table ${details.tableNumber}` : "-",
      paymentMethod: details.paymentMethod || "Cash",
      paymentStatus: details.paymentStatus || "Unpaid",
      subtotal: Number(details.subtotal || 0),
      tax: Number(details.tax || 0),
      amount: Number(details.total || 0),
      status: "Confirmed",
      kitchenStatus: "New",
      items: (details.items || []).map((item) => ({
        productId: item.id,
        name: item.name,
        price: Number(item.price || 0),
        quantity: Number(item.quantity || 1),
        notes: item.notes || "",
      })),
    };
    const saved = unwrapOrder(await orderService.createOrder(payload));
    if (!saved?.id) throw new Error("Create order API must return the saved order with an id.");
    const normalized = normalizeOrder(saved);
    setOrders((current) => [normalized, ...current.filter((order) => order.id !== normalized.id)]);
    return normalized;
  }, []);

  const updateOrderStatus = useCallback(async (orderId, status) => {
    const existing = orders.find((order) => order.id === String(orderId));
    if (!existing) return;
    let serverOrder = null;
    if (!orderService.useMockData) {
      serverOrder = unwrapOrder(await orderService.updateOrderStatus(orderId, status));
    }
    setOrders((current) => current.map((order) => {
      if (order.id !== String(orderId)) return order;
      if (serverOrder?.id) return normalizeOrder(serverOrder);
      return {
        ...order,
        status,
        kitchenStatus: ORDER_TO_KITCHEN[status] || order.kitchenStatus,
        items: ["Ready", "Served / Picked Up", "Completed"].includes(status)
          ? order.items.map((item) => ({ ...item, completed: true }))
          : order.items,
        statusHistory: addHistory(order, status, "Updated by counter/service team"),
      };
    }));
  }, [orders]);

  const updateKitchenStatus = useCallback(async (orderId, kitchenStatus) => {
    const existing = orders.find((order) => order.id === String(orderId));
    if (!existing) return;
    let serverOrder = null;
    if (!orderService.useMockData) {
      serverOrder = unwrapOrder(await orderService.updateKitchenStatus(orderId, kitchenStatus));
    }
    setOrders((current) => current.map((order) => {
      if (order.id !== String(orderId)) return order;
      if (serverOrder?.id) return normalizeOrder(serverOrder);
      const mappedStatus = {
        New: "Confirmed",
        Accepted: "Sent to Kitchen",
        Preparing: "Preparing",
        Ready: "Ready",
        Cancelled: "Cancelled",
      }[kitchenStatus] || order.status;
      return {
        ...order,
        kitchenStatus,
        status: mappedStatus,
        items: kitchenStatus === "Ready"
          ? order.items.map((item) => ({ ...item, completed: true }))
          : order.items,
        statusHistory: addHistory(order, mappedStatus, `Kitchen marked ticket ${kitchenStatus}`),
      };
    }));
  }, [orders]);

  const clearAllOrders = useCallback(async () => {
    // A single shared delete clears both Order Management and Kitchen tickets.
    if (!orderService.useMockData) {
      await orderService.deleteAllOrders();
    }
    setOrders([]);
  }, []);

  const toggleKitchenItem = useCallback(async (orderId, itemId) => {
    const existing = orders.find((order) => order.id === String(orderId));
    const target = existing?.items.find((item) => item.id === String(itemId));
    if (!target) return;
    const completed = !target.completed;
    if (!orderService.useMockData) await orderService.updateKitchenItem(orderId, itemId, completed);
    setOrders((current) => current.map((order) => order.id !== String(orderId) ? order : ({
      ...order,
      items: order.items.map((item) => item.id === String(itemId) ? { ...item, completed } : item),
    })));
  }, [orders]);

  const kitchenOrders = useMemo(() => orders
    // Only confirmed, active food orders become kitchen tickets.
    .filter((order) => order.status !== "New" && !["Cancelled", "Completed", "Served / Picked Up"].includes(order.status) && !["Cancelled", "Completed"].includes(order.kitchenStatus))
    .map((order) => ({
      ...order,
      status: order.kitchenStatus || "New",
      orderNumber: order.orderNumber || `#${order.id}`,
      orderType: order.type,
      table: order.table && order.table !== "-" ? String(order.table).replace(/^Table\s*/i, "") : null,
      elapsedTime: currentTime && order.createdAt
        ? Math.max(0, Math.floor((currentTime - new Date(order.createdAt).getTime()) / 60000))
        : 0,
      createdAt: order.time || "",
    })), [orders, currentTime]);

  const value = useMemo(() => ({
    orders, kitchenOrders, loading, error, refreshOrders,
    addOrder, updateOrderStatus, updateKitchenStatus, toggleKitchenItem, clearAllOrders,
  }), [orders, kitchenOrders, loading, error, refreshOrders, addOrder, updateOrderStatus, updateKitchenStatus, toggleKitchenItem, clearAllOrders]);

  return <OrderContext.Provider value={value}>{children}</OrderContext.Provider>;
}

export function useOrders() {
  const context = useContext(OrderContext);
  if (!context) throw new Error("useOrders must be used inside OrderProvider");
  return context;
}
