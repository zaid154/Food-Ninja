import { getDishFallbackImage } from "../../utils/Constants";
import { formatPortionLabel } from "../../utils/orderPricing";

const formatRupee = (amount) => {
    const num = Number(amount || 0);
    return Number.isInteger(num) ? `₹${num}` : `₹${num.toFixed(2)}`;
};

const CheckoutOrderSummary = ({ items, pricing, settings, submitting }) => {
    const { itemCount, subtotal, deliveryFee, packagingFee, taxes, discountAmount, grandTotal } = pricing;
    const isClosed = settings.restaurantOpen === false || settings.isEffectiveOpen === false;
    const isBelowMinimum = subtotal < (settings.minOrderValue || 0);
    const rows = [
        ["Item Total", formatRupee(subtotal)],
        ["Delivery Fee", deliveryFee === 0 ? "FREE" : formatRupee(deliveryFee), deliveryFee === 0 ? "text-emerald-700" : "text-slate-600"],
        ["Packaging & Handling", formatRupee(packagingFee)],
        [`GST (${pricing.taxRate}%)`, formatRupee(taxes)],
        ...(discountAmount > 0 ? [["Discount", `−${formatRupee(discountAmount)}`, "text-emerald-700"]] : []),
    ];

    return (
        <aside className="min-w-0 w-full lg:sticky lg:top-20 rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-6 shadow-xs lg:order-2">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-[#E23744]">
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
                    </span>
                    <span>
                        <h2 className="text-base font-bold text-slate-900">Order Summary</h2>
                        <span className="text-xs text-slate-500">
                            {itemCount} {itemCount === 1 ? "item" : "items"} in cart
                        </span>
                    </span>
                </div>
                <span className="rounded-xl bg-red-50 px-3 py-1 text-sm font-extrabold text-[#E23744] tabular-nums">
                    {formatRupee(grandTotal)}
                </span>
            </div>

            <ul className="my-4 max-h-[380px] space-y-3.5 overflow-y-auto pr-1">
                {items.map((item, idx) => {
                    const imageFallback = getDishFallbackImage(150);
                    const lineTotal = (item.price ?? item.caloriesPerServing ?? 0) * (item.quantity || 1);
                    return (
                        <li key={idx} className="flex items-center justify-between gap-3 text-xs sm:text-sm">
                            <span className="flex min-w-0 flex-1 items-center gap-3">
                                <img src={item.image || imageFallback} alt={item.name || item.title} className="h-14 w-14 shrink-0 rounded-xl border border-slate-100 bg-slate-50 object-cover" onError={(event) => { event.currentTarget.src = imageFallback; }} />
                                <span className="min-w-0 flex-1">
                                    <strong className="block truncate leading-snug text-slate-900">{item.name || item.title}</strong>
                                    {item.portionSize && <span className="mt-0.5 block text-[11px] text-[#E23744] font-medium">{formatPortionLabel(item.portionSize, item)}</span>}
                                    <span className="mt-0.5 block text-xs text-slate-400">Qty: {item.quantity || 1}</span>
                                </span>
                            </span>
                            <strong className="shrink-0 text-xs sm:text-sm text-slate-900 tabular-nums">{formatRupee(lineTotal)}</strong>
                        </li>
                    );
                })}
            </ul>

            <div className="space-y-2 border-t border-slate-100 pt-4 text-xs">
                {rows.map(([label, value, colorClass = "text-slate-600"]) => (
                    <div key={label} className={`flex justify-between font-medium ${colorClass}`}>
                        <span>{label}</span>
                        <strong className={`tabular-nums ${colorClass === "text-emerald-700" ? "font-bold text-emerald-700" : "font-bold text-slate-900"}`}>{value}</strong>
                    </div>
                ))}
            </div>

            <div className="mt-4 flex items-baseline justify-between border-t border-slate-100 pt-3.5 text-slate-900">
                <strong className="text-sm font-extrabold uppercase tracking-wide text-slate-700">To Pay</strong>
                <strong className="text-xl font-black tabular-nums">{formatRupee(grandTotal)}</strong>
            </div>

            <button
                type="submit"
                disabled={submitting || isClosed || isBelowMinimum}
                className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#E23744] px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-red-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
            >
                {submitting ? "Placing Order..." : isClosed ? "Kitchen Closed — Orders Paused" : isBelowMinimum ? `Min. Order ₹${settings.minOrderValue} Required` : (
                    <>
                        <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
                        <span>Place Order — {formatRupee(grandTotal)}</span>
                    </>
                )}
            </button>

            <p className="mt-2.5 text-center text-[11px] font-medium text-slate-400">
                Safe &amp; encrypted checkout
            </p>
        </aside>
    );
};

export default CheckoutOrderSummary;
