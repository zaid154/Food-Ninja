import { useEffect, useState, useContext } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { cancelOrder } from "../utils/ordersSlice";
import { API_BASE_URL } from "../utils/Constants";
import { authFetch } from "../utils/authClient";
import UserContext from "./Usercontext";
import OrderHelpModal from "./OrderHelpModal";
import { getSavedOrderPricing } from "../utils/orderPricing";
import { useAppDialog } from "./AppDialog";
import { readArrayStorage } from "../utils/storage";
import { getOrderStatusMeta } from "./SharedUI";

const TIMELINE_STEPS = [
    { key: "Placed", title: "Placed", desc: "Received by kitchen" },
    { key: "Preparing", title: "Preparing", desc: "Chef preparing your meal" },
    { key: "Out for Delivery", title: "Out for delivery", desc: "Rider heading to you" },
    { key: "Delivered", title: "Delivered", desc: "Delivered to your door" },
];

const ACTIVE_TRACKING_STATUSES = new Set(["placed", "preparing", "out for delivery"]);
const LIVE_POLL_INTERVAL_MS = 10_000;

const normalizeStatus = (status) => String(status || "Placed").trim().toLowerCase();

const getStepNumber = (status) => {
    return ({ placed: 1, preparing: 2, "out for delivery": 3, delivered: 4 })[normalizeStatus(status)] || 1;
};

const getStatusBadge = (status) => getOrderStatusMeta(status);

const getStatusHeading = (status) => ({
    placed: "Order Confirmed",
    preparing: "Order Preparing",
    "out for delivery": "Order Out for Delivery",
    delivered: "Order Delivered",
    cancelled: "Order Cancelled",
})[normalizeStatus(status)] || "Order Confirmed";

const getStatusMessage = (order) => {
    const eta = order.estDelivery || "25–30 mins";
    switch (normalizeStatus(order.status)) {
        case "preparing":
            return `Food Ninja Kitchen is preparing your order. Arriving in ${eta}.`;
        case "out for delivery":
            return `Your order is on the way. Arriving in ${eta}.`;
        case "delivered":
            return "Food Ninja Express delivered your food. Enjoy your meal!";
        case "cancelled":
            return "This order was cancelled.";
        default:
            return `Food Ninja Kitchen has received your order. Arriving in ${eta}.`;
    }
};

const OrderDetailsPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { user } = useContext(UserContext);
    const { confirm } = useAppDialog();

    const localOrders = useSelector((store) => store.orders.list);
    const [order, setOrder] = useState(() => {
        const reduxMatch = localOrders.find((o) => String(o.id) === String(id));
        if (reduxMatch) return reduxMatch;
        return readArrayStorage("orders").find((o) => String(o.id) === String(id)) || null;
    });
    const [loading, setLoading] = useState(!order);
    const [cancelling, setCancelling] = useState(false);
    const [isHelpOpen, setIsHelpOpen] = useState(false);
    const [lastUpdated, setLastUpdated] = useState(null);

    const isLiveOrder = Boolean(order && ACTIVE_TRACKING_STATUSES.has(normalizeStatus(order.status)));

    useEffect(() => {
        let isMounted = true;

        const loadOrder = async () => {
            try {
                const res = await authFetch(`${API_BASE_URL}/orders/${id}`);
                if (res.ok) {
                    const data = await res.json();
                    if (isMounted && data.order) {
                        setOrder(data.order);
                        setLastUpdated(new Date());
                        setLoading(false);
                        return;
                    }
                }
            } catch (err) {
                console.warn("Could not fetch remote order:", err);
            }

            if (isMounted) {
                const reduxMatch = localOrders.find((o) => String(o.id) === String(id));
                if (reduxMatch && user && reduxMatch.userEmail === user.email) {
                    setOrder(reduxMatch);
                }
                setLoading(false);
            }
        };

        loadOrder();
        return () => {
            isMounted = false;
        };
    }, [id, user?.email]);

    // Live order tracking: poll server every 10s while order is active (pauses on hidden tabs)
    useEffect(() => {
        if (!isLiveOrder || !id) return undefined;
        let active = true;

        const refreshStatus = async () => {
            if (typeof document !== "undefined" && document.hidden) return;
            try {
                const res = await authFetch(`${API_BASE_URL}/orders/${id}`);
                if (!res.ok || !active) return;
                const data = await res.json();
                if (active && data.order) {
                    setOrder(data.order);
                    setLastUpdated(new Date());
                }
            } catch {}
        };

        const intervalId = setInterval(refreshStatus, LIVE_POLL_INTERVAL_MS);
        const handleVisibilityChange = () => {
            if (typeof document !== "undefined" && !document.hidden) {
                refreshStatus();
            }
        };

        if (typeof document !== "undefined") {
            document.addEventListener("visibilitychange", handleVisibilityChange);
        }

        return () => {
            active = false;
            clearInterval(intervalId);
            if (typeof document !== "undefined") {
                document.removeEventListener("visibilitychange", handleVisibilityChange);
            }
        };
    }, [id, isLiveOrder]);

    const handleCancel = async () => {
        if (!order || order.status !== "Placed") return;
        if (!await confirm("This order will be marked as cancelled.", {
            title: "Cancel this order?",
            variant: "warning",
            confirmLabel: "Cancel Order",
        })) return;

        try {
            setCancelling(true);
            const res = await authFetch(`${API_BASE_URL}/orders/${order.id}/status`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: "Cancelled" }),
            });
            if (!res.ok) return;
            dispatch(cancelOrder(order.id));
            setOrder((prev) => (prev ? { ...prev, status: "Cancelled" } : null));
        } catch (err) {
            console.error("Failed to cancel order:", err);
        } finally {
            setCancelling(false);
        }
    };

    if (loading) {
        return (
            <section className="min-h-[80vh] bg-slate-50 px-4 py-8">
                <div className="mx-auto max-w-5xl space-y-4 animate-pulse">
                    <div className="h-6 w-36 bg-slate-200 rounded" />
                    <div className="h-32 bg-white border border-slate-200 rounded-2xl" />
                    <div className="grid gap-6 lg:grid-cols-[1.55fr_1fr]">
                        <div className="h-96 bg-white border border-slate-200 rounded-2xl" />
                        <div className="h-64 bg-white border border-slate-200 rounded-2xl" />
                    </div>
                </div>
            </section>
        );
    }

    if (!order) {
        return (
            <section className="flex min-h-[70vh] items-center justify-center bg-slate-50 px-4">
                <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs">
                    <h1 className="text-xl font-bold text-slate-900">Order Not Found</h1>
                    <p className="mt-2 text-xs text-slate-500">
                        We could not find order #{id}. It may have been placed in another session or removed.
                    </p>
                    <Link
                        to="/orders"
                        className="mt-5 inline-block rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-emerald-700"
                    >
                        ← Back to My Orders
                    </Link>
                </div>
            </section>
        );
    }

    const isCancelled = normalizeStatus(order.status) === "cancelled";
    const isDelivered = normalizeStatus(order.status) === "delivered";
    const currentStep = getStepNumber(order.status);
    const statusInfo = getStatusBadge(order.status);

    const pricing = getSavedOrderPricing(order);
    const { subtotal, deliveryFee, packagingFee, taxes, discountAmount, grandTotal } = pricing;
    const isOnlinePayment = String(order.payment || "").toLowerCase().includes("online");
    const isDemoPayment = String(order.paymentMethod || "").toLowerCase().includes("demo")
        || String(order.razorpayPaymentId || "").startsWith("pay_demo_");

    return (
        <section className="min-h-[85vh] bg-slate-50/70 px-4 pt-6 pb-16">
            <div className="mx-auto max-w-5xl space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <button
                        onClick={() => navigate("/orders")}
                        className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition"
                    >
                        <span>←</span>
                        <span>Back to All Orders</span>
                    </button>

                    <button
                        onClick={() => window.print()}
                        className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-2xs hover:bg-slate-50 transition"
                    >
                        <svg className="h-3.5 w-3.5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                        </svg>
                        <span>Print Invoice</span>
                    </button>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
                        <div>
                            <div className="flex flex-wrap items-center gap-2.5">
                                <h1 className="text-xl font-bold tracking-tight text-slate-900">
                                    {getStatusHeading(order.status)}
                                </h1>
                                <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusInfo.badge}`}>
                                    <span className={`h-1.5 w-1.5 rounded-full ${statusInfo.dot}`} />
                                    <span>{statusInfo.label}</span>
                                </span>
                                {isLiveOrder && (
                                    <span
                                        className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700"
                                        title="Automatically refreshes status every 10 seconds"
                                    >
                                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" aria-hidden="true" />
                                        <span>Live Tracking</span>
                                    </span>
                                )}
                            </div>
                            <p className="mt-1 text-xs text-slate-500">{getStatusMessage(order)}</p>
                            {isLiveOrder && (
                                <p className="mt-1 text-[10px] font-medium text-slate-400">
                                    Auto-updates every 10s
                                    {lastUpdated
                                        ? ` • Last checked ${lastUpdated.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}`
                                        : ""}
                                </p>
                            )}
                        </div>
                        <div className="text-left sm:text-right shrink-0">
                            <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Order ID</p>
                            <p className="font-mono text-sm font-bold text-slate-800">#{order.id}</p>
                        </div>
                    </div>

                    {!isCancelled && (
                        <div className="mt-5 pt-1">
                            <div className="relative">
                                <div className="absolute top-4 left-6 right-6 h-1 bg-slate-100 -z-0" />
                                <div
                                    className="absolute top-4 left-6 h-1 bg-emerald-600 transition-all duration-500 -z-0"
                                    style={{
                                        width: `calc(${((currentStep - 1) / 3) * 100}% - 3rem)`,
                                    }}
                                />

                                <div className="flex justify-between relative z-10">
                                    {TIMELINE_STEPS.map((step, idx) => {
                                        const stepNum = idx + 1;
                                        const isDone = stepNum <= currentStep;
                                        const isCurrent = stepNum === currentStep;

                                        return (
                                            <div key={step.key} className="flex flex-col items-center text-center max-w-[80px] sm:max-w-[120px]">
                                                <div
                                                    className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-all ${
                                                        isDone
                                                            ? "bg-emerald-600 text-white shadow-2xs"
                                                            : "border-2 border-slate-200 bg-white text-slate-400"
                                                    }`}
                                                >
                                                    {isDone ? "✓" : stepNum}
                                                </div>
                                                <p
                                                    className={`mt-2 text-xs font-semibold ${
                                                        isCurrent
                                                            ? "text-emerald-700 font-bold"
                                                            : isDone
                                                            ? "text-slate-800"
                                                            : "text-slate-400"
                                                    }`}
                                                >
                                                    {step.title}
                                                </p>
                                                <p className="hidden sm:block text-[10px] text-slate-400 mt-0.5 leading-tight">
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

                <div className="grid gap-5 lg:grid-cols-[1.55fr_1fr] items-start">
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-5">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                            <div className="flex items-center gap-3">
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 font-black text-sm">
                                    FN
                                </div>
                                <div>
                                    <h2 className="text-base font-bold text-slate-900">Food Ninja Kitchen</h2>
                                    <p className="text-xs text-slate-400">North Indian, Mughlai, Fast Food • Express Delivery</p>
                                </div>
                            </div>
                            <span className="rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                                ★ 4.6
                            </span>
                        </div>

                        <div>
                            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 pb-2">
                                Items Ordered ({order.items ? order.items.length : 0})
                            </h3>
                            <div className="divide-y divide-slate-100">
                                {(order.items || []).map((it, idx) => {
                                    const itemPrice = it.price || it.caloriesPerServing || 0;
                                    const itemQty = it.quantity || 1;
                                    const isVeg = it.isVeg !== false && it.dietary !== "Non-Veg";

                                    return (
                                        <div key={idx} className="flex items-center justify-between gap-3 py-3">
                                            <div className="flex items-center gap-3">
                                                <span
                                                    className={`inline-flex h-4 w-4 items-center justify-center rounded-xs border p-0.5 shrink-0 ${
                                                        isVeg ? "border-emerald-600" : "border-rose-600"
                                                    }`}
                                                    title={isVeg ? "Pure Veg" : "Non-Veg"}
                                                >
                                                    <span className={`h-2 w-2 rounded-full ${isVeg ? "bg-emerald-600" : "bg-rose-600"}`} />
                                                </span>

                                                {it.image && (
                                                    <img
                                                        src={it.image}
                                                        alt={it.name || it.title}
                                                        className="h-11 w-11 rounded-lg object-cover bg-slate-100 shrink-0 border border-slate-200"
                                                        onError={(e) => {
                                                            e.target.style.display = "none";
                                                        }}
                                                    />
                                                )}

                                                <div>
                                                    <h4 className="text-sm font-semibold text-slate-800">
                                                        {it.name || it.title}
                                                    </h4>
                                                    <div className="flex items-center gap-2 mt-0.5">
                                                        <p className="text-xs text-slate-400">
                                                            {itemQty} × ₹{itemPrice}
                                                        </p>
                                                        {it.portionSize && <span className="text-xs text-emerald-700">{it.portionSize} Plate</span>}
                                                        {order.status === "Delivered" && (
                                                            <Link
                                                                to={`/restaurant/${it.id || it._id}#customer-reviews`}
                                                                className="inline-flex items-center gap-1 rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-800 hover:bg-emerald-100 transition"
                                                            >
                                                                Rate & Review
                                                            </Link>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            <span className="text-sm font-bold text-slate-900">
                                                ₹{itemPrice * itemQty}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="border-t border-slate-100 pt-4">
                            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 pb-3">
                                Bill Details
                            </h3>
                            <div className="space-y-2 text-xs text-slate-600">
                                <div className="flex justify-between">
                                    <span>Item Total</span>
                                    <span className="font-semibold text-slate-800">₹{subtotal}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Delivery Fee</span>
                                    <span className="font-semibold text-slate-800">{deliveryFee === 0 ? "FREE" : `₹${deliveryFee}`}</span>
                                </div>
                                {pricing.hasCompleteBreakdown ? (
                                    <>
                                        <div className="flex justify-between"><span>Packaging / Handling</span><span className="font-semibold text-slate-800">₹{packagingFee}</span></div>
                                        <div className="flex justify-between"><span>GST</span><span className="font-semibold text-slate-800">₹{taxes}</span></div>
                                        <div className="flex justify-between text-emerald-700"><span>Discount</span><span className="font-semibold">−₹{discountAmount}</span></div>
                                    </>
                                ) : (
                                    <p className="rounded-lg bg-amber-50 px-2.5 py-2 text-[10px] leading-relaxed text-amber-800">Fee details were not saved with this older order.</p>
                                )}

                                <div className="flex justify-between border-t border-slate-200 pt-3 text-sm font-bold text-slate-900">
                                    <span>Grand Total</span>
                                    <span className="text-base text-slate-900">₹{grandTotal}</span>
                                </div>
                            </div>

                            <div className="mt-4 flex items-center justify-between rounded-xl bg-slate-50 border border-slate-100 p-3 text-xs">
                                <span className="text-slate-500 font-medium">Payment Mode</span>
                                <span className="font-bold text-slate-800">
                                    {order.payment || "Cash on Delivery"} ({order.paymentStatus || (isOnlinePayment || isDelivered ? "Paid" : "Pay on Delivery")})
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
                            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                                <svg className="h-4 w-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                                <h3 className="text-sm font-bold text-slate-900">Delivery Address</h3>
                            </div>
                            <div className="text-xs space-y-1">
                                <p className="font-bold text-slate-900 text-sm">{order.customerName}</p>
                                <p className="text-slate-500 font-mono">+91 {order.phone}</p>
                                <p className="text-slate-600 leading-relaxed pt-1 font-medium">
                                    {order.address}
                                </p>
                            </div>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-2.5">
                            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                                <svg className="h-4 w-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                <h3 className="text-sm font-bold text-slate-900">Order Summary</h3>
                            </div>
                            <div className="text-xs space-y-2 text-slate-600">
                                <div className="flex justify-between">
                                    <span className="text-slate-400">Order ID:</span>
                                    <span className="font-mono font-bold text-slate-800">#{order.id}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-slate-400">Date Placed:</span>
                                    <span className="font-medium text-slate-700">{order.date}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-slate-400">Delivery Partner:</span>
                                    <span className="font-medium text-slate-700">Food Ninja Express</span>
                                </div>
                            </div>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-2.5">
                            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                                <h3 className="text-sm font-bold text-slate-900">Payment Details</h3>
                                {isDemoPayment && <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[9px] font-bold uppercase text-amber-800">Demo / Test</span>}
                            </div>
                            <div className="space-y-2 text-xs text-slate-600">
                                <div className="flex justify-between gap-3"><span>Mode</span><span className="text-right font-semibold text-slate-800">{order.payment || "Cash on Delivery"}</span></div>
                                <div className="flex justify-between gap-3"><span>Status</span><span className="text-right font-semibold text-slate-800">{isDemoPayment ? "Paid (Demo/Test)" : (order.paymentStatus || (isOnlinePayment || isDelivered ? "Paid" : "Pending"))}</span></div>
                                {isOnlinePayment ? (
                                    <>
                                        <div className="flex justify-between gap-3"><span>Method</span><span className="text-right font-semibold capitalize text-slate-800">{isDemoPayment ? "Demo/Test" : (order.paymentMethod || "Not provided by gateway")}</span></div>
                                        <div className="border-t border-slate-100 pt-2"><p className="text-[10px] text-slate-400">Payment ID</p><p className="mt-0.5 break-all font-mono text-[10px] font-semibold text-slate-800">{order.razorpayPaymentId || "Not available"}</p></div>
                                        <div><p className="text-[10px] text-slate-400">Gateway Order ID</p><p className="mt-0.5 break-all font-mono text-[10px] font-semibold text-slate-800">{order.razorpayOrderId || "Not available"}</p></div>
                                    </>
                                ) : (
                                    <p className="rounded-lg bg-amber-50 px-3 py-2 font-semibold text-amber-900">Collect ₹{grandTotal} on delivery</p>
                                )}
                            </div>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-2.5">
                            {order.status === "Placed" && (
                                <button
                                    onClick={handleCancel}
                                    disabled={cancelling}
                                    className="w-full rounded-xl border border-rose-300 bg-white py-2.5 text-xs font-bold text-rose-700 hover:bg-rose-50 transition active:scale-95 disabled:opacity-50"
                                >
                                    {cancelling ? "Cancelling Order..." : "Cancel Order"}
                                </button>
                            )}

                            {isDelivered && (
                                <Link
                                    to="/"
                                    className="block w-full rounded-xl bg-emerald-600 py-2.5 text-center text-xs font-bold text-white shadow-2xs hover:bg-emerald-700 transition active:scale-95"
                                >
                                    Reorder Food
                                </Link>
                            )}

                            <Link
                                to={`/orders/${order.id}/resolution`}
                                className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:border-slate-300 transition cursor-pointer"
                            >
                                <svg className="h-3.5 w-3.5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
                                </svg>
                                <span>Order Resolution Desk</span>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            <OrderHelpModal
                order={order}
                isOpen={isHelpOpen}
                onClose={() => setIsHelpOpen(false)}
            />
        </section>
    );
};

export default OrderDetailsPage;
