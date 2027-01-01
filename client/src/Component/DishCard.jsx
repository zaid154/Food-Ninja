import { useState, useMemo, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { addCart, removeCart } from "../utils/cartSlice";
import { addWishlist, removeWishlist } from "../utils/wishlistSlice";
import { DEFAULT_DISH_IMAGE, optimizeImageUrl } from "../utils/Constants";
import { getPortionOptions } from "../utils/orderPricing";
import { AnimatePresence, FN_EASE, FN_SPRING_BOUNCY, m } from "./MotionPrimitives";
import { VegBadge, useEscapeKey } from "./SharedUI";
import { useToast } from "./ToastContext";
import PortionPickerModal from "./menu/PortionPickerModal";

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

  const portionOptions = useMemo(() => getPortionOptions(data), [data]);

  const [modalOpen, setModalOpen] = useState(false);
  const [heartBurst, setHeartBurst] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const imgRef = useRef(null);
  const burstTimerRef = useRef(null);

  useEffect(() => {
    if (imgRef.current?.complete && imgRef.current?.naturalWidth > 0) {
      setImgLoaded(true);
    } else {
      setImgLoaded(false);
    }
  }, [image]);

  useEffect(() => {
    return () => clearTimeout(burstTimerRef.current);
  }, []);

  useEscapeKey(modalOpen, () => setModalOpen(false));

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

  const addToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const portion = data.hasPortions ? "Full" : "";
    dispatch(addCart({ ...data, price, portionSize: portion, caloriesPerServing: data.caloriesPerServing }));
    showToast({
      variant: "cart",
      title: "Added to Cart",
      message: portion ? `${name} (${portion} Plate)` : name,
      image,
      actionLabel: "Cart",
      actionTo: "/cart",
    });
  };

  const addPortion = (opt) => {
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

  const removeItem = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch(removeCart({ id, portionSize: data.hasPortions ? "Full" : "", hasPortions: Boolean(data.hasPortions) }));
  };

  const toggleLike = (e) => {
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

  return (
    <>
      <div className="group relative flex h-full flex-col justify-between rounded-2xl border border-slate-100 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-red-200 hover:shadow-[0_16px_32px_-12px_rgba(15,23,42,0.16)] motion-reduce:transform-none">
        <Link
          to={`/restaurant/${id}`}
          state={{ product: data }}
          className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-t-2xl bg-slate-100"
        >
          {!imgLoaded && (
            <div className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center bg-slate-100" aria-hidden="true">
              <div className="skeleton h-full w-full" style={{ position: "absolute", inset: 0 }} />
              <div className="relative z-10 flex flex-col items-center gap-1.5">
                <span className="h-7 w-7 rounded-full border-2 border-red-200 border-t-[#E23744] animate-spin" />
                <span className="text-[10px] font-bold tracking-wide text-slate-400">Plating dish...</span>
              </div>
            </div>
          )}
          <img
            ref={imgRef}
            src={optimizeImageUrl(image, 450)}
            alt={name}
            onLoad={() => setImgLoaded(true)}
            decoding="async"
            className={`h-full w-full ${
 data.imageFit === "contain" ? "object-contain p-2.5" : "object-cover object-center"
 } transition-all duration-500 ease-out group-hover:scale-105 motion-reduce:transform-none ${
              imgLoaded ? "opacity-100" : "opacity-0"
            }`}
            loading="lazy"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = DEFAULT_DISH_IMAGE;
              setImgLoaded(true);
            }}
          />

          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-slate-950/60 via-slate-950/15 to-transparent"
            aria-hidden="true"
          />

          <VegBadge
            isVeg={isVeg}
            className="absolute left-2.5 top-2.5 inline-flex rounded-md bg-white/95 backdrop-blur-xs p-1 shadow-xs"
          />

          <m.button
            type="button"
            onClick={toggleLike}
            whileHover={{ scale: 1.12 }}
            whileTap={{ scale: 0.84 }}
            animate={heartBurst ? { scale: [1, 1.32, 0.92, 1] } : { scale: 1 }}
            transition={heartBurst ? { duration: 0.36, ease: FN_EASE } : FN_SPRING_BOUNCY}
            className={`absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-white/95 backdrop-blur-xs shadow-xs transition-colors cursor-pointer ${
 isLiked ? "text-rose-500" : "text-slate-400 hover:text-rose-500"
 }`}
            title="Save to favorites"
            aria-label="Wishlist"
          >
            <AnimatePresence>
              {heartBurst && (
                <m.span
                  aria-hidden="true"
                  initial={{ scale: 0.75, opacity: 0.9 }}
                  animate={{ scale: 2.1, opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.55, ease: FN_EASE }}
                  className="pointer-events-none absolute inset-0 rounded-full border-2 border-rose-500 bg-rose-400/25"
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

          {Number(data.originalPrice) > Number(price) && (
            <div className="absolute bottom-2.5 left-3 inline-flex items-center gap-1 rounded-md bg-[#E23744]/95 px-2 py-0.5 text-[10px] font-extrabold tracking-wide text-white shadow-xs">
              {Math.round(((Number(data.originalPrice) - Number(price)) / Number(data.originalPrice)) * 100)}% OFF
            </div>
          )}

          {data.deliveryTime && (
            <div className="absolute bottom-2.5 right-3 inline-flex items-center gap-1 rounded-md bg-white/95 backdrop-blur-xs px-2 py-0.5 text-[10px] font-bold text-slate-800 shadow-xs">
              <svg viewBox="0 0 24 24" className="h-3 w-3 text-[#E23744]" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" strokeLinecap="round" />
              </svg>
              <span>{data.deliveryTime}</span>
            </div>
          )}

          {!isAvailable && (
            <div className="absolute inset-0 bg-slate-900/45 flex items-center justify-center rounded-t-2xl">
              <span className="rounded-lg bg-slate-900/90 text-white px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider shadow-md border border-white/20">
                Sold Out
              </span>
            </div>
          )}
        </Link>

        <div className="flex flex-1 flex-col justify-between p-4">
          <div>
            {(data.cuisine || data.caloriesPerServing) && (
              <div className="mb-1 flex items-center justify-between gap-2 text-[11px] font-semibold text-slate-400">
                <span className="truncate">{data.cuisine || data.category}</span>
                {Number(data.caloriesPerServing) > 0 && (
                  <span className="shrink-0 tabular-nums">{data.caloriesPerServing} kcal</span>
                )}
              </div>
            )}
            <div className="flex items-start justify-between gap-2">
              <Link to={`/restaurant/${id}`} state={{ product: data }} className="block min-w-0 flex-1">
                <h3 className="text-sm sm:text-[15px] font-bold text-slate-900 leading-snug line-clamp-2 min-h-[2.5rem] group-hover:text-red-700 transition-colors">
                  {name}
                </h3>
              </Link>
              {Number(rating) > 0 && (
                <div className="mt-0.5 inline-flex shrink-0 items-center gap-1 rounded-md bg-red-700 px-1.5 py-0.5 text-[10px] font-bold text-white shadow-xs">
                  <span>{Number(rating).toFixed(1)}</span>
                  <svg className="h-2.5 w-2.5 fill-current" viewBox="0 0 20 20" aria-hidden="true">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                </div>
              )}
            </div>
            <p className="mt-1 text-xs text-slate-500 line-clamp-2 leading-relaxed">
              {description || "Freshly prepared to order in our kitchen."}
            </p>
          </div>

          <div className="mt-3.5 flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
            <div className="flex items-baseline gap-1.5 whitespace-nowrap">
              <span className="text-base font-extrabold text-slate-900 tabular-nums transition-colors duration-200 group-hover:text-red-950">
                {data.hasPortions ? `From ₹${cardPrice}` : `₹${price}`}
              </span>
              {!data.hasPortions && Number(data.originalPrice) > Number(price) && (
                <span className="text-xs font-medium text-slate-400 line-through tabular-nums">
                  ₹{data.originalPrice}
                </span>
              )}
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
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer whitespace-nowrap active:scale-95 ${
 totalDishQty > 0
 ? "bg-red-800 text-white ring-2 ring-red-500/20"
 : "bg-red-700 hover:bg-red-800 text-white"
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
                    className="rounded-full bg-white text-red-800 px-1.5 text-[10px] font-black tabular-nums"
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
                    className="flex items-center gap-2 rounded-lg border border-red-600 bg-red-50 px-2.5 py-1"
                  >
                    <button
                      type="button"
                      onClick={removeItem}
                      className="text-sm font-bold text-red-800 hover:text-red-950 px-1 cursor-pointer active:scale-90"
                      aria-label="Decrease quantity"
                    >
                      −
                    </button>
                    <m.span
                      key={cartQty}
                      initial={{ scale: 0.75, y: -2 }}
                      animate={{ scale: 1, y: 0 }}
                      transition={FN_SPRING_BOUNCY}
                      className="text-xs font-bold text-red-900 min-w-[14px] text-center tabular-nums"
                    >
                      {cartQty}
                    </m.span>
                    <button
                      type="button"
                      onClick={addToCart}
                      className="text-sm font-bold text-red-800 hover:text-red-950 px-1 cursor-pointer active:scale-90"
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
                    onClick={addToCart}
                    aria-label="Add to Cart"
                    className="inline-flex items-center justify-center gap-1 rounded-lg border border-[#E23744] bg-white px-4 py-1.5 text-xs font-extrabold uppercase tracking-wide text-[#E23744] shadow-xs hover:bg-[#E23744] hover:text-white active:scale-95 transition-colors cursor-pointer"
                  >
                    <span className="leading-none">Add</span>
                    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                  </m.button>
                )}
              </AnimatePresence>
            )}
          </div>
        </div>
      </div>

      <PortionPickerModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        dish={data}
        portionOptions={portionOptions}
        cartItems={cartItems}
        cardPrice={cardPrice}
        totalDishQty={totalDishQty}
        totalDishAmount={totalDishAmount}
        onAddPortion={addPortion}
        onRemovePortion={(opt) => dispatch(removeCart({ id, portionSize: opt.value, hasPortions: true }))}
      />
    </>
  );
};

export default DishCard;
