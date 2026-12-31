import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { API_BASE_URL } from "../utils/Constants";
import { authFetch } from "../utils/authClient";
import { getSavedOrderPricing } from "../utils/orderPricing";
import { readArrayStorage } from "../utils/storage";

const OrderConfirmationView = ({ order, supportPhone }) => {
  const pricing = getSavedOrderPricing(order);
  const isOnlinePayment = String(order.payment || "").toLowerCase().includes("online");
  const isDemoPayment = String(order.paymentMethod || "").toLowerCase().includes("demo")
    || String(order.razorpayPaymentId || "").startsWith("pay_demo_");
  const paymentStatus = order.paymentStatus || (isOnlinePayment ? "Paid" : "Pending");
  const orderDate = order.date ? new Date(order.date) : new Date();
  const orderTime = Number.isNaN(orderDate.getTime())
    ? "Just now"
    : orderDate.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true });
  const progressSteps = [
    { label: "Placed", key: "placed" },
    { label: "Preparing", key: "preparing" },
    { label: "Out for delivery", key: "out for delivery" },
    { label: "Delivered", key: "delivered" },
  ];
  const status = order.status || "Placed";
  const statusKey = String(status).toLowerCase();
  const isCancelled = statusKey === "cancelled";
  const statusIndex = Math.max(0, progressSteps.findIndex((step) => step.key === statusKey));
  const progressWidth = isCancelled ? 0 : (statusIndex / (progressSteps.length - 1)) * 76;
  const displayMethod = isDemoPayment
    ? "Demo / Test payment"
    : (order.paymentMethod || "Not provided by gateway").replace(/\b\w/g, (letter) => letter.toUpperCase());

  const items = Array.isArray(order.items) ? order.items : [];
  const totalQty = items.reduce((sum, it) => sum + (Number(it.quantity) || 1), 0);

  return (
    <section className="min-h-[75vh] bg-[#fafafa] px-4 py-6 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-3xl overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm">
        {/* Celebratory Bistro Crimson Header */}
        <header className="flex flex-col gap-4 border-b border-red-100/80 bg-gradient-to-r from-[#fff5f6] via-white to-rose-50/40 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7 sm:py-6">
          <div className="flex min-w-0 items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#E23744] text-white shadow-md shadow-red-500/20 ring-4 ring-red-100">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.8">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-white px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#E23744]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#E23744]" />
                Order Confirmed
              </span>
              <h1 className="mt-1 truncate text-xl font-black tracking-tight text-slate-900 sm:text-2xl">
                Thank you, {order.customerName || "Foodie"}!
              </h1>
              <p className="mt-0.5 text-xs text-slate-500">
                Your kitchen order is confirmed and being prepared fresh.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 rounded-2xl border border-red-100 bg-white px-4 py-3 shadow-xs sm:shrink-0">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Order ID</p>
              <p className="truncate font-mono text-xs font-bold text-slate-900">#{order.id}</p>
            </div>
            <div className="border-l border-slate-100 pl-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Est. Delivery</p>
              <p className="text-xs font-bold text-[#E23744]">{order.estDelivery || "25–30 mins"}</p>
            </div>
          </div>
        </header>

        <div className="space-y-4 p-5 sm:p-7">
          {/* Live Kitchen Progress Stepper */}
          <section className="rounded-2xl border border-slate-200/80 bg-slate-50/40 p-4 sm:p-5">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-extrabold text-slate-900">Live Kitchen Status</h2>
                <p className="text-[11px] text-slate-500">Real-time progress from our kitchen to your doorstep</p>
              </div>
              <span
                className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-bold ${
                  isCancelled
                    ? "border border-rose-200 bg-rose-50 text-rose-700"
                    : "border border-red-200 bg-[#fff5f6] text-[#E23744]"
                }`}
              >
                {status}
              </span>
            </div>

            <div className="relative flex items-start justify-between px-1">
              <div className="absolute left-[12%] right-[12%] top-4 h-1 rounded-full bg-slate-200" />
              <div
                className="absolute left-[12%] top-4 h-1 rounded-full bg-[#E23744] transition-all duration-500"
                style={{ width: `${progressWidth}%` }}
              />
              {progressSteps.map((step, index) => {
                const active = !isCancelled && index <= statusIndex;
                const isCurrent = !isCancelled && index === statusIndex;
                return (
                  <div key={step.label} className="relative z-10 flex flex-1 flex-col items-center text-center">
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition ${
                        active
                          ? `bg-[#E23744] text-white ${isCurrent ? "ring-4 ring-red-100" : ""}`
                          : "border-2 border-slate-200 bg-white text-slate-400"
                      }`}
                    >
                      {active ? "✓" : index + 1}
                    </span>
                    <span className={`mt-2 text-[10px] font-bold sm:text-xs ${active ? "text-slate-900" : "text-slate-400"}`}>
                      {step.label}
                    </span>
                    {index === 0 && <span className="mt-0.5 text-[10px] text-slate-400">{orderTime}</span>}
                  </div>
                );
              })}
            </div>
            {isCancelled && (
              <p className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                This order has been cancelled.
              </p>
            )}
          </section>

          {/* Ordered Items & Delivery Address (if present) */}
          {(items.length > 0 || order.address) && (
            <section className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-extrabold text-slate-900">
                  Order Items ({items.length} {items.length === 1 ? "Dish" : "Dishes"} · {totalQty}{" "}
                  {totalQty === 1 ? "Item" : "Items"})
                </h2>
                {order.address && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
                    <svg className="h-3.5 w-3.5 text-[#E23744]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M12 21s7-4.35 7-11a7 7 0 1 0-14 0c0 6.65 7 11 7 11Z" />
                      <circle cx="12" cy="10" r="2.5" />
                    </svg>
                    <span className="max-w-xs truncate">{order.address}</span>
                  </span>
                )}
              </div>
              {items.length > 0 && (
                <div className="divide-y divide-slate-100">
                  {items.map((item, idx) => (
                    <div key={`${item.id || idx}-${item.portionSize || "std"}`} className="flex items-center justify-between gap-3 py-2.5">
                      <div className="flex min-w-0 items-center gap-3">
                        {item.image && (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-10 w-10 shrink-0 rounded-xl border border-slate-100 object-cover"
                          />
                        )}
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-slate-900 sm:text-sm">{item.name}</p>
                          <p className="text-[11px] text-slate-500">
                            Qty: {item.quantity || 1}
                            {item.portionSize ? ` · ${item.portionSize}` : ""}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 text-xs font-bold tabular-nums text-slate-900 sm:text-sm">
                        ₹{((Number(item.price) || 0) * (Number(item.quantity) || 1)).toFixed(0)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Bill Summary & Payment Details */}
          <div className="grid items-stretch gap-4 md:grid-cols-2">
            <section className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5">
              <div>
                <div className="mb-3 flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#fff5f6] text-[#E23744]">
                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <rect x="2" y="3" width="20" height="18" rx="2" />
                      <path d="M8 7h8M8 11h4M8 15h6" />
                    </svg>
                  </span>
                  <h2 className="text-sm font-extrabold text-slate-900">Bill Summary</h2>
                </div>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Item Subtotal</span>
                    <span className="font-semibold tabular-nums text-slate-900">₹{pricing.subtotal}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Delivery Fee</span>
                    <span className={`font-semibold tabular-nums ${pricing.deliveryFee === 0 ? "text-emerald-700" : "text-slate-900"}`}>
                      {pricing.deliveryFee === 0 ? "FREE" : `₹${pricing.deliveryFee}`}
                    </span>
                  </div>
                  {pricing.hasCompleteBreakdown ? (
                    <>
                      <div className="flex justify-between text-slate-600">
                        <span>Packaging / Handling</span>
                        <span className="font-semibold tabular-nums text-slate-900">₹{pricing.packagingFee}</span>
                      </div>
                      <div className="flex justify-between text-slate-600">
                        <span>GST (5%)</span>
                        <span className="font-semibold tabular-nums text-slate-900">₹{pricing.taxes}</span>
                      </div>
                      {Number(pricing.discountAmount) > 0 && (
                        <div className="flex justify-between text-emerald-700">
                          <span>Discount</span>
                          <span className="font-bold tabular-nums">−₹{pricing.discountAmount}</span>
                        </div>
                      )}
                    </>
                  ) : (
                    <p className="rounded-xl bg-amber-50 px-3 py-2 text-[11px] leading-relaxed text-amber-800">
                      This older order does not have a complete saved fee breakdown. The recorded total is shown below.
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-sm font-black text-slate-900">
                <span>Grand Total</span>
                <span className="tabular-nums text-base text-slate-900">₹{pricing.grandTotal}</span>
              </div>
            </section>

            <section className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5">
              <div>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
                      <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <rect x="2" y="5" width="20" height="14" rx="2" />
                        <path d="M2 10h20" />
                      </svg>
                    </span>
                    <h2 className="text-sm font-extrabold text-slate-900">Payment Details</h2>
                  </div>
                  {isDemoPayment && (
                    <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold uppercase text-amber-800">
                      Demo / Test
                    </span>
                  )}
                </div>
                <dl className="space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-slate-500">Mode</dt>
                    <dd className="text-right font-semibold text-slate-900">{order.payment || "Cash on Delivery"}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-slate-500">Status</dt>
                    <dd>
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          String(paymentStatus).toLowerCase() === "paid"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-amber-50 text-amber-700 border border-amber-200"
                        }`}
                      >
                        {isDemoPayment ? "Paid (Demo/Test)" : paymentStatus}
                      </span>
                    </dd>
                  </div>
                  {isOnlinePayment ? (
                    <>
                      <div className="flex items-center justify-between gap-3">
                        <dt className="shrink-0 text-slate-500">Method</dt>
                        <dd className="break-all text-right font-semibold text-slate-900">{displayMethod}</dd>
                      </div>
                      <div className="border-t border-slate-100 pt-2.5">
                        <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Payment ID</dt>
                        <dd className="mt-0.5 break-all font-mono text-[11px] font-semibold text-slate-700">
                          {order.razorpayPaymentId || "Not available"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Gateway Order ID</dt>
                        <dd className="mt-0.5 break-all font-mono text-[11px] font-semibold text-slate-700">
                          {order.razorpayOrderId || "Not available"}
                        </dd>
                      </div>
                    </>
                  ) : (
                    <div className="mt-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900">
                      Please pay ₹{pricing.grandTotal} on delivery
                    </div>
                  )}
                </dl>
              </div>
            </section>
          </div>

          {/* Primary Actions */}
          <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
            <Link
              to={`/orders/${order.id}`}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#E23744] py-3 text-xs font-bold text-white shadow-md shadow-red-500/20 transition hover:bg-red-700 active:scale-[0.99] sm:text-sm"
            >
              <span>Track Order</span>
              <span aria-hidden="true">→</span>
            </Link>
            <Link
              to="/menu"
              className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-3 text-xs font-bold text-slate-800 transition hover:border-slate-300 hover:bg-slate-50 active:scale-[0.99] sm:text-sm"
            >
              <span>Continue Shopping</span>
            </Link>
          </div>
        </div>

        <footer className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-t border-slate-100 bg-slate-50/70 px-4 py-3 text-[11px] text-slate-500">
          <span className="font-medium">Need help? Contact support</span>
          <span className="text-slate-300">|</span>
          <span className="font-semibold text-slate-700">+91 {supportPhone || "9876543210"}</span>
          <span className="text-slate-300">|</span>
          <span className="font-semibold text-slate-700">support@foodninja.in</span>
        </footer>
      </div>
    </section>
  );
};

