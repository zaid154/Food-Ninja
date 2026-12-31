import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { addCart, clearCart, removeCart } from "../utils/cartSlice";
import { getClosedStoreNotice } from "../utils/storeNotices";
import { calculateOrderPricing, formatPortionLabel } from "../utils/orderPricing";
import { DEFAULT_DISH_IMAGE, LOGO } from "../utils/Constants";
import { AnimatePresence, FN_EASE, FN_SPRING_BOUNCY, m } from "./MotionPrimitives";
import { VegBadge, InlineSpinner, useStoreSettings } from "./SharedUI";

const CartPage = () => {
  const cartItems = useSelector((store) => store.cart.item);
  const cartLoading = useSelector((store) => store.cart.loading);
  const dispatch = useDispatch();

  const [settings] = useStoreSettings(
    {
      deliveryFee: 30,
      freeDeliveryThreshold: 499,
      packagingFee: 15,
      taxRate: 5,
      restaurantOpen: true,
      minOrderValue: 99,
      operatingHoursText: "6:00 AM – 8:00 PM",
    },
    { pollIntervalMs: 60_000, listenUpdates: false }
  );

  const pricing = calculateOrderPricing({ items: cartItems, settings });
  const {
    dishCount,
    itemCount: totalItems,
    summaryLabel,
    subtotal: totalAmount,
    isFreeDelivery,
    deliveryFee,
    packagingFee,
    taxRate,
    taxes,
    discountAmount,
    grandTotal,
  } = pricing;

  const isStoreClosed = settings.isEffectiveOpen === false || settings.restaurantOpen === false;
  const belowMin = totalAmount < (settings.minOrderValue || 0);
  const canCheckout = !isStoreClosed && !belowMin;

  if (cartLoading && totalItems === 0) {
    return (
      <section className="flex min-h-[70vh] items-center justify-center bg-slate-50 px-4 py-10">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <InlineSpinner className="mx-auto h-7 w-7 border-2 border-emerald-200 border-t-emerald-600" />
          <p className="mt-3 text-sm font-bold text-slate-800">Loading your cart...</p>
          <p className="mt-1 text-xs text-slate-500">Syncing your saved dishes.</p>
        </div>
      </section>
    );
  }

  if (totalItems === 0) {
    return (
      <section className="flex min-h-[70vh] items-center justify-center bg-slate-50 px-4 py-10">
        <m.div
          initial={{ opacity: 0, y: 16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.35, ease: FN_EASE }}
          className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm"
        >
          <img
            src={LOGO}
            alt="Food Ninja"
            className="mx-auto mb-3 h-14 w-14 rounded-full border border-slate-200 bg-slate-50 object-contain p-1.5"
          />
          <h1 className="mt-2 text-xl font-black text-slate-900">Your Cart is Empty</h1>
          <p className="mt-1 text-xs text-slate-500">
            Add freshly prepared dishes from our menu to get started.
          </p>

          <div className="mt-6 flex justify-center">
            <Link
              to="/menu"
              className="rounded-lg bg-emerald-600 px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-emerald-700 active:scale-95 shadow-sm"
            >
              Explore Food Menu
            </Link>
          </div>
        </m.div>
      </section>
    );
  }

  const freeLimit = Number(settings.freeDeliveryThreshold) || 499;
  const freePct = Math.min(100, Math.round((totalAmount / freeLimit) * 100));
  const catalogSavings = cartItems.reduce((sum, item) => {
    const unit = Number(item.price ?? item.caloriesPerServing ?? 0);
    const orig = Number(item.originalPrice || 0);
    if (orig > unit && !item.portionSize) {
      return sum + (orig - unit) * (item.quantity || 1);
    }
    return sum;
  }, 0);

  return (
    <section className="min-h-screen bg-slate-50 px-4 py-5 sm:py-7 md:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="mb-4 sm:mb-5 flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl sm:text-2xl font-black text-slate-900">Shopping Cart</h1>
              <span className="rounded-full bg-emerald-100 text-emerald-800 px-2.5 py-0.5 text-xs font-bold border border-emerald-200">
                {dishCount} {dishCount === 1 ? "Dish" : "Dishes"}
              </span>
            </div>
            <p className="mt-1 text-xs font-medium text-slate-500">{summaryLabel}</p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/menu"
              className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 transition"
            >
              <span>+ Add More Dishes</span>
            </Link>
            <span className="text-slate-300">|</span>
            <button
              type="button"
              onClick={() => dispatch(clearCart())}
              className="text-xs font-semibold text-rose-600 hover:text-rose-700 transition flex items-center gap-1 cursor-pointer"
              title="Remove all items from cart"
            >
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
              </svg>
              <span>Clear Cart</span>
            </button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12 items-start">
          <div className="lg:col-span-7 xl:col-span-8 min-w-0 space-y-3.5">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 sm:px-4 py-2.5 text-xs space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                {isFreeDelivery ? (
                  <div className="flex items-center gap-2 text-emerald-800 font-bold">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-600 text-white shrink-0">
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    </span>
                    <span>You've unlocked <strong>FREE Delivery!</strong></span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-slate-700">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 shrink-0">
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <rect x="1" y="3" width="15" height="13" />
                        <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
                        <circle cx="5.5" cy="18.5" r="2.5" />
                        <circle cx="18.5" cy="18.5" r="2.5" />
                      </svg>
                    </span>
                    <span>
                      Add <strong className="text-emerald-800">₹{freeLimit - totalAmount}</strong> more for <strong>FREE Delivery</strong>
                    </span>
                  </div>
                )}
                <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wide">FoodNinja Express</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-emerald-100">
                <m.div
                  initial={{ width: 0 }}
                  animate={{ width: `${freePct}%` }}
                  transition={{ duration: 0.45, ease: FN_EASE }}
                  className="h-full rounded-full bg-emerald-600"
                />
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden divide-y divide-slate-100">
              <AnimatePresence initial={false}>
                {cartItems.map((item, index) => {
                  const itemPrice = item.price ?? item.caloriesPerServing ?? 0;
                  const itemTotal = itemPrice * (item.quantity || 1);
                  const isVeg = item.dietary === "Non-Veg" || item.isVeg === false ? false : true;
                  const cartItemRef = {
                    id: item.id,
                    portionSize: item.portionSize || (item.hasPortions ? "Full" : ""),
                    hasPortions: Boolean(item.hasPortions),
                  };

                  return (
                    <m.div
                      key={`${item.id}-${cartItemRef.portionSize || index}`}
                      layout
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -24 }}
                      transition={{ duration: 0.2, ease: FN_EASE }}
                      className="p-3 sm:p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 hover:bg-slate-50/50 transition"
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <Link
                          to={`/restaurant/${item.id}`}
                          className="h-16 w-16 sm:h-18 sm:w-18 shrink-0 overflow-hidden rounded-xl bg-slate-100 border border-slate-200 group"
                          title={`View ${item.name}`}
                        >
                          <img
                            src={item.image}
                            alt={item.name}
                            loading="lazy"
                            className="h-full w-full object-cover group-hover:scale-105 transition duration-300"
                            onError={(e) => {
                              e.target.src = DEFAULT_DISH_IMAGE;
                            }}
                          />
                        </Link>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <VegBadge isVeg={isVeg} className="inline-flex shrink-0" />

                            <Link
                              to={`/restaurant/${item.id}`}
                              className="font-bold text-slate-900 text-xs sm:text-sm truncate hover:text-emerald-700 transition"
                            >
                              {item.name}
                            </Link>
                          </div>

                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-1 text-[11px] text-slate-500">
                            <span className="whitespace-nowrap">₹{itemPrice} per unit</span>
                            {item.portionSize && (
                              <>
                                <span className="text-slate-300">•</span>
                                <span className="whitespace-nowrap">{formatPortionLabel(item.portionSize, item)}</span>
                              </>
                            )}
                            {(item.cuisine || item.category) && (
                              <>
                                <span className="text-slate-300">•</span>
                                <span className="truncate max-w-[140px]">{item.cuisine || item.category}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-3 sm:gap-4 pl-[76px] sm:pl-0 shrink-0">
                        <div className="flex items-center justify-between rounded-lg border border-emerald-600 bg-emerald-50 px-2 py-1 w-20 text-xs font-bold text-emerald-900">
                          <button
                            type="button"
                            onClick={() => dispatch(removeCart(cartItemRef))}
                            className="h-5 w-5 flex items-center justify-center text-emerald-800 hover:text-emerald-950 hover:bg-emerald-100 rounded transition cursor-pointer text-sm"
                            title="Decrease"
                          >
                            −
                          </button>
                          <m.span
                            key={item.quantity || 1}
                            initial={{ scale: 0.75 }}
                            animate={{ scale: 1 }}
                            transition={FN_SPRING_BOUNCY}
                            className="select-none font-black text-xs text-emerald-950"
                          >
                            {item.quantity || 1}
                          </m.span>
                          <button
                            type="button"
                            onClick={() => dispatch(addCart(item))}
                            disabled={(item.quantity || 1) >= 10}
                            className={`h-5 w-5 flex items-center justify-center rounded transition text-sm cursor-pointer ${
 (item.quantity || 1) >= 10
 ? "text-slate-300 cursor-not-allowed"
 : "text-emerald-800 hover:text-emerald-950 hover:bg-emerald-100"
 }`}
                            title={(item.quantity || 1) >= 10 ? "Maximum 10 per dish" : "Add more"}
                          >
                            +
                          </button>
                        </div>

                        <div className="text-right min-w-[55px] sm:min-w-[65px]">
                          <span className="text-xs sm:text-sm font-black text-slate-900">
                            ₹{itemTotal}
                          </span>
                        </div>
                      </div>
                    </m.div>
                  );
                })}
              </AnimatePresence>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-3 text-xs flex items-center gap-2.5 text-slate-600">
              <svg viewBox="0 0 24 24" className="h-4 w-4 text-emerald-600 shrink-0" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
              </svg>
              <span className="flex-1 text-[11px] text-slate-500">
                Prepared fresh to order with authentic spices & hygienic spill-proof packaging.
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 xl:col-span-4 min-w-0 lg:sticky lg:top-20">
            <aside className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 text-xs space-y-3.5 shadow-sm">
              {catalogSavings > 0 && (
                <div className="flex items-center gap-2 rounded-xl bg-blue-50 border border-blue-200/80 px-3 py-2 text-[11px] font-bold text-blue-800">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white text-[10px]">
                    %
                  </span>
                  <span>You&apos;re saving <strong>₹{catalogSavings}</strong> on this order!</span>
                </div>
              )}

              <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
                <h2 className="text-sm font-black text-slate-900 uppercase tracking-wide">Bill Details</h2>
                <span className="text-[10px] font-bold text-slate-400">{summaryLabel}</span>
              </div>

              <div className="space-y-2.5 text-xs text-slate-600">
                <div className="flex items-center justify-between">
                  <span>Total Dishes</span>
                  <span className="font-bold text-slate-900 tabular-nums">{dishCount}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span>Total Items</span>
                  <span className="font-bold text-slate-900 tabular-nums">{totalItems}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span>Items Subtotal</span>
                  <span className="font-bold text-slate-900 tabular-nums">₹{totalAmount}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1">
                    <span>Delivery Fee</span>
                    {isFreeDelivery && (
                      <span className="rounded bg-emerald-100 px-1 py-0.2 text-[9px] font-bold text-emerald-800">
                        FREE
                      </span>
                    )}
                  </span>
                  {isFreeDelivery ? (
                    <span className="font-bold text-emerald-700">FREE</span>
                  ) : (
                    <span className="font-bold text-slate-900">₹{deliveryFee}</span>
                  )}
                </div>

                <div className="flex items-center justify-between">
                  <span>Packaging / Handling</span>
                  <span className="font-bold text-slate-900">₹{packagingFee}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span>GST ({taxRate}%)</span>
                  <span className="font-bold text-slate-900">₹{taxes}</span>
                </div>

                <div className="flex items-center justify-between text-emerald-700">
                  <span>Discount</span>
                  <span className="font-bold">−₹{discountAmount}</span>
                </div>

                <div className="border-t border-dashed border-slate-200 pt-3">
                  <div className="flex items-baseline justify-between">
                    <div>
                      <span className="text-xs font-bold text-slate-800">Grand Total</span>
                      <span className="block text-[10px] text-slate-400 font-normal">GST and fees shown above</span>
                    </div>
                    <span className="text-xl font-black text-emerald-700">₹{grandTotal}</span>
                  </div>
                </div>
              </div>

              {isStoreClosed ? (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-900 flex items-start gap-2">
                  <svg viewBox="0 0 24 24" className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                  <div>
                    <span className="font-bold block text-rose-800">Restaurant Currently Closed</span>
                    <span className="text-[11px] text-rose-700">{getClosedStoreNotice(settings)}</span>
                  </div>
                </div>
              ) : belowMin ? (
                <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center justify-between">
                  <span>Minimum order value is <strong>₹{settings.minOrderValue}</strong></span>
                  <span className="font-bold text-amber-800">Add ₹{settings.minOrderValue - totalAmount} more</span>
                </div>
              ) : null}

              {canCheckout ? (
                <Link
                  to="/checkout"
                  className="w-full flex items-center justify-between rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-3 text-white text-xs font-bold transition cursor-pointer"
                >
                  <span>PROCEED TO CHECKOUT</span>
                  <span className="flex items-center gap-1 font-black">
                    <span>₹{grandTotal}</span>
                    <span>→</span>
                  </span>
                </Link>
              ) : (
                <button
                  type="button"
                  disabled
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-slate-200 text-slate-500 px-4 py-3 text-xs font-bold cursor-not-allowed select-none"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                  <span>{isStoreClosed ? "STORE CLOSED — ORDERS PAUSED" : `MINIMUM ORDER ₹${settings.minOrderValue || 99}`}</span>
                </button>
              )}

              <div className="pt-1 flex items-center justify-center gap-3 text-[10px] text-slate-400 border-t border-slate-100">
                <span className="flex items-center gap-1">
                  <svg viewBox="0 0 24 24" className="h-3 w-3 text-emerald-600" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  </svg>
                  <span>100% Safe & Secure</span>
                </span>
                <span>•</span>
                <span>Fresh & Hot Guarantee</span>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CartPage;
