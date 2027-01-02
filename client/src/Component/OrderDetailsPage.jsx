import { useEffect, useState, useContext } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { cancelOrder } from "../utils/ordersSlice";
import { API_BASE_URL } from "../utils/Constants";
import { authFetch } from "../utils/authClient";
import UserContext from "./Usercontext";
import { getSavedOrderPricing, formatPortionLabel } from "../utils/orderPricing";
import { readArrayStorage } from "../utils/storage";
import { getOrderStatusMeta, VegBadge } from "./SharedUI";
import OrderInvoiceModal from "./admin/OrderInvoiceModal";

const TIMELINE_STEPS = [
  { key: "Placed", title: "Placed", desc: "Received by kitchen" },
  { key: "Preparing", title: "Preparing", desc: "Chef preparing your meal" },
  { key: "Out for Delivery", title: "Out for delivery", desc: "Rider heading to you" },
  { key: "Delivered", title: "Delivered", desc: "Delivered to your door" },
];

const ACTIVE_STATUSES = new Set(["placed", "preparing", "out for delivery"]);
const STEP_NUMBERS = { placed: 1, preparing: 2, "out for delivery": 3, delivered: 4 };
const STATUS_HEADINGS = {
  placed: "Order Confirmed",
  preparing: "Order Preparing",
  "out for delivery": "Order Out for Delivery",
  delivered: "Order Delivered",
  cancelled: "Order Cancelled",
};
const LIVE_POLL_MS = 10_000;

const normalizeStatus = (status) => String(status || "Placed").trim().toLowerCase();

const CANCEL_REASONS = [
  "Ordered by mistake",
  "Changed my mind",
  "Want to modify items or address",
  "Delivery taking too long",
  "Other",
];

const getStatusMessage = (order) => {
  const eta = order.estDelivery || "25–30 mins";
  const cancelledText =
    order.cancelledBy === "admin"
      ? "Cancelled by Food Ninja Kitchen."
      : order.cancelledBy === "customer"
        ? "Cancelled by you."
        : "This order was cancelled.";
  const messages = {
    preparing: `Food Ninja Kitchen is preparing your order. Arriving in ${eta}.`,
    "out for delivery": `Your order is on the way. Arriving in ${eta}.`,
    delivered: "Food Ninja Express delivered your food. Enjoy your meal!",
    cancelled: cancelledText,
  };
  return (
    messages[normalizeStatus(order.status)] ||
    `Food Ninja Kitchen has received your order. Arriving in ${eta}.`
  );
};

const fetchOrderById = async (orderId) => {
  const res = await authFetch(`${API_BASE_URL}/orders/${orderId}`);
  if (!res.ok) return null;
  const data = await res.json();
  return data.order || null;
};

const InfoRow = ({ label, value, valueClass = "font-semibold text-slate-800" }) => (
  <div className="flex justify-between gap-3">
    <span>{label}</span>
    <span className={`text-right ${valueClass}`}>{value}</span>
  </div>
);

const OrderDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useContext(UserContext);

  const localOrders = useSelector((store) => store.orders.list);
  const [order, setOrder] = useState(() => {
    const match = localOrders.find((o) => String(o.id) === String(id));
    return match || readArrayStorage("orders").find((o) => String(o.id) === String(id)) || null;
  });
  const [loading, setLoading] = useState(!order);
  const [cancelling, setCancelling] = useState(false);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState(CANCEL_REASONS[0]);
  const [customCancelReason, setCustomCancelReason] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);

  const isLive = Boolean(order && ACTIVE_STATUSES.has(normalizeStatus(order.status)));

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const fetched = await fetchOrderById(id);
        if (active && fetched) {
          setOrder(fetched);
          setLastUpdated(new Date());
          setLoading(false);
          return;
        }
      } catch {}

      if (active) {
        const fallback = localOrders.find((o) => String(o.id) === String(id));
        if (fallback && user && fallback.userEmail === user.email) {
          setOrder(fallback);
        }
        setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [id, user?.email]);

  // Poll every 10s while the order is active; skip updates when tab is hidden.
  useEffect(() => {
    if (!isLive || !id) return undefined;
    let active = true;

    const refresh = async () => {
      if (document.hidden) return;
      try {
        const fetched = await fetchOrderById(id);
        if (active && fetched) {
          setOrder(fetched);
          setLastUpdated(new Date());
        }
      } catch {}
    };

    const timer = setInterval(refresh, LIVE_POLL_MS);
    const onVisibility = () => {
      if (!document.hidden) refresh();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      active = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [id, isLive]);

  const handleConfirmCancel = async () => {
    if (!order || order.status !== "Placed") return;
    const finalReason =
      cancelReason === "Other"
        ? (customCancelReason.trim() || "Cancelled by customer")
        : cancelReason;

    try {
      setCancelling(true);
      const res = await authFetch(`${API_BASE_URL}/orders/${order.id}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "Cancelled", cancelReason: finalReason }),
      });
      if (!res.ok) return;
      const data = await res.json().catch(() => ({}));
      dispatch(cancelOrder(order.id));
      setOrder((prev) =>
        data.order
          ? data.order
          : prev
            ? {
                ...prev,
                status: "Cancelled",
                cancelledBy: "customer",
                cancelReason: finalReason,
                paymentStatus: prev.paymentStatus === "Paid" ? "Refund Initiated" : "Cancelled",
              }
            : null
      );
      setCancelModalOpen(false);
    } catch {
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <section className="min-h-[80vh] bg-slate-50 px-4 py-8">
        <div className="mx-auto max-w-5xl animate-pulse space-y-4">
          <div className="h-6 w-36 rounded bg-slate-200" />
          <div className="h-32 rounded-2xl border border-slate-200 bg-white" />
          <div className="grid gap-6 lg:grid-cols-[1.55fr_1fr]">
            <div className="h-96 rounded-2xl border border-slate-200 bg-white" />
            <div className="h-64 rounded-2xl border border-slate-200 bg-white" />
          </div>
        </div>
      </section>
    );
  }

  if (!order) {
    return (
      <section className="flex min-h-[70vh] items-center justify-center bg-slate-50 px-4">
        <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-5 sm:p-8 text-center">
          <h1 className="text-xl font-bold text-slate-900">Order Not Found</h1>
          <p className="mt-2 text-xs text-slate-500">
            We could not find order #{id}. It may have been placed in another session or removed.
          </p>
          <Link
            to="/orders"
            className="mt-5 inline-block rounded-xl bg-red-600 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-red-700"
          >
            ← Back to My Orders
          </Link>
        </div>
      </section>
    );
  }

  const key = normalizeStatus(order.status);
  const isCancelled = key === "cancelled";
  const isDelivered = key === "delivered";
  const stepNum = STEP_NUMBERS[key] || 1;
  const statusInfo = getOrderStatusMeta(order.status);
  const pricing = getSavedOrderPricing(order);
  const isOnline = String(order.payment || "").toLowerCase().includes("online");
  const isDemo =
    String(order.paymentMethod || "").toLowerCase().includes("demo") ||
    String(order.razorpayPaymentId || "").startsWith("pay_demo_");
  const paymentStatus = isCancelled
    ? (isOnline ? "Refund Initiated" : "Cancelled (No Charge)")
    : isDelivered
      ? "Paid"
      : order.paymentStatus || (isOnline ? "Paid" : "Pay on Delivery");

  return (
    <section className="min-h-[85vh] bg-slate-50 px-4 pb-8 sm:pb-12 pt-5 sm:pt-6">
      <div className="mx-auto max-w-5xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={() => navigate("/orders")}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 transition hover:text-slate-900"
          >
            <span>←</span>
            <span>Back to All Orders</span>
          </button>

          <button
            type="button"
            onClick={() => setShowInvoiceModal(true)}
            className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <svg className="h-3.5 w-3.5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
              />
            </svg>
            <span>Print Invoice</span>
          </button>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-xl font-bold text-slate-900">
                  {STATUS_HEADINGS[key] || "Order Confirmed"}
                </h1>
                <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusInfo.badge}`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${statusInfo.dot}`} />
                  <span>{statusInfo.label}</span>
                </span>
                {isLive && (
                  <span
                    title="Automatically refreshes status every 10 seconds"
                    className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-[10px] font-bold text-red-700"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-red-500" aria-hidden="true" />
                    <span>Live Tracking</span>
                  </span>
                )}
              </div>

              <p className="mt-1 text-xs text-slate-500">{getStatusMessage(order)}</p>
              {isCancelled && (order.cancelledBy || order.cancelReason) && (
                <div className="mt-2 inline-flex flex-wrap items-center gap-2 rounded-xl border border-rose-200 bg-rose-50/70 px-3 py-1.5 text-[11px] text-rose-900">
                  <span className="font-bold">
                    {order.cancelledBy === "admin" ? "Cancelled by Kitchen" : "Cancelled by You"}
                  </span>
                  {order.cancelReason &&
                    order.cancelReason !== "Cancelled by customer" &&
                    order.cancelReason !== "Cancelled by kitchen" && (
                      <>
                        <span className="text-rose-300">•</span>
                        <span>Reason: {order.cancelReason}</span>
                      </>
                    )}
                </div>
              )}
              {isLive && (
                <p className="mt-1 text-[10px] font-medium text-slate-400">
                  Auto-updates every 10s
                  {lastUpdated
                    ? ` • Last checked ${lastUpdated.toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit",
                      })}`
                    : ""}
                </p>
              )}
            </div>

            <div className="shrink-0 text-left sm:text-right">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Order ID</p>
              <p className="font-mono text-sm font-bold text-slate-800">#{order.id}</p>
            </div>
          </div>

          {!isCancelled && (
            <div className="mt-5 pt-1">
              <div className="relative">
                <div className="absolute left-6 right-6 top-4 z-0 h-1 bg-slate-100" />
                <div
                  className="absolute left-6 top-4 z-0 h-1 bg-red-600 transition-all duration-500"
                  style={{ width: `calc(${((stepNum - 1) / 3) * 100}% - 3rem)` }}
                />

                <div className="relative z-10 flex justify-between">
                  {TIMELINE_STEPS.map((step, idx) => {
                    const num = idx + 1;
                    const done = num <= stepNum;
                    const current = num === stepNum;
                    return (
                      <div key={step.key} className="flex max-w-[80px] flex-col items-center text-center sm:max-w-[120px]">
                        <div
                          className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-all ${
                            done
                              ? "bg-red-600 text-white"
                              : "border-2 border-slate-200 bg-white text-slate-400"
                          }`}
                        >
                          {done ? "✓" : num}
                        </div>
                        <p
                          className={`mt-2 text-xs font-semibold ${
                            current ? "font-bold text-red-700" : done ? "text-slate-800" : "text-slate-400"
                          }`}
                        >
                          {step.title}
                        </p>
                        <p className="mt-0.5 hidden text-[10px] leading-tight text-slate-400 sm:block">
                          {step.desc}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="grid items-start gap-5 lg:grid-cols-[1.55fr_1fr]">
          <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <div>
              <h3 className="pb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                Items Ordered ({order.items?.length || 0})
              </h3>
              <div className="divide-y divide-slate-100">
                {(order.items || []).map((item, idx) => {
                  const price = item.price || item.caloriesPerServing || 0;
                  const qty = item.quantity || 1;
                  const isVeg = item.isVeg !== false && item.dietary !== "Non-Veg";
                  return (
                    <div key={idx} className="flex items-center justify-between gap-3 py-3">
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        {item.image && (item.id || item._id ? (
                          <Link to={`/restaurant/${item.id || item._id}`} className="shrink-0">
                            <img
                              src={item.image}
                              alt={item.name || item.title}
                              onError={(e) => {
                                e.target.style.display = "none";
                              }}
                              className="h-12 w-12 rounded-xl border border-slate-200 bg-slate-100 object-cover transition hover:opacity-85"
                            />
                          </Link>
                        ) : (
                          <img
                            src={item.image}
                            alt={item.name || item.title}
                            onError={(e) => {
                              e.target.style.display = "none";
                            }}
                            className="h-12 w-12 shrink-0 rounded-xl border border-slate-200 bg-slate-100 object-cover"
                          />
                        ))}

                        <div className="min-w-0 flex-1">
                          {item.id || item._id ? (
                            <Link
                              to={`/restaurant/${item.id || item._id}`}
                              className="block text-xs sm:text-sm font-semibold leading-snug text-slate-800 hover:text-red-700 transition line-clamp-2"
                            >
                              {item.name || item.title}
                            </Link>
                          ) : (
                            <h4 className="text-xs sm:text-sm font-semibold leading-snug text-slate-800 line-clamp-2">{item.name || item.title}</h4>
                          )}
                          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                            <VegBadge isVeg={isVeg} className="inline-flex shrink-0" />
                            <p className="text-[11px] sm:text-xs font-medium text-slate-500 tabular-nums">
                              {qty} × ₹{price}
                            </p>
                            {item.portionSize && (
                              <span className="text-[11px] sm:text-xs text-red-700">{formatPortionLabel(item.portionSize, item)}</span>
                            )}
                            {isDelivered && (
                              <Link
                                to={`/restaurant/${item.id || item._id}#customer-reviews`}
                                className="inline-flex items-center gap-1 rounded-md border border-red-200 bg-red-50 px-2 py-0.5 text-[10px] font-bold text-red-800 transition hover:bg-red-100"
                              >
                                Rate & Review
                              </Link>
                            )}
                          </div>
                        </div>
                      </div>

                      <span className="shrink-0 text-xs sm:text-sm font-bold text-slate-900 tabular-nums">₹{price * qty}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-slate-100 pt-4">
              <h3 className="pb-3 text-xs font-bold uppercase tracking-wider text-slate-400">Bill Details</h3>
              <div className="space-y-2 text-xs text-slate-600">
                <InfoRow label="Item Total" value={`₹${pricing.subtotal}`} />
                <InfoRow
                  label="Delivery Fee"
                  value={pricing.deliveryFee === 0 ? "FREE" : `₹${pricing.deliveryFee}`}
                />
                {pricing.hasCompleteBreakdown ? (
                  <>
                    <InfoRow label="Packaging / Handling" value={`₹${pricing.packagingFee}`} />
                    <InfoRow label={`GST (${pricing.taxRate}%)`} value={`₹${pricing.taxes}`} />
                    {pricing.discountAmount > 0 && (
                      <InfoRow
                        label="Discount"
                        value={`−₹${pricing.discountAmount}`}
                        valueClass="font-semibold text-emerald-700"
                      />
                    )}
                  </>
                ) : (
                  <p className="rounded-lg bg-amber-50 px-2.5 py-2 text-[10px] leading-relaxed text-amber-800">
                    Fee details were not saved with this older order.
                  </p>
                )}

                <div className="flex justify-between border-t border-slate-200 pt-3 text-sm font-bold text-slate-900">
                  <span>Grand Total</span>
                  <span className="text-base tabular-nums">₹{pricing.grandTotal}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
                <svg className="h-4 w-4 shrink-0 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                  />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <h3 className="text-sm font-bold text-slate-900">Delivery Address</h3>
              </div>
              <div className="space-y-1 text-xs">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <p className="text-sm font-bold text-slate-900">{order.customerName}</p>
                  <span className="text-slate-300">•</span>
                  <p className="font-mono text-slate-500">+91 {order.phone}</p>
                </div>
                <p className="pt-0.5 font-medium leading-relaxed text-slate-600 [overflow-wrap:anywhere]">{order.address}</p>
              </div>
            </div>

            <div className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5">
                <svg className="h-4 w-4 shrink-0 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
                <h3 className="text-sm font-bold text-slate-900">Order Summary</h3>
              </div>
              <div className="space-y-2 text-xs text-slate-400">
                <InfoRow label="Order ID:" value={`#${order.id}`} valueClass="font-mono font-bold text-slate-800" />
                <InfoRow label="Date Placed:" value={order.date} valueClass="font-medium text-slate-700" />
                <InfoRow label="Delivery Partner:" value="Food Ninja Express" valueClass="font-medium text-slate-700" />
              </div>
            </div>

            <div className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                <h3 className="text-sm font-bold text-slate-900">Payment Details</h3>
                {isDemo && (
                  <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[9px] font-bold uppercase text-amber-800">
                    Demo / Test
                  </span>
                )}
              </div>
              <div className="space-y-2 text-xs text-slate-600">
                <InfoRow label="Mode" value={order.payment || "Cash on Delivery"} />
                <InfoRow
                  label="Status"
                  value={isDemo ? "Paid (Demo/Test)" : paymentStatus}
                />
                {isOnline ? (
                  <>
                    <InfoRow
                      label="Method"
                      value={isDemo ? "Demo/Test" : order.paymentMethod || "Not provided by gateway"}
                      valueClass="font-semibold capitalize text-slate-800"
                    />
                    <div className="border-t border-slate-100 pt-2">
                      <p className="text-[10px] text-slate-400">Payment ID</p>
                      <p className="mt-0.5 break-all font-mono text-[10px] font-semibold text-slate-800">
                        {order.razorpayPaymentId || "Not available"}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400">Gateway Order ID</p>
                      <p className="mt-0.5 break-all font-mono text-[10px] font-semibold text-slate-800">
                        {order.razorpayOrderId || "Not available"}
                      </p>
                    </div>
                  </>
                ) : isDelivered ? (
                  <p className="rounded-lg bg-emerald-50 px-3 py-2 font-semibold text-emerald-800">
                    Paid ₹{pricing.grandTotal} on delivery
                  </p>
                ) : !isCancelled ? (
                  <p className="rounded-lg bg-amber-50 px-3 py-2 font-semibold text-amber-900">
                    Collect ₹{pricing.grandTotal} on delivery
                  </p>
                ) : null}
              </div>
            </div>

            {(order.status === "Placed" || isDelivered) && (
              <div className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
                {order.status === "Placed" && (
                  <button
                    type="button"
                    onClick={() => setCancelModalOpen(true)}
                    disabled={cancelling}
                    className="w-full cursor-pointer rounded-xl border border-rose-300 bg-white py-2.5 text-xs font-bold text-rose-700 transition hover:bg-rose-50 active:scale-95 disabled:opacity-50"
                  >
                    {cancelling ? "Cancelling Order..." : "Cancel Order"}
                  </button>
                )}

                {isDelivered && (
                  <Link
                    to="/menu"
                    className="block w-full rounded-xl bg-red-600 py-2.5 text-center text-xs font-bold text-white transition hover:bg-red-700 active:scale-95"
                  >
                    Reorder Food
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
      {cancelModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          onClick={() => !cancelling && setCancelModalOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-bold text-slate-900">Cancel this order?</h3>
            <p className="mt-1 text-xs text-slate-500">Please tell us why you&apos;re cancelling:</p>

            <div className="mt-3 space-y-2">
              {CANCEL_REASONS.map((reason) => (
                <button
                  key={reason}
                  type="button"
                  onClick={() => setCancelReason(reason)}
                  className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${
                    cancelReason === reason
                      ? "border-[#E23744] bg-red-50/50 text-slate-900"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <span className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${cancelReason === reason ? "border-[#E23744]" : "border-slate-300"}`}>
                    {cancelReason === reason && <span className="h-2 w-2 rounded-full bg-[#E23744]" />}
                  </span>
                  <span>{reason}</span>
                </button>
              ))}

              {cancelReason === "Other" && (
                <input
                  type="text"
                  maxLength={200}
                  value={customCancelReason}
                  onChange={(e) => setCustomCancelReason(e.target.value)}
                  placeholder="Write your reason..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 outline-none focus:border-[#E23744]"
                />
              )}
            </div>

            <div className="mt-4 flex items-center gap-2">
              <button
                type="button"
                disabled={cancelling}
                onClick={() => setCancelModalOpen(false)}
                className="flex-1 cursor-pointer rounded-xl border border-slate-200 bg-white py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Keep Order
              </button>
              <button
                type="button"
                disabled={cancelling}
                onClick={handleConfirmCancel}
                className="flex-1 cursor-pointer rounded-xl bg-[#E23744] py-2 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {cancelling ? "Cancelling..." : "Confirm Cancel"}
              </button>
            </div>
          </div>
        </div>
      )}

      {showInvoiceModal && (
        <OrderInvoiceModal
          order={order}
          initialMode="bill"
          customerOnly
          onClose={() => setShowInvoiceModal(false)}
        />
      )}
    </section>
  );
};

export default OrderDetailsPage;
