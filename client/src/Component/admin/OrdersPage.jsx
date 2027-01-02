import { useEffect, useMemo, useRef, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { DEFAULT_DISH_IMAGE } from "../../utils/Constants";
import { formatPortionLabel } from "../../utils/orderPricing";
import { VegBadge } from "../SharedUI";
import OrderInvoiceModal from "./OrderInvoiceModal";

const STATUSES = ["All", "Placed", "Preparing", "Out for Delivery", "Delivered", "Cancelled"];
const ORDER_STATUS_OPTIONS = STATUSES.filter((status) => status !== "All").map((status) => ({ value: status, label: status }));
const DATE_FILTERS = ["Today", "Yesterday", "Older", "All Dates"];

const STATUS_STYLE = {
  Placed: {
    pill: "border-slate-200 bg-white text-slate-800 hover:border-slate-300",
    dot: "bg-slate-400",
    activeRow: "bg-slate-100/80 text-slate-900",
  },
  Preparing: {
    pill: "border-amber-200 bg-amber-50/80 text-amber-800 hover:border-amber-300",
    dot: "bg-amber-500",
    activeRow: "bg-amber-50 text-amber-900",
  },
  "Out for Delivery": {
    pill: "border-blue-200 bg-blue-50/80 text-blue-800 hover:border-blue-300",
    dot: "bg-blue-500",
    activeRow: "bg-blue-50 text-blue-900",
  },
  Delivered: {
    pill: "border-emerald-200 bg-emerald-50/80 text-emerald-800 hover:border-emerald-300",
    dot: "bg-emerald-500",
    activeRow: "bg-emerald-50 text-emerald-900",
  },
  Cancelled: {
    pill: "border-rose-200 bg-rose-50/80 text-rose-800 hover:border-rose-300",
    dot: "bg-rose-500",
    activeRow: "bg-rose-50 text-rose-900",
  },
};

const OrderStatusDropdown = ({ orderId, value, onChange, openUpward = false }) => {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const currentStyle = STATUS_STYLE[value] || STATUS_STYLE.Placed;

  useEffect(() => {
    if (!open) return undefined;
    const handlePointerDown = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={wrapRef} className="relative ml-auto w-full max-w-[144px] text-left">
      <button
        type="button"
        aria-label={`Order ${orderId} status`}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={`flex w-full cursor-pointer items-center justify-between gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-bold shadow-2xs transition ${currentStyle.pill}`}
      >
        <span className="flex min-w-0 items-center gap-1.5">
          <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${currentStyle.dot}`} />
          <span className="truncate">{value}</span>
        </span>
        <svg
          viewBox="0 0 20 20"
          fill="currentColor"
          className={`h-3.5 w-3.5 shrink-0 opacity-60 transition-transform duration-150 ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        >
          <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
        </svg>
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label={`Select status for order ${orderId}`}
          className={`absolute right-0 z-30 w-44 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl ring-1 ring-slate-900/5 ${
            openUpward ? "bottom-full mb-1.5" : "top-full mt-1.5"
          }`}
        >
          {ORDER_STATUS_OPTIONS.map((opt) => {
            const optStyle = STATUS_STYLE[opt.value] || STATUS_STYLE.Placed;
            const isSelected = opt.value === value;
            return (
              <li key={opt.value}>
                <button
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    setOpen(false);
                    if (opt.value !== value) onChange(opt.value);
                  }}
                  className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-semibold transition ${
                    isSelected ? optStyle.activeRow : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span className={`h-2 w-2 shrink-0 rounded-full ${optStyle.dot}`} />
                    <span>{opt.label}</span>
                  </span>
                  {isSelected && (
                    <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5 shrink-0" aria-hidden="true">
                      <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z" clipRule="evenodd" />
                    </svg>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

const getOrderDate = (order) => {
  const createdAt = order.createdAt ? new Date(order.createdAt) : null;
  if (createdAt && !Number.isNaN(createdAt.getTime())) return createdAt;
  const orderDate = order.date ? new Date(order.date) : null;
  return orderDate && !Number.isNaN(orderDate.getTime()) ? orderDate : null;
};

const getDateKey = (date) => {
  if (!date) return "";
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const getDateBucket = (order, todayKey, yesterdayKey) => {
  const key = getDateKey(getOrderDate(order));
  if (key === todayKey) return "Today";
  if (key === yesterdayKey) return "Yesterday";
  return "Older";
};

const formatOrderDate = (order) => {
  const date = getOrderDate(order);
  return date
    ? date.toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" })
    : order.date || "Date unavailable";
};

const AdminOrdersPage = (props) => {
  const context = useOutletContext() || {};
  const orders = props.orders || context.orders || [];
  const foods = props.foods || context.foods || [];
  const inquiries = props.inquiries || context.inquiries || [];
  const onUpdateStatus = props.onUpdateStatus || context.updateOrderStatus;

  const foodsById = useMemo(() => {
    const map = new Map();
    foods.forEach((f) => {
      if (f?.id !== undefined) map.set(String(f.id), f);
      if (f?._id !== undefined) map.set(String(f._id), f);
    });
    return map;
  }, [foods]);

  const [search, setSearch] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [selectedDate, setSelectedDate] = useState("All Dates");
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const [activeInvoiceOrder, setActiveInvoiceOrder] = useState(null);
  const [activeInvoiceMode, setActiveInvoiceMode] = useState("kot");

  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const todayKey = getDateKey(today);
  const yesterdayKey = getDateKey(yesterday);

  const matchesDateFilter = (order, filter = selectedDate) =>
    filter === "All Dates" || getDateBucket(order, todayKey, yesterdayKey) === filter;

  const filteredOrders = orders.filter((o) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      String(o.id).includes(q) ||
      (o.customerName && o.customerName.toLowerCase().includes(q)) ||
      (o.phone && o.phone.includes(q)) ||
      (o.address && o.address.toLowerCase().includes(q));

    const matchesStatus = selectedStatus === "All" || o.status === selectedStatus;
    return matchesSearch && matchesStatus && matchesDateFilter(o);
  }).sort((a, b) => (getOrderDate(b)?.getTime() || Number(b.id) || 0) - (getOrderDate(a)?.getTime() || Number(a.id) || 0));

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const visibleOrders = filteredOrders.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const fromIdx = filteredOrders.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const toIdx = Math.min(currentPage * pageSize, filteredOrders.length);
  const dateOptions = DATE_FILTERS.map((filter) => ({
    value: filter,
    label: filter === "All Dates" ? "All dates" : filter === "Older" ? "Older orders" : filter,
    count: filter === "All Dates"
      ? orders.length
      : orders.filter((order) => getDateBucket(order, todayKey, yesterdayKey) === filter).length,
  }));
  const statusOptions = STATUSES.map((status) => ({
    value: status,
    label: status === "All" ? "All" : status,
    count: orders.filter((order) => matchesDateFilter(order) && (status === "All" || order.status === status)).length,
  }));

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
      <div className="flex flex-col gap-4 border-b border-slate-100 pb-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-slate-900">Orders</h2>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-600">
              {filteredOrders.length} {filteredOrders.length === 1 ? "order" : "orders"}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">Recent orders first · Use the date filter to find a previous day</p>
        </div>

        <div className="grid w-full grid-cols-2 gap-2 sm:grid-cols-3 xl:w-[680px]">
          <label className="block text-[10px] font-bold text-slate-500">
            DATE
            <select
              value={selectedDate}
              onChange={(e) => { setSelectedDate(e.target.value); setPage(1); }}
              className={`mt-1 block w-full rounded-lg border px-2 py-1.5 text-[11px] sm:px-3 sm:py-2 sm:text-xs font-semibold text-slate-800 outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-600/10 cursor-pointer ${
                selectedDate !== "All Dates" ? "border-red-300 bg-red-50/50" : "border-slate-200 bg-white"
              }`}
            >
              {dateOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label} ({opt.count})
                </option>
              ))}
            </select>
          </label>

          <label className="block text-[10px] font-bold text-slate-500">
            STATUS
            <select
              value={selectedStatus}
              onChange={(e) => { setSelectedStatus(e.target.value); setPage(1); }}
              className={`mt-1 block w-full rounded-lg border px-2 py-1.5 text-[11px] sm:px-3 sm:py-2 sm:text-xs font-semibold text-slate-800 outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-600/10 cursor-pointer ${
                selectedStatus !== "All" ? "border-red-300 bg-red-50/50" : "border-slate-200 bg-white"
              }`}
            >
              {statusOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label} ({opt.count})
                </option>
              ))}
            </select>
          </label>

          <label className="col-span-2 sm:col-span-1 block text-[10px] font-bold text-slate-500">
            SEARCH
            <input
              type="search"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="ID, customer, phone..."
              className="mt-1 block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-red-600 focus:ring-2 focus:ring-red-600/10"
            />
          </label>
        </div>
      </div>

      {filteredOrders.length === 0 ? (
        <div className="py-12 text-center space-y-2.5">
          <p className="text-xs text-slate-500">
            {selectedDate === "Today" && orders.length > 0 && !search && selectedStatus === "All"
              ? "No orders have been placed today yet."
              : "No orders found for these filters."}
          </p>
          {(selectedDate !== "All Dates" || selectedStatus !== "All" || search.trim() !== "") && orders.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setSelectedDate("All Dates");
                setSelectedStatus("All");
                setSearch("");
                setPage(1);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100 transition cursor-pointer"
            >
              Reset filters (show all {orders.length} orders)
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="space-y-3 md:hidden">
            {visibleOrders.map((o, rowIdx) => {
              const dateBucket = getDateBucket(o, todayKey, yesterdayKey);
              return (
                <div key={o.id} className="rounded-xl border border-slate-200 bg-slate-50/40 p-3.5 space-y-2.5">
                  <div className="space-y-2 border-b border-slate-100 pb-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <a
                        href={`/orders/${o.id}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-md border border-red-200 bg-red-50 px-2 py-0.5 font-mono text-[10px] font-bold text-red-800"
                      >
                        <span>#{o.id}</span>
                      </a>
                      <span className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                        dateBucket === "Today"
                          ? "border-red-200 bg-red-50 text-red-800"
                          : dateBucket === "Yesterday"
                            ? "border-amber-200 bg-amber-50 text-amber-800"
                            : "border-slate-200 bg-slate-100 text-slate-600"
                      }`}>
                        {dateBucket === "Older" && getOrderDate(o)
                          ? getOrderDate(o).toLocaleDateString("en-IN", { day: "numeric", month: "short" })
                          : dateBucket}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <p className="whitespace-nowrap text-[11px] text-slate-400">{formatOrderDate(o)}</p>
                      <div className="shrink-0">
                        <OrderStatusDropdown
                          orderId={o.id}
                          value={o.status}
                          openUpward={visibleOrders.length > 2 && rowIdx >= visibleOrders.length - 2}
                          onChange={(nextStatus) => onUpdateStatus(o.id, nextStatus)}
                        />
                      </div>
                    </div>
                    {o.status === "Cancelled" && (o.cancelledBy || o.cancelReason) && (
                      <div className="rounded-lg border border-rose-200 bg-rose-50/70 px-2.5 py-1.5 text-[11px] text-rose-800">
                        {o.cancelledBy && (
                          <span className="font-semibold">
                            Cancelled by {o.cancelledBy === "user" ? "Customer" : o.cancelledBy === "admin" ? "Admin" : o.cancelledBy}
                          </span>
                        )}
                        {o.cancelledBy && o.cancelReason && <span className="mx-1 text-rose-400">•</span>}
                        {o.cancelReason && <span className="text-rose-700">{o.cancelReason}</span>}
                      </div>
                    )}
                  </div>

                  <div className="text-xs">
                    <div className="flex flex-wrap items-center gap-x-2">
                      <p className="font-bold text-slate-900">{o.customerName}</p>
                      <span className="text-[11px] text-slate-500 font-mono">+91 {o.phone}</span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-600 leading-relaxed [overflow-wrap:anywhere]">{o.address}</p>
                  </div>

                  <div className="space-y-1.5 border-t border-slate-100 pt-2">
                    {(o.items || []).map((it, idx) => {
                      const catalogDish = foodsById.get(String(it.id));
                      const itemImg = it.image || catalogDish?.image || DEFAULT_DISH_IMAGE;
                      const itemName = it.name || it.title || catalogDish?.name || "Dish";
                      const isVeg = (it.dietary ?? catalogDish?.dietary) !== "Non-Veg" && (it.isVeg ?? catalogDish?.isVeg) !== false;
                      return (
                        <div key={idx} className="flex items-center gap-2 text-[11px]">
                          <img src={itemImg} alt={itemName} loading="lazy" className="h-8 w-8 shrink-0 rounded-lg border border-slate-200 object-cover" />
                          <VegBadge isVeg={isVeg} className="inline-flex shrink-0" />
                          <span className="min-w-0 flex-1 truncate font-semibold text-slate-800">{itemName}</span>
                          <span className="shrink-0 text-[10px] font-bold text-slate-500 bg-white border border-slate-200 px-1.5 py-0.5 rounded">x{it.quantity || 1}</span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                    <div>
                      <p className="text-sm font-black text-slate-900">₹{o.total}</p>
                      <p className="text-[10px] text-slate-400">{o.payment}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => { setActiveInvoiceMode("bill"); setActiveInvoiceOrder(o); }}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-red-400 hover:bg-red-50 hover:text-red-800"
                    >
                      <span>Bill / KOT</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[700px]">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 font-bold uppercase text-[10px]">
                <th className="pb-3 min-w-[130px]">Order & Date</th>
                <th className="pb-3 min-w-[210px]">Customer & Delivery Address</th>
                <th className="pb-3 min-w-[260px]">Ordered Items</th>
                <th className="pb-3 min-w-[110px]">Total & Payment</th>
                <th className="pb-3 text-right min-w-[150px] pr-2">Update Live Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visibleOrders.map((o, rowIdx) => {
                const unresolvedIssue = (inquiries || []).find(
                  (i) => String(i.orderId) === String(o.id) && !i.isResolved
                );
                const dateBucket = getDateBucket(o, todayKey, yesterdayKey);

                return (
                  <tr key={o.id} className="text-slate-700 hover:bg-slate-50/50 transition">
                    <td className="py-3.5 align-top">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <a
                          href={`/orders/${o.id}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-md border border-red-200 bg-red-50 px-2 py-1 font-mono text-[10px] font-bold text-red-800 transition hover:border-red-300 hover:bg-red-100"
                          title="View live order details"
                        >
                          <span>#{o.id}</span>
                          <svg className="h-3 w-3 shrink-0" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                            <path d="M6 3h7v7M13 3 6.5 9.5M11 9v4H3V5h4" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </a>
                        <span className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-bold ${
 dateBucket === "Today"
 ? "border-red-200 bg-red-50 text-red-800"
 : dateBucket === "Yesterday"
 ? "border-amber-200 bg-amber-50 text-amber-800"
 : "border-slate-200 bg-slate-100 text-slate-600"
 }`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${
 dateBucket === "Today" ? "bg-red-600" : dateBucket === "Yesterday" ? "bg-amber-600" : "bg-slate-500"
 }`} />
                          {dateBucket === "Older" && getOrderDate(o)
                            ? getOrderDate(o).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
                            : dateBucket}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">{formatOrderDate(o)}</p>
                      {unresolvedIssue && (
                        <div className="mt-1.5">
                          <a
                            href="/admin/inquiries"
                            className="inline-flex items-center gap-1 rounded-md bg-rose-50 border border-rose-300 px-2 py-0.5 text-[10px] font-bold text-rose-800 hover:bg-rose-100 transition"
                            title={`Customer help requested: ${unresolvedIssue.message}`}
                          >
                            <span className="h-1.5 w-1.5 rounded-full bg-rose-600" />
                            <span>Help Requested</span>
                          </a>
                        </div>
                      )}
                    </td>
                  <td className="py-3.5 align-top max-w-[280px]">
                    <p className="font-bold text-slate-900">{o.customerName}</p>
                    <p className="text-[11px] text-slate-500 font-mono">+91 {o.phone}</p>
                    <p className="text-[11px] text-slate-700 mt-1 leading-relaxed break-words font-medium">
                      {o.address}
                    </p>
                  </td>
                  <td className="py-3.5 align-top">
                    <ul className="space-y-2 text-[11px]">
                      {o.items?.map((it, idx) => {
                        const catalogDish = foodsById.get(String(it.id));
                        const itemImg = it.image || catalogDish?.image || DEFAULT_DISH_IMAGE;
                        const itemName = it.name || it.title || catalogDish?.name || "Dish";
                        const isVeg = (it.dietary ?? catalogDish?.dietary) !== "Non-Veg" && (it.isVeg ?? catalogDish?.isVeg) !== false;
                        return (
                          <li key={idx} className="flex items-center gap-2.5">
                            <a
                              href={it.id ? `/restaurant/${it.id}` : "/menu"}
                              target="_blank"
                              rel="noreferrer"
                              title={`View ${itemName}`}
                              className="h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100 block"
                            >
                              <img
                                src={itemImg}
                                alt={itemName}
                                loading="lazy"
                                className="h-full w-full object-cover"
                                onError={(e) => {
                                  e.currentTarget.onerror = null;
                                  e.currentTarget.src = DEFAULT_DISH_IMAGE;
                                }}
                              />
                            </a>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5 min-w-0">
                                <VegBadge isVeg={isVeg} className="inline-flex shrink-0" />
                                <span className="font-semibold text-slate-800 leading-snug line-clamp-1" title={itemName}>
                                  {itemName}
                                </span>
                              </div>
                              <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                                {it.portionSize && (
                                  <span className="inline-flex items-center rounded border border-amber-200 bg-amber-50 px-1.5 py-0.2 text-[9px] font-bold text-amber-800">
                                    {formatPortionLabel(it.portionSize, it)}
                                  </span>
                                )}
                                <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-1.5 rounded">
                                  x{it.quantity || 1}
                                </span>
                              </div>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </td>
                  <td className="py-3.5 align-top">
                    <p className="font-black text-slate-900 text-sm">₹{o.total}</p>
                    <p className="text-[10px] text-slate-400">{o.payment}</p>
                  </td>
                  <td className="py-3.5 align-top text-right space-y-1.5">
                    <OrderStatusDropdown
                      orderId={o.id}
                      value={o.status}
                      openUpward={visibleOrders.length > 2 && rowIdx >= visibleOrders.length - 2}
                      onChange={(nextStatus) => onUpdateStatus(o.id, nextStatus)}
                    />

                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => { setActiveInvoiceMode("bill"); setActiveInvoiceOrder(o); }}
                        className="w-full max-w-[140px] inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:border-red-400 hover:bg-red-50 px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:text-red-800 transition cursor-pointer group"
                        title="View and print customer bill or kitchen order ticket (KOT)"
                      >
                        <svg
                          className="h-3.5 w-3.5 text-slate-400 group-hover:text-red-600 transition"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                        </svg>
                        <span>Bill / KOT</span>
                      </button>
                    </div>
                    {o.status === "Cancelled" && (o.cancelledBy || o.cancelReason) && (
                      <p className="ml-auto max-w-[160px] text-[10px] leading-snug text-rose-700">
                        <span className="font-bold">
                          {o.cancelledBy === "admin" ? "By Kitchen" : "By Customer"}
                        </span>
                        {o.cancelReason &&
                          o.cancelReason !== "Cancelled by customer" &&
                          o.cancelReason !== "Cancelled by kitchen" &&
                          `: ${o.cancelReason}`}
                      </p>
                    )}
                  </td>
                </tr>
              );
            })}
            </tbody>
          </table>
        </div>
        </>
      )}

      {filteredOrders.length > 0 && (
        <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[11px] font-medium text-slate-500">
            Showing <span className="font-bold text-slate-700">{fromIdx}–{toIdx}</span> of {filteredOrders.length} orders
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>
              <span className="min-w-[76px] rounded-lg bg-slate-50 px-2.5 py-1.5 text-center text-[11px] font-bold text-slate-600">
                Page {currentPage} of {totalPages}
              </span>
              <button
                type="button"
                onClick={() => setPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}

      {activeInvoiceOrder && (
        <OrderInvoiceModal
          order={activeInvoiceOrder}
          initialMode={activeInvoiceMode}
          onClose={() => setActiveInvoiceOrder(null)}
        />
      )}
    </div>
  );
};

export default AdminOrdersPage;
