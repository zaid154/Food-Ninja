import { useState, useMemo, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { Link, useInRouterContext } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { addCart, removeCart } from "../utils/cartSlice";
import { addWishlist, removeWishlist } from "../utils/wishlistSlice";
import { AnimatePresence, FN_EASE, FN_SPRING, FN_SPRING_BOUNCY, m } from "./MotionPrimitives";
import { useToast } from "./ToastContext";

const SafeLink = ({ to, className, onClick, children }) => {
  const inRouter = useInRouterContext();
  if (inRouter) {
    return (
      <Link to={to} className={className} onClick={onClick}>
        {children}
      </Link>
    );
  }
  return (
    <a href={to} className={className} onClick={onClick}>
      {children}
    </a>
  );
};

const DishCard = ({ data }) => {
  const { id, name, image, price, rating, isVeg, description, inStock } = data;
  const dispatch = useDispatch();
  const { showToast } = useToast();
  const isAvailable = inStock !== false;

  const portionPrices = [price, data.halfPrice, data.quarterPrice]
    .map(Number)
    .filter((amount) => amount > 0);
  const cardPrice =
    data.hasPortions && portionPrices.length ? Math.min(...portionPrices) : price;

  const portionOptions = useMemo(() => {
    if (!data.hasPortions) return [];
    const list = [];
    if (Number(data.quarterPrice) > 0) {
      list.push({ value: "Quarter", label: "Quarter Plate", price: Number(data.quarterPrice) });
    }
    if (Number(data.halfPrice) > 0) {
      list.push({ value: "Half", label: "Half Plate", price: Number(data.halfPrice) });
    }
    list.push({ value: "Full", label: "Full Plate", price: Number(price) });
    return list;
  }, [data, price]);

  const [modalOpen, setModalOpen] = useState(false);
  const [heartBurst, setHeartBurst] = useState(false);
  const burstTimerRef = useRef(null);

  useEffect(() => {
    return () => clearTimeout(burstTimerRef.current);
  }, []);

  useEffect(() => {
    if (!modalOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setModalOpen(false);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [modalOpen]);

  const wishlistItems = useSelector((store) => store.wishlist.item);
  const isLiked = wishlistItems.some((i) => String(i.id) === String(id));

  const cartItems = useSelector((store) => store.cart.item);
  const inCart = cartItems.find(
    (i) =>
      String(i.id) === String(id) &&
      (i.portionSize || (i.hasPortions ? "Full" : "")) === (data.hasPortions ? "Full" : "")
  );
  const cartQty = inCart ? inCart.quantity : 0;

  const dishCartEntries = cartItems.filter((i) => String(i.id) === String(id));
  const totalDishQty = dishCartEntries.reduce((sum, i) => sum + (i.quantity || 1), 0);
  const totalDishAmount = dishCartEntries.reduce(
    (sum, i) => sum + (Number(i.price) || 0) * (i.quantity || 1),
    0
  );

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const portionLabel = data.hasPortions ? "Full" : "";
    dispatch(addCart({ ...data, price, portionSize: portionLabel, caloriesPerServing: data.caloriesPerServing }));
    showToast({
      variant: "cart",
      title: "Added to Cart",
      message: portionLabel ? `${name} (${portionLabel} Plate)` : name,
      image,
      actionLabel: "Cart",
      actionTo: "/cart",
    });
  };

  const handlePortionAdd = (opt) => {
    dispatch(addCart({ ...data, price: opt.price, portionSize: opt.value, caloriesPerServing: data.caloriesPerServing }));
    showToast({
      variant: "cart",
      title: "Added to Cart",
      message: `${name} (${opt.label})`,
      image,
      actionLabel: "Cart",
      actionTo: "/cart",
    });
  };

  const handleRemoveFromCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch(removeCart({ id, portionSize: data.hasPortions ? "Full" : "", hasPortions: Boolean(data.hasPortions) }));
  };

  const handleLike = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isLiked) {
      dispatch(removeWishlist(id));
      showToast({
        variant: "info",
        title: "Removed from Favorites",
        message: name,
        image,
      });
    } else {
      dispatch(addWishlist({ ...data, caloriesPerServing: price }));
      setHeartBurst(true);
      clearTimeout(burstTimerRef.current);
      burstTimerRef.current = setTimeout(() => setHeartBurst(false), 450);
      showToast({
        variant: "wishlist",
        title: "Saved to Favorites",
        message: name,
        image,
        actionLabel: "Wishlist",
        actionTo: "/wishlist",
      });
    }
  };

  const openCustomizeModal = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setModalOpen(true);
  };

  const portionModal = (
    <AnimatePresence>
      {modalOpen && data.hasPortions && (
        <m.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={() => setModalOpen(false)}
          className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center bg-slate-900/45 backdrop-blur-xs sm:p-4"
        >
          <m.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={`portion-modal-title-${id}`}
            initial={{ opacity: 0, y: 28, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={FN_SPRING}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl border border-slate-200/90 bg-white shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
          >
            {/* Compact Header with Dish Thumbnail, Veg Badge, Full Title & Close */}
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 bg-slate-50/70 p-4">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={image}
                  alt={name}
                  className="h-14 w-14 shrink-0 rounded-xl object-cover border border-slate-200/80 shadow-2xs bg-white"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src =
                      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=300&auto=format&fit=crop&q=80";
                  }}
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 mb-1">
                    <span
                      className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-bold border ${
                        isVeg
                          ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                          : "bg-rose-50 text-rose-800 border-rose-200"
                      }`}
                    >
                      <span
                        className={`flex h-2.5 w-2.5 items-center justify-center rounded-2xs border bg-white ${
                          isVeg ? "border-emerald-600" : "border-rose-600"
                        }`}
                      >
                        <span className={`h-1 w-1 rounded-full ${isVeg ? "bg-emerald-600" : "bg-rose-600"}`} />
                      </span>
                      <span>{isVeg ? "Veg" : "Non-Veg"}</span>
                    </span>
                    {data.category && (
                      <span className="text-[10px] font-semibold text-slate-400 truncate">
                        {data.category}
                      </span>
                    )}
                  </div>
                  <h4
                    id={`portion-modal-title-${id}`}
                    className="text-sm font-black text-slate-900 leading-snug"
                  >
                    {name}
                  </h4>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200/80 bg-white text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition cursor-pointer active:scale-95"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Selectable Portion Rows */}
            <div className="overflow-y-auto p-4 space-y-2.5">
              <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <span>Select Portions</span>
                <span>Price</span>
              </div>

              <div className="space-y-2">
                {portionOptions.map((opt) => {
                  const itemInCart = cartItems.find(
                    (i) => String(i.id) === String(id) && (i.portionSize || "Full") === opt.value
                  );
                  const optQty = itemInCart ? itemInCart.quantity : 0;

                  return (
                    <div
                      key={opt.value}
                      className={`flex items-center justify-between rounded-xl border px-3.5 py-3 transition-all duration-200 ${
                        optQty > 0
                          ? "border-emerald-500 bg-emerald-50/70 shadow-2xs"
                          : "border-slate-200/80 bg-white hover:border-emerald-300"
                      }`}
                    >
                      <div>
                        <p className="text-xs font-bold text-slate-900">{opt.label}</p>
                        <p className="text-xs font-black text-emerald-700 mt-0.5 tabular-nums">
                          ₹{opt.price}
                        </p>
                      </div>

                      {optQty > 0 ? (
                        <div className="flex items-center gap-2 rounded-lg border border-emerald-600 bg-white px-2.5 py-1 shadow-2xs">
                          <button
                            type="button"
                            onClick={() => dispatch(removeCart({ id, portionSize: opt.value, hasPortions: true }))}
                            className="text-sm font-bold text-emerald-800 hover:text-emerald-950 px-1 cursor-pointer active:scale-90 transition"
                            aria-label={`Remove one ${opt.label}`}
                            title="Remove one"
                          >
                            −
                          </button>
                          <m.span
                            key={optQty}
                            initial={{ scale: 0.75 }}
                            animate={{ scale: 1 }}
                            transition={FN_SPRING_BOUNCY}
                            className="text-xs font-black text-emerald-950 min-w-[16px] text-center tabular-nums"
                          >
                            {optQty}
                          </m.span>
                          <button
                            type="button"
                            onClick={() => handlePortionAdd(opt)}
                            className="text-sm font-bold text-emerald-800 hover:text-emerald-950 px-1 cursor-pointer active:scale-90 transition"
                            aria-label={`Add one more ${opt.label}`}
                            title="Add one more"
                          >
                            +
                          </button>
                        </div>
                      ) : (
                        <m.button
                          type="button"
                          whileHover={{ scale: 1.03 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handlePortionAdd(opt)}
                          className="inline-flex items-center gap-1 rounded-lg border border-emerald-600 bg-emerald-50/60 hover:bg-emerald-700 hover:text-white text-emerald-800 px-3.5 py-1.5 text-xs font-bold shadow-2xs transition-colors cursor-pointer"
                        >
                          <span>+</span>
                          <span>Add</span>
                        </m.button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Sticky Bottom Summary Bar */}
            <div className="border-t border-slate-100 bg-slate-50/90 px-4 py-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                {totalDishQty > 0 ? (
                  <p className="text-xs font-extrabold text-slate-900 tabular-nums">
                    {totalDishQty} {totalDishQty === 1 ? "item" : "items"} selected •{" "}
                    <span className="text-emerald-700">₹{totalDishAmount}</span>
                  </p>
                ) : (
                  <p className="text-xs font-medium text-slate-500">
                    Starting from <span className="font-bold text-slate-800">₹{cardPrice}</span>
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {totalDishQty > 0 && (
                  <SafeLink
                    to="/cart"
                    onClick={() => setModalOpen(false)}
                    className="rounded-lg border border-emerald-600/80 bg-white px-3 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-50 transition active:scale-95"
                  >
                    View Cart
                  </SafeLink>
                )}
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg bg-emerald-700 hover:bg-emerald-800 px-4 py-1.5 text-xs font-bold text-white shadow-xs transition active:scale-95 cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );

  return (
    <>
      <div className="group relative flex h-full flex-col justify-between rounded-2xl border border-slate-100 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-emerald-200/80 hover:shadow-[0_16px_32px_-12px_rgba(15,23,42,0.16)] motion-reduce:transform-none">
        {/* Dish Image (aspect-[16/10]) */}
        <Link
          to={`/restaurant/${id}`}
          state={{ product: data }}
          className="relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden rounded-t-2xl bg-slate-100"
        >
          <img
            src={image}
            alt={name}
            className={`h-full w-full ${
              data.imageFit === "contain" ? "object-contain p-2.5" : "object-cover"
            } transition-transform duration-300 ease-out group-hover:scale-105 motion-reduce:transform-none`}
            loading="lazy"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src =
                "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=300&auto=format&fit=crop&q=80";
            }}
          />

          {/* Veg / Non-Veg Indicator */}
          <div className="absolute left-3 top-3 rounded-md bg-white/95 p-1 shadow-xs backdrop-blur-sm">
            <div
              className={`flex items-center justify-center h-3 w-3 rounded-xs border ${
                isVeg ? "border-emerald-600" : "border-rose-600"
              } p-[2px]`}
            >
              <div className={`h-1.5 w-1.5 rounded-full ${isVeg ? "bg-emerald-600" : "bg-rose-600"}`} />
            </div>
          </div>

          {/* Wishlist Button with Pop Burst */}
          <m.button
            type="button"
            onClick={handleLike}
            whileHover={{ scale: 1.12 }}
            whileTap={{ scale: 0.84 }}
            animate={heartBurst ? { scale: [1, 1.32, 0.92, 1] } : { scale: 1 }}
            transition={heartBurst ? { duration: 0.36, ease: FN_EASE } : FN_SPRING_BOUNCY}
            className={`absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 shadow-xs transition-colors cursor-pointer ${
              isLiked ? "text-rose-500" : "text-slate-400 hover:text-rose-500"
            }`}
            title="Save to favorites"
            aria-label="Wishlist"
          >
            <AnimatePresence>
              {heartBurst && (
                <m.span
                  aria-hidden="true"
                  initial={{ scale: 0.7, opacity: 0.75 }}
                  animate={{ scale: 1.9, opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.42, ease: FN_EASE }}
                  className="pointer-events-none absolute inset-0 rounded-full border-2 border-rose-400"
                />
              )}
            </AnimatePresence>
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4 relative z-10"
              fill={isLiked ? "currentColor" : "none"}
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 1 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z" />
            </svg>
          </m.button>

          {/* Rating Pill */}
          <div className="absolute bottom-2.5 left-3 inline-flex items-center gap-1 rounded-md bg-emerald-700 px-2 py-0.5 text-[10px] font-bold text-white shadow-xs">
            <span>{rating ? Number(rating).toFixed(1) : "4.3"}</span>
            <svg className="h-2.5 w-2.5 fill-current" viewBox="0 0 20 20" aria-hidden="true">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
          </div>

          {/* Sold Out Overlay */}
          {!isAvailable && (
            <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[1px] flex items-center justify-center rounded-t-2xl">
              <span className="rounded-lg bg-slate-900/90 text-white px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider shadow-md border border-white/20">
                Sold Out
              </span>
            </div>
          )}
        </Link>

        {/* Dish Content with Consistent 2-Line Title & Balanced Footer */}
        <div className="flex flex-1 flex-col justify-between p-4">
          <div>
            <Link to={`/restaurant/${id}`} state={{ product: data }} className="block">
              <h3 className="text-sm sm:text-[15px] font-bold text-slate-900 leading-snug line-clamp-2 min-h-[2.625rem] group-hover:text-emerald-700 transition-colors">
                {name}
              </h3>
            </Link>
            <p className="mt-1 text-xs text-gray-500 line-clamp-2 leading-relaxed">
              {description || "Prepared fresh with authentic herbs and premium ingredients."}
            </p>
          </div>

          {/* Price & Action Footer */}
          <div className="mt-3.5 flex items-center justify-between gap-2 pt-2.5 border-t border-slate-100/80">
            <div className="text-base font-extrabold text-slate-900 tabular-nums transition-colors duration-200 group-hover:text-emerald-950 whitespace-nowrap">
              {data.hasPortions ? `From ₹${cardPrice}` : `₹${price}`}
            </div>

            {!isAvailable ? (
              <span className="rounded-lg bg-slate-100 border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-400">
                Unavailable
              </span>
            ) : data.hasPortions ? (
              <m.button
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={openCustomizeModal}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold shadow-xs transition cursor-pointer whitespace-nowrap active:scale-95 ${
                  totalDishQty > 0
                    ? "bg-emerald-800 text-white ring-2 ring-emerald-500/20"
                    : "bg-emerald-700 hover:bg-emerald-800 text-white"
                }`}
                aria-expanded={modalOpen}
                aria-label="Choose portion size"
              >
                <span>{totalDishQty > 0 ? "Customized" : "Choose Size"}</span>
                {totalDishQty > 0 && (
                  <m.span
                    key={totalDishQty}
                    initial={{ scale: 0.7 }}
                    animate={{ scale: 1 }}
                    transition={FN_SPRING_BOUNCY}
                    className="rounded-full bg-white text-emerald-800 px-1.5 text-[10px] font-black tabular-nums"
                  >
                    {totalDishQty}
                  </m.span>
                )}
              </m.button>
            ) : (
              <AnimatePresence mode="wait" initial={false}>
                {cartQty > 0 ? (
                  <m.div
                    key="stepper"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.15, ease: FN_EASE }}
                    className="flex items-center gap-2 rounded-lg border border-emerald-600 bg-emerald-50/80 px-2.5 py-1"
                  >
                    <button
                      type="button"
                      onClick={handleRemoveFromCart}
                      className="text-sm font-bold text-emerald-800 hover:text-emerald-950 px-1 cursor-pointer active:scale-90"
                      aria-label="Decrease quantity"
                    >
                      −
                    </button>
                    <m.span
                      key={cartQty}
                      initial={{ scale: 0.75, y: -2 }}
                      animate={{ scale: 1, y: 0 }}
                      transition={FN_SPRING_BOUNCY}
                      className="text-xs font-bold text-emerald-900 min-w-[14px] text-center tabular-nums"
                    >
                      {cartQty}
                    </m.span>
                    <button
                      type="button"
                      onClick={handleAddToCart}
                      className="text-sm font-bold text-emerald-800 hover:text-emerald-950 px-1 cursor-pointer active:scale-90"
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </m.div>
                ) : (
                  <m.button
                    key="add-btn"
                    type="button"
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.94 }}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.95 }}
                    transition={{ duration: 0.15, ease: FN_EASE }}
                    onClick={handleAddToCart}
                    className="inline-flex items-center justify-center rounded-lg bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-emerald-800 active:scale-95 transition-colors cursor-pointer"
                  >
                    Add to Cart
                  </m.button>
                )}
              </AnimatePresence>
            )}
          </div>
        </div>
      </div>

      {typeof document !== "undefined" ? createPortal(portionModal, document.body) : null}
    </>
  );
};

export default DishCard;
