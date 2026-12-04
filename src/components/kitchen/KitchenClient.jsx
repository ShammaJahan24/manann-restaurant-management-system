
"use client";

import { useMemo, useState } from "react";
import {
  Search,
  ChefHat,
  Clock3,
  CheckCircle2,
  CookingPot,
  ClipboardList,
  Utensils,
  Truck,
  ShoppingBag,
  AlertCircle,
  ArrowRight,
  Eye,
  X,
  Trash2,
} from "lucide-react";

import { useOrders } from "@/src/context/OrderContext";

const statusStyles = {
  New: "bg-blue-50 text-blue-700 border-blue-200",
  Accepted: "bg-purple-50 text-purple-700 border-purple-200",
  Preparing: "bg-amber-50 text-amber-700 border-amber-200",
  Ready: "bg-green-50 text-green-700 border-green-200",
};

const statusOrder = ["New", "Accepted", "Preparing", "Ready"];

const nextStatus = {
  New: "Accepted",
  Accepted: "Preparing",
  Preparing: "Ready",
};

function getNextAction(status) {
  if (status === "New") return "Accept Order";
  if (status === "Accepted") return "Start Preparing";
  if (status === "Preparing") return "Mark as Ready";
  return "Ready";
}

export default function KitchenClient() {
  const {
    kitchenOrders: orders,
    updateKitchenStatus,
    toggleKitchenItem,
    clearAllOrders,
  } = useOrders();
  const [activeFilter, setActiveFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);

  const counts = useMemo(() => ({
    total: orders.length,
    new: orders.filter((o) => o.status === "New").length,
    accepted: orders.filter((o) => o.status === "Accepted").length,
    preparing: orders.filter((o) => o.status === "Preparing").length,
    ready: orders.filter((o) => o.status === "Ready").length,
  }), [orders]);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesSearch =
        order.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
        (order.customer || "").toLowerCase().includes(search.toLowerCase()) ||
        order.id.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        activeFilter === "All" || order.status === activeFilter;

      return matchesSearch && matchesStatus;
    });
  }, [orders, search, activeFilter]);

  async function handleDeleteAllKitchenOrders() {
    if (orders.length === 0) return;
    const confirmed = window.confirm(
      `Delete all ${orders.length} active Kitchen tickets and their matching Orders records? This action cannot be undone.`
    );
    if (!confirmed) return;
    try {
      await clearAllOrders();
      setSelectedOrder(null);
      setActiveFilter("All");
      setSearch("");
    } catch (error) {
      window.alert(error.message || "Could not delete all kitchen orders.");
    }
  }

  async function updateStatus(orderId) {
    const currentOrder = orders.find((order) => order.id === orderId);
    if (!currentOrder) return;

    const updatedStatus = nextStatus[currentOrder.status];
    if (!updatedStatus) return;

    try {
      await updateKitchenStatus(orderId, updatedStatus);

      setSelectedOrder((previous) => {
        if (!previous || previous.id !== orderId) return previous;

        return {
          ...previous,
          status: updatedStatus,
          items:
            updatedStatus === "Ready"
              ? previous.items.map((item) => ({
                  ...item,
                  completed: true,
                }))
              : previous.items,
        };
      });
    } catch (error) {
      console.error("Kitchen status update failed:", error);
      window.alert(error.message || "Could not update kitchen status.");
    }
  }

  async function toggleItem(orderId, itemId) {
    const currentOrder = orders.find((order) => order.id === orderId);
    const currentItem = currentOrder?.items.find(
      (item) => item.id === itemId
    );

    if (!currentItem) return;

    try {
      await toggleKitchenItem(orderId, itemId);

      setSelectedOrder((previous) => {
        if (!previous || previous.id !== orderId) return previous;

        return {
          ...previous,
          items: previous.items.map((item) =>
            item.id === itemId
              ? { ...item, completed: !item.completed }
              : item
          ),
        };
      });
    } catch (error) {
      console.error("Kitchen item update failed:", error);
      window.alert(error.message || "Could not update item status.");
    }
  }

  const summaryCards = [
    {
      label: "Total Orders",
      value: counts.total,
      icon: ClipboardList,
      color: "bg-gray-100 text-gray-700",
    },
    {
      label: "New Orders",
      value: counts.new,
      icon: AlertCircle,
      color: "bg-blue-50 text-blue-700",
    },
    {
      label: "Preparing",
      value: counts.preparing,
      icon: CookingPot,
      color: "bg-amber-50 text-amber-700",
    },
    {
      label: "Ready",
      value: counts.ready,
      icon: CheckCircle2,
      color: "bg-green-50 text-green-700",
    },
  ];

  const filters = [
    "All",
    "New",
    "Accepted",
    "Preparing",
    "Ready",
  ];

  return (
    <div className="min-h-screen bg-[#F8F8F5] p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="mb-7 flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-[#234B3E]">
            <ChefHat size={18} />
            <span className="font-semibold">Restaurant Operations</span>
          </div>

          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            Kitchen Management
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Monitor kitchen orders and track preparation progress.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-600 shadow-sm">
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-green-500" />
            Kitchen is Active
          </div>
          <button
            type="button"
            onClick={handleDeleteAllKitchenOrders}
            disabled={orders.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-3 text-sm font-semibold text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Trash2 size={16} /> Delete All Tickets
          </button>
        </div>
      </div>

      {/* Summary */}
      <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.label}
              className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{card.label}</p>
                  <h2 className="mt-2 text-3xl font-bold text-gray-900">
                    {card.value}
                  </h2>
                </div>

                <div className={`rounded-xl p-3 ${card.color}`}>
                  <Icon size={23} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Search and filters */}
      <div className="mb-6 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search order or customer..."
              className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[#234B3E] focus:ring-2 focus:ring-[#234B3E]/10"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {filters.map((filter) => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                  activeFilter === filter
                    ? "bg-[#234B3E] text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {filter}
                {filter !== "All" && (
                  <span className="ml-2 opacity-75">
                    {orders.filter((o) => o.status === filter).length}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tickets */}
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-gray-900">
            Kitchen Orders
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            {filteredOrders.length} order(s) displayed
          </p>
        </div>
      </div>

      {filteredOrders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white py-16 text-center">
          <ChefHat className="mx-auto mb-3 text-gray-300" size={42} />
          <h3 className="font-semibold text-gray-800">
            No kitchen orders found
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            Try another search or status filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2 2xl:grid-cols-3">
          {filteredOrders.map((order) => {
            const completedItems = order.items.filter(
              (item) => item.completed
            ).length;

            const progress =
              (completedItems / order.items.length) * 100;

            return (
              <div
                key={order.id}
                className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:shadow-md"
              >
                {/* Ticket header */}
                <div className="border-b border-gray-100 p-5">
                  <div className="mb-4 flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium text-gray-400">
                        ORDER NUMBER
                      </p>
                      <h3 className="mt-1 text-xl font-bold text-gray-900">
                        {order.orderNumber || `#${order.id}`}
                      </h3>
                    </div>

                    <span
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${statusStyles[order.status]}`}
                    >
                      {order.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500">
                    <span className="flex items-center gap-1.5">
                      <Clock3 size={14} />
                      {order.elapsedTime} min ago
                    </span>

                    <span className="flex items-center gap-1.5">
                      {order.orderType === "Dine In" ? (
                        <Utensils size={14} />
                      ) : order.orderType === "Delivery" ? (
                        <Truck size={14} />
                      ) : (
                        <ShoppingBag size={14} />
                      )}
                      {order.orderType}
                    </span>

                    {order.table && (
                      <span className="rounded-md bg-[#F0F4F0] px-2 py-1 font-semibold text-[#234B3E]">
                        Table {order.table}
                      </span>
                    )}
                  </div>
                </div>

                {/* Ticket body */}
                <div className="p-5">
                  <div className="mb-4 flex items-center justify-between">
                    <h4 className="text-sm font-bold text-gray-800">
                      Ordered Items
                    </h4>
                    <span className="text-xs text-gray-400">
                      {order.items.length} item types
                    </span>
                  </div>

                  <div className="space-y-4">
                    {order.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-start justify-between gap-3"
                      >
                        <div className="flex items-start gap-3">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F0F4F0] text-sm font-bold text-[#234B3E]">
                            {item.quantity}x
                          </div>

                          <div>
                            <p
                              className={`text-sm font-semibold ${
                                item.completed
                                  ? "text-gray-400 line-through"
                                  : "text-gray-800"
                              }`}
                            >
                              {item.name}
                            </p>

                            {item.notes && (
                              <p className="mt-1 text-xs text-amber-700">
                                Note: {item.notes}
                              </p>
                            )}
                          </div>
                        </div>

                        <span
                          className={`mt-1 text-xs font-medium ${
                            item.completed
                              ? "text-green-600"
                              : "text-gray-400"
                          }`}
                        >
                          {item.completed ? "Done" : "Pending"}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Progress */}
                  <div className="mt-6">
                    <div className="mb-2 flex justify-between text-xs">
                      <span className="font-medium text-gray-500">
                        Item preparation progress
                      </span>
                      <span className="font-bold text-[#234B3E]">
                        {Math.round(progress)}%
                      </span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                      <div
                        className="h-full rounded-full bg-[#234B3E] transition-all duration-300"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="mt-6 flex flex-col gap-2 sm:flex-row">
                    {order.status !== "Ready" ? (
                      <button
                        onClick={() => updateStatus(order.id)}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#234B3E] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#18382E]"
                      >
                        {getNextAction(order.status)}
                        <ArrowRight size={16} />
                      </button>
                    ) : (
                      <div className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-green-50 px-4 py-3 text-sm font-semibold text-green-700">
                        <CheckCircle2 size={17} />
                        Order Ready
                      </div>
                    )}

                    <button
                      onClick={() => setSelectedOrder(order)}
                      className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                    >
                      <Eye size={16} />
                      Details
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Ticket details modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 p-5">
              <div>
                <p className="text-xs text-gray-400">KITCHEN TICKET</p>
                <h3 className="mt-1 text-xl font-bold text-gray-900">
                  {selectedOrder.orderNumber}
                </h3>
              </div>

              <button
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                aria-label="Close details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-5">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-gray-50 p-3">
                  <p className="text-xs text-gray-400">Customer</p>
                  <p className="mt-1 text-sm font-semibold text-gray-800">
                    {selectedOrder.customer}
                  </p>
                </div>

                <div className="rounded-xl bg-gray-50 p-3">
                  <p className="text-xs text-gray-400">Order Type</p>
                  <p className="mt-1 text-sm font-semibold text-gray-800">
                    {selectedOrder.orderType}
                  </p>
                </div>

                <div className="rounded-xl bg-gray-50 p-3">
                  <p className="text-xs text-gray-400">Table</p>
                  <p className="mt-1 text-sm font-semibold text-gray-800">
                    {selectedOrder.table || "Not applicable"}
                  </p>
                </div>

                <div className="rounded-xl bg-gray-50 p-3">
                  <p className="text-xs text-gray-400">Order Time</p>
                  <p className="mt-1 text-sm font-semibold text-gray-800">
                    {selectedOrder.createdAt}
                  </p>
                </div>
              </div>

              <div>
                <h4 className="mb-3 font-bold text-gray-800">
                  Preparation Checklist
                </h4>

                <div className="space-y-3">
                  {selectedOrder.items.map((item) => (
                    <label
                      key={item.id}
                      className="flex cursor-pointer items-start gap-3 rounded-xl border border-gray-100 p-3 hover:bg-gray-50"
                    >
                      <input
                        type="checkbox"
                        checked={item.completed}
                        disabled={selectedOrder.status === "Ready"}
                        onChange={() =>
                          toggleItem(selectedOrder.id, item.id)
                        }
                        className="mt-1 h-4 w-4 accent-[#234B3E]"
                      />

                      <div className="flex-1">
                        <div className="flex justify-between gap-2">
                          <span className="text-sm font-semibold text-gray-800">
                            {item.name}
                          </span>
                          <span className="text-sm font-bold text-[#234B3E]">
                            x{item.quantity}
                          </span>
                        </div>

                        {item.notes && (
                          <p className="mt-1 text-xs text-amber-700">
                            Special note: {item.notes}
                          </p>
                        )}
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div className="rounded-xl bg-[#F0F4F0] p-4">
                <p className="text-xs font-medium text-gray-500">
                  CURRENT STATUS
                </p>
                <p className="mt-1 font-bold text-[#234B3E]">
                  {selectedOrder.status}
                </p>
              </div>

              {selectedOrder.status !== "Ready" && (
                <button
                  onClick={() => updateStatus(selectedOrder.id)}
                  className="w-full rounded-xl bg-[#234B3E] py-3 text-sm font-semibold text-white hover:bg-[#18382E]"
                >
                  {getNextAction(selectedOrder.status)}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
