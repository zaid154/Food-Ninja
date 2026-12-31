import { getDishFallbackImage } from "../../utils/Constants";
import { formatPortionLabel } from "../../utils/orderPricing";

const CheckoutOrderSummary = ({ items, pricing, settings, submitting }) => {
    const { itemCount, subtotal, deliveryFee, packagingFee, taxes, discountAmount, grandTotal } = pricing;
    const isClosed = settings.restaurantOpen === false || settings.isEffectiveOpen === false;
    const isBelowMinimum = subtotal < (settings.minOrderValue || 0);
    const rows = [
        ["Subtotal", `₹${subtotal}`],
        ["Delivery Fee", deliveryFee === 0 ? "FREE" : `₹${deliveryFee}`],
        ["Packaging / Handling", `₹${packagingFee}`],
        [`GST (${pricing.taxRate}%)`, `₹${taxes}`],
        ["Discount", `−₹${discountAmount}`, "text-emerald-700"],
    ];

    return (
        <aside className="sticky top-20 rounded-2xl border border-slate-200 bg-white p-6 lg:order-1">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
                    </span>
                    <span>
                        <h2 className="text-base font-bold text-slate-900">Order Summary</h2>
                        <span className="text-xs text-slate-400">{itemCount} items in cart</span>
                    </span>
                </div>
                <span className="rounded-xl bg-emerald-50 px-3 py-1 text-sm font-bold text-emerald-700">₹{grandTotal}</span>
            </div>

            <ul className="my-4 max-h-[300px] space-y-3.5 overflow-y-auto pr-1">
                {items.map((item, idx) => {
                    const imageFallback = getDishFallbackImage(150);
                    return (
                        <li key={idx} className="flex items-center justify-between gap-3 text-xs">
                            <span className="flex min-w-0 flex-1 items-center gap-3">
                                <img src={item.image || imageFallback} alt={item.name || item.title} className="h-12 w-12 shrink-0 rounded-xl border border-slate-100 bg-slate-50 object-cover" onError={(event) => { event.currentTarget.src = imageFallback; }} />
                                <span className="min-w-0 flex-1">
                                    <strong className="block truncate leading-snug text-slate-900">{item.name || item.title}</strong>
                                    {item.portionSize && <span className="mt-0.5 block text-[11px] text-emerald-700">{formatPortionLabel(item.portionSize, item)}</span>}
                                    <span className="mt-0.5 block text-[11px] text-slate-400">Qty: {item.quantity || 1}</span>
                                </span>
                            </span>
                            <strong className="shrink-0 text-xs text-slate-900">₹{(item.price ?? item.caloriesPerServing ?? 0) * (item.quantity || 1)}</strong>
                        </li>
                    );
                })}
            </ul>

            <div className="space-y-2 border-t border-slate-100 pt-4 text-xs">
                {rows.map(([label, value, colorClass = "text-slate-600"]) => (
                    <div key={label} className={`flex justify-between font-medium ${colorClass}`}>
                        <span>{label}</span><strong className={colorClass === "text-emerald-700" ? "font-bold" : "font-bold text-slate-900"}>{value}</strong>
                    </div>
                ))}
            </div>

            <div className="mt-4 flex items-baseline justify-between border-t border-slate-100 pt-3 text-slate-900">
                <strong className="text-base font-black">Grand Total</strong>
                <strong className="text-xl font-black">₹{grandTotal}</strong>
            </div>

            <button type="submit" disabled={submitting || isClosed || isBelowMinimum} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#0c5936] px-4 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#084227] disabled:cursor-not-allowed disabled:opacity-50">
                {submitting ? "Placing Order..." : isClosed ? "Restaurant Closed — Orders Paused" : isBelowMinimum ? `Min. Order ₹${settings.minOrderValue} Required` : (
                    <>
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
                        <span>Place Order | ₹{grandTotal}</span>
                        <svg className="ml-1 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
                    </>
                )}
            </button>

            <div className="mt-3 flex items-center justify-center gap-1.5 text-[11px] font-medium text-slate-600">
                <svg className="h-3.5 w-3.5 shrink-0 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
                <span>100% secure payments</span><span className="text-slate-300">|</span><span>Quick &amp; safe delivery</span>
            </div>
        </aside>
    );
};

export default CheckoutOrderSummary;