const findLocalOrder = (id, orders) => {
  const reduxOrder = orders.find((item) => String(item.id) === String(id));
  if (reduxOrder) return reduxOrder;

  return readArrayStorage("orders").find((item) => String(item.id) === String(id)) || null;
};

const OrderConfirmationPage = () => {
  const { id } = useParams();
  const location = useLocation();
  const localOrders = useSelector((store) => store.orders.list);
  const routeOrder = location.state?.order;
  const initialOrder = routeOrder && String(routeOrder.id) === String(id)
    ? routeOrder
    : findLocalOrder(id, localOrders);
  const [order, setOrder] = useState(initialOrder);
  const [loading, setLoading] = useState(!initialOrder);
  const supportPhone = location.state?.supportPhone || "";

  useEffect(() => {
    let isMounted = true;

    const loadConfirmation = async () => {
      try {
        const response = await authFetch(`${API_BASE_URL}/orders/${id}`);
        const result = response.ok ? await response.json().catch(() => ({})) : {};
        if (isMounted && result.order) setOrder(result.order);
      } catch {
        // Use the order passed through navigation or stored locally when offline.
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadConfirmation();
    return () => {
      isMounted = false;
    };
  }, [id]);

  if (loading) {
    return (
      <section className="min-h-[50vh] bg-slate-50 px-3 py-6 sm:px-4">
        <div className="mx-auto max-w-4xl animate-pulse rounded-2xl border border-slate-200 bg-white p-5">
          <div className="h-6 w-48 rounded bg-slate-200" />
          <div className="mt-4 h-24 rounded-xl bg-slate-100" />
        </div>
      </section>
    );
  }

  if (!order) {
    return (
      <section className="flex min-h-[50vh] items-center justify-center bg-slate-50 px-4 py-8">
        <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
          <h1 className="text-lg font-bold text-slate-900">Order confirmation not found</h1>
          <p className="mt-2 text-sm text-slate-500">This order may not be available on this device.</p>
          <Link to="/orders" className="mt-4 inline-flex rounded-xl bg-red-700 px-4 py-2 text-sm font-bold text-white">
            View My Orders
          </Link>
        </div>
      </section>
    );
  }

  return <OrderConfirmationView order={order} supportPhone={supportPhone} />;
};

export default OrderConfirmationPage;
