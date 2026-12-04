"use client";

import { useMemo, useState } from "react";
import {
  BarChart3, CalendarDays, TrendingUp, ShoppingBag, CreditCard,
  Package, Users, Download, Receipt, Banknote
} from "lucide-react";
import { useOrders } from "@/src/context/OrderContext";

const money = (value) => `Rs. ${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(Number(value || 0))}`;
const dateKey = (value) => {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
};
const today = new Date().toISOString().slice(0, 10);
const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().slice(0, 10);

function readInventory() {
  if (typeof window === "undefined") return { items: [], movements: [] };
  try {
    const data = JSON.parse(localStorage.getItem("mannan-inventory-v1") || "{}");
    return { items: data.items || [], movements: data.movements || [] };
  } catch {
    return { items: [], movements: [] };
  }
}

function Stat({ label, value, detail, icon: Icon }) {
  return <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</p><span className="rounded-xl bg-[#234B3E]/10 p-2.5 text-[#234B3E]"><Icon size={19} /></span></div><p className="mt-3 text-2xl font-bold text-slate-800">{value}</p><p className="mt-1 text-xs text-slate-400">{detail}</p></div>;
}

function Bar({ label, value, max, suffix = "" }) {
  const width = max > 0 ? Math.max(2, (value / max) * 100) : 0;
  return <div className="space-y-1.5"><div className="flex justify-between gap-3 text-sm"><span className="text-slate-600">{label}</span><span className="font-semibold text-slate-800">{value}{suffix}</span></div><div className="h-2 overflow-hidden rounded-full bg-stone-100"><div className="h-full rounded-full bg-[#234B3E]" style={{ width: `${width}%` }} /></div></div>;
}

function Empty({ text }) {
  return <div className="rounded-xl border border-dashed border-stone-200 px-5 py-10 text-center text-sm text-slate-400">{text}</div>;
}

export default function ReportsClient() {
  const { orders = [] } = useOrders();
  const [startDate, setStartDate] = useState(monthStart);
  const [endDate, setEndDate] = useState(today);
  const [activeTab, setActiveTab] = useState("Sales");
  const [inventory] = useState(readInventory);

  const filteredOrders = useMemo(() => orders.filter((order) => {
    const key = dateKey(order.createdAt) || dateKey(order.date);
    return key && key >= startDate && key <= endDate;
  }), [orders, startDate, endDate]);

  const completedOrders = filteredOrders.filter((o) => !["Cancelled"].includes(o.status));
  const cancelledOrders = filteredOrders.filter((o) => o.status === "Cancelled");
  const grossSales = completedOrders.reduce((sum, o) => sum + Number(o.subtotal ?? o.amount ?? 0), 0);
  const discounts = completedOrders.reduce((sum, o) => sum + Number(o.discount || 0), 0);
  const tax = completedOrders.reduce((sum, o) => sum + Number(o.tax || 0), 0);
  const netSales = completedOrders.reduce((sum, o) => sum + Number(o.amount || 0), 0);

  const paymentTotals = useMemo(() => {
    const result = {};
    completedOrders.forEach((order) => {
      const method = order.payment || order.paymentMethod || "Other";
      result[method] = (result[method] || 0) + Number(order.amount || 0);
    });
    return Object.entries(result).sort((a, b) => b[1] - a[1]);
  }, [completedOrders]);

  const orderTypes = useMemo(() => {
    const result = {};
    filteredOrders.forEach((order) => {
      const type = order.type || order.orderType || "Other";
      result[type] = (result[type] || 0) + 1;
    });
    return Object.entries(result);
  }, [filteredOrders]);

  const statusTotals = useMemo(() => {
    const result = {};
    filteredOrders.forEach((order) => {
      const status = order.status || "Unknown";
      result[status] = (result[status] || 0) + 1;
    });
    return Object.entries(result).sort((a, b) => b[1] - a[1]);
  }, [filteredOrders]);

  const productTotals = useMemo(() => {
    const result = {};
    completedOrders.forEach((order) => (order.items || []).forEach((item) => {
      const name = item.name || "Unnamed item";
      result[name] = (result[name] || 0) + Number(item.quantity || 0);
    }));
    return Object.entries(result).sort((a, b) => b[1] - a[1]);
  }, [completedOrders]);

  const cashierTotals = useMemo(() => {
    const result = {};
    completedOrders.forEach((order) => {
      const cashier = order.cashierName || order.createdBy || order.staffName || "Unassigned";
      if (!result[cashier]) result[cashier] = { orders: 0, total: 0, cash: 0 };
      result[cashier].orders += 1;
      result[cashier].total += Number(order.amount || 0);
      if ((order.payment || "").toLowerCase() === "cash") result[cashier].cash += Number(order.amount || 0);
    });
    return Object.entries(result).sort((a, b) => b[1].total - a[1].total);
  }, [completedOrders]);

  const movementRows = inventory.movements.filter((m) => {
    const key = dateKey(m.date);
    return key && key >= startDate && key <= endDate;
  });
  const wastage = movementRows.filter((m) => m.type === "Wastage").reduce((sum, m) => sum + Number(m.quantity || 0), 0);
  const stockValue = inventory.items.reduce((sum, item) => sum + Number(item.quantity || 0) * Number(item.unitCost || 0), 0);

  function exportCsv() {
    let rows = [["Order", "Date", "Type", "Status", "Payment", "Subtotal", "Discount", "Tax", "Total"]];
    filteredOrders.forEach((o) => rows.push([
      o.orderNumber || o.id, o.date || o.createdAt, o.type || o.orderType,
      o.status, o.payment || o.paymentMethod, o.subtotal || 0,
      o.discount || 0, o.tax || 0, o.amount || 0,
    ]));
    const csv = rows.map((row) => row.map((cell) => `"${String(cell ?? "").replaceAll('"', '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `mannan-sales-report-${startDate}-to-${endDate}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const tabs = [
    { label: "Sales", icon: TrendingUp },
    { label: "Orders", icon: Receipt },
    { label: "Products", icon: ShoppingBag },
    { label: "Payments", icon: CreditCard },
    { label: "Inventory", icon: Package },
    { label: "Shifts", icon: Users },
  ];

  return (
    <main className="min-h-screen bg-[#F7F6F2] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1500px] space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B18A4A]">Business analytics</p>
            <h1 className="mt-1 text-3xl font-bold text-[#234B3E]">Reports</h1>
            <p className="mt-1 text-sm text-slate-500">Review sales, orders, products, payments and inventory performance.</p>
          </div>
          <button onClick={exportCsv} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#234B3E] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#19392f]"><Download size={17} /> Export sales CSV</button>
        </div>

        <section className="flex flex-col gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#234B3E]"><CalendarDays size={18} /> Report period</div>
          <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
            <label className="text-xs text-slate-500">From <input type="date" value={startDate} max={endDate} onChange={(e) => setStartDate(e.target.value)} className="ml-2 rounded-lg border border-stone-200 px-3 py-2 text-sm text-slate-700" /></label>
            <label className="text-xs text-slate-500">To <input type="date" value={endDate} min={startDate} max={today} onChange={(e) => setEndDate(e.target.value)} className="ml-2 rounded-lg border border-stone-200 px-3 py-2 text-sm text-slate-700" /></label>
          </div>
        </section>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Stat label="Net sales" value={money(netSales)} detail="Non-cancelled orders" icon={TrendingUp} />
          <Stat label="Total orders" value={filteredOrders.length} detail={`${cancelledOrders.length} cancelled`} icon={ShoppingBag} />
          <Stat label="Discounts" value={money(discounts)} detail="Recorded discounts" icon={Receipt} />
          <Stat label="Tax collected" value={money(tax)} detail="Recorded order tax" icon={Banknote} />
        </div>

        <section className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
          <div className="flex flex-wrap gap-5 border-b border-stone-100 px-5 pt-4 sm:px-6">
            {tabs.map(({ label, icon: Icon }) => <button key={label} onClick={() => setActiveTab(label)} className={`inline-flex items-center gap-2 border-b-2 pb-3 text-sm font-semibold ${activeTab === label ? "border-[#234B3E] text-[#234B3E]" : "border-transparent text-slate-400 hover:text-slate-700"}`}><Icon size={16} /> {label}</button>)}
          </div>

          <div className="p-5 sm:p-6">
            {activeTab === "Sales" && (
              <div className="space-y-5">
                <div className="grid gap-4 md:grid-cols-3">
                  <Metric label="Gross sales / subtotal" value={money(grossSales)} />
                  <Metric label="Discounts" value={money(discounts)} />
                  <Metric label="Net order total" value={money(netSales)} />
                </div>
                <div><h3 className="mb-4 font-bold text-slate-800">Sales by payment method</h3>{paymentTotals.length ? <div className="max-w-2xl space-y-4">{paymentTotals.map(([name, value]) => <Bar key={name} label={name} value={money(value)} max={Math.max(...paymentTotals.map((x) => x[1]))} />)}</div> : <Empty text="No sales found for this date range." />}</div>
                <p className="text-xs text-slate-400">Tax and discount values depend on the values saved with each POS order. If a field is not stored on an order, it will display as zero.</p>
              </div>
            )}

            {activeTab === "Orders" && (
              <div className="grid gap-6 lg:grid-cols-2">
                <div><h3 className="mb-4 font-bold text-slate-800">Orders by type</h3>{orderTypes.length ? <div className="space-y-4">{orderTypes.map(([name, value]) => <Bar key={name} label={name} value={value} suffix=" orders" max={Math.max(...orderTypes.map((x) => x[1]))} />)}</div> : <Empty text="No orders found." />}</div>
                <div><h3 className="mb-4 font-bold text-slate-800">Orders by status</h3>{statusTotals.length ? <div className="space-y-4">{statusTotals.map(([name, value]) => <Bar key={name} label={name} value={value} suffix=" orders" max={Math.max(...statusTotals.map((x) => x[1]))} />)}</div> : <Empty text="No order statuses found." />}</div>
              </div>
            )}

            {activeTab === "Products" && (
              <div><h3 className="mb-4 font-bold text-slate-800">Best-selling items</h3>{productTotals.length ? <div className="max-w-3xl space-y-4">{productTotals.slice(0, 10).map(([name, quantity]) => <Bar key={name} label={name} value={quantity} suffix=" sold" max={productTotals[0][1]} />)}</div> : <Empty text="No product sales found for this date range." />}<div className="mt-6 rounded-xl bg-stone-50 p-4 text-sm text-slate-500">Low-performing items are the items with the fewest recorded sales. Items with no sales are not included because the current order records do not contain a complete menu catalogue.</div></div>
            )}

            {activeTab === "Payments" && (
              <div><h3 className="mb-4 font-bold text-slate-800">Payment method breakdown</h3>{paymentTotals.length ? <div className="max-w-3xl space-y-4">{paymentTotals.map(([name, value]) => <div key={name} className="flex items-center justify-between rounded-xl border border-stone-100 p-4"><div className="flex items-center gap-3"><span className="rounded-lg bg-[#234B3E]/10 p-2 text-[#234B3E]"><CreditCard size={17} /></span><span className="font-semibold text-slate-700">{name}</span></div><span className="font-bold text-slate-800">{money(value)}</span></div>)}</div> : <Empty text="No payment records found." />}</div>
            )}

            {activeTab === "Inventory" && (
              <div className="space-y-5">
                <div className="grid gap-4 sm:grid-cols-3"><Metric label="Tracked stock items" value={inventory.items.length} /><Metric label="Current stock value" value={money(stockValue)} /><Metric label="Wastage quantity" value={wastage} /></div>
                <h3 className="font-bold text-slate-800">Stock movement summary</h3>
                {movementRows.length ? <div className="overflow-x-auto"><table className="w-full min-w-[650px] text-left"><thead className="bg-[#FAFAF8] text-xs uppercase text-slate-400"><tr><th className="px-4 py-3">Date</th><th className="px-4 py-3">Item</th><th className="px-4 py-3">Movement</th><th className="px-4 py-3">Quantity</th><th className="px-4 py-3">Note</th></tr></thead><tbody className="divide-y divide-stone-100">{movementRows.map((m) => <tr key={m.id}><td className="px-4 py-3 text-sm text-slate-500">{m.date}</td><td className="px-4 py-3 text-sm font-semibold text-slate-700">{m.itemName}</td><td className="px-4 py-3 text-sm text-slate-600">{m.type}</td><td className="px-4 py-3 text-sm text-slate-600">{m.quantity} {m.unit}</td><td className="px-4 py-3 text-sm text-slate-500">{m.note}</td></tr>)}</tbody></table></div> : <Empty text="No inventory movements found for this date range." />}
              </div>
            )}

            {activeTab === "Shifts" && (
              <div><h3 className="mb-2 font-bold text-slate-800">Cashier-wise sales summary</h3><p className="mb-4 text-xs text-slate-400">The current POS order model may not store cashier identity or shift opening/closing cash. Unassigned orders are grouped separately.</p>{cashierTotals.length ? <div className="overflow-x-auto"><table className="w-full min-w-[600px] text-left"><thead className="bg-[#FAFAF8] text-xs uppercase text-slate-400"><tr><th className="px-4 py-3">Cashier</th><th className="px-4 py-3">Orders</th><th className="px-4 py-3">Cash payments</th><th className="px-4 py-3">Sales total</th></tr></thead><tbody className="divide-y divide-stone-100">{cashierTotals.map(([name, data]) => <tr key={name}><td className="px-4 py-3 font-semibold text-slate-700">{name}</td><td className="px-4 py-3 text-sm text-slate-600">{data.orders}</td><td className="px-4 py-3 text-sm text-slate-600">{money(data.cash)}</td><td className="px-4 py-3 text-sm font-bold text-slate-800">{money(data.total)}</td></tr>)}</tbody></table></div> : <Empty text="No shift sales found." />}</div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

function Metric({ label, value }) {
  return <div className="rounded-xl border border-stone-200 bg-[#FAFAF8] p-4"><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</p><p className="mt-2 text-xl font-bold text-[#234B3E]">{value}</p></div>;
}
