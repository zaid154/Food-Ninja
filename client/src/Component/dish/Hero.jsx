import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, FN_EASE, FN_SPRING, FN_SPRING_BOUNCY, m } from "../MotionPrimitives";
import { VegBadge } from "../SharedUI";

const DishHero = ({
  product,
  mainDishImg,
  isVegDish,
  isLiked,
  onLike,
  displayRating,
  hasNumericRating,
  ratingCountLabel,
  prepTimeText,
  portionOptions,
  portionKey,
  selectedPortionOption,
  onSelectPortion,
  price,
  cartQty,
  onAddToCart,
  onRemoveFromCart,
}) => {
  const [heartBurst, setHeartBurst] = useState(false);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [isPortraitImg, setIsPortraitImg] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const burstTimerRef = useRef(null);

  const galleryImages = Array.isArray(product?.images) && product.images.length > 0
    ? product.images
    : [mainDishImg];
  const activeDishImg = galleryImages[selectedImageIdx] || mainDishImg;

  useEffect(() => {
    setSelectedImageIdx(0);
    setIsPortraitImg(false);
  }, [product?.id]);

  useEffect(() => {
    setIsPortraitImg(false);
  }, [activeDishImg]);

  useEffect(() => {
    if (!lightboxOpen) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") setLightboxOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxOpen]);

  useEffect(() => () => clearTimeout(burstTimerRef.current), []);

  const handleLikeClick = () => {
    if (!isLiked) {
      setHeartBurst(true);
      clearTimeout(burstTimerRef.current);
      burstTimerRef.current = setTimeout(() => setHeartBurst(false), 450);
    }
    onLike();
  };

  return (
  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-9 items-start mb-8">
    <m.div
      initial={{ opacity: 0, scale: 0.97, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.42, ease: FN_EASE }}
      className="lg:col-span-6 w-full lg:sticky lg:top-24 space-y-3"
    >
      <div className="relative w-full h-[260px] sm:h-[340px] lg:h-[420px] rounded-2xl sm:rounded-3xl overflow-hidden bg-slate-900 border border-slate-200/80 shadow-md group hover:shadow-xl hover:border-slate-300 transition-all duration-300">
        {(product.imageFit === "contain" || isPortraitImg) && (
          <img
            src={activeDishImg}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover blur-2xl opacity-65 saturate-125"
          />
        )}
        <img
          src={activeDishImg}
          alt={product.name}
          onClick={() => setLightboxOpen(true)}
          onLoad={(e) => {
            const { naturalWidth, naturalHeight } = e.currentTarget;
            setIsPortraitImg(naturalHeight > naturalWidth);
          }}
          className={`relative z-0 h-full w-full cursor-zoom-in ${
 product.imageFit === "contain" || isPortraitImg
 ? "object-contain p-2.5 drop-shadow-[0_12px_28px_rgba(0,0,0,0.35)]"
 : "object-cover object-center"
 } transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:group-hover:scale-100`}
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-slate-950/65 via-slate-950/15 to-transparent"
          aria-hidden="true"
        />
        {Number(product.originalPrice) > price && (!product.hasPortions || portionKey === "Full") && (
          <span className="absolute left-3.5 bottom-3.5 rounded-lg bg-red-600/95 backdrop-blur-xs px-2.5 py-1 text-[11px] font-bold tracking-wide text-white shadow-sm">
            {Math.round(((product.originalPrice - price) / product.originalPrice) * 100)}% OFF
          </span>
        )}
        <span className="absolute right-3.5 bottom-3.5 inline-flex items-center gap-1.5 rounded-lg bg-white/95 backdrop-blur-xs px-2.5 py-1 text-[11px] font-bold text-slate-800 shadow-sm">
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-red-600" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" strokeLinecap="round" />
          </svg>
          <span>{prepTimeText}</span>
        </span>
        <m.button
          type="button"
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.84 }}
          animate={heartBurst ? { scale: [1, 1.32, 0.92, 1] } : { scale: 1 }}
          transition={heartBurst ? { duration: 0.36, ease: FN_EASE } : FN_SPRING_BOUNCY}
          onClick={handleLikeClick}
          className={`absolute right-3.5 top-3.5 sm:right-4 sm:top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 ${
 isLiked ? "text-rose-500" : "text-slate-400 hover:text-rose-500"
 }`}
          title="Save to favorites"
          aria-label="Wishlist"
          aria-pressed={isLiked}
        >
          <AnimatePresence>
            {heartBurst && (
              <m.span
                aria-hidden="true"
                initial={{ scale: 0.75, opacity: 0.9 }}
                animate={{ scale: 2.15, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.55, ease: FN_EASE }}
                className="pointer-events-none absolute inset-0 rounded-full border-2 border-rose-500 bg-rose-400/25"
              />
            )}
          </AnimatePresence>
          <svg viewBox="0 0 24 24" className="h-5 w-5 relative z-10" fill={isLiked ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
            <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 1 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z" />
          </svg>
        </m.button>
      </div>
      {galleryImages.length > 1 && (
        <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
          {galleryImages.map((imgUrl, idx) => (
            <button
              key={`${imgUrl}-${idx}`}
              type="button"
              onClick={() => setSelectedImageIdx(idx)}
              aria-label={`View photo ${idx + 1}`}
              className={`h-14 w-18 shrink-0 overflow-hidden rounded-xl border-2 transition cursor-pointer ${
 idx === selectedImageIdx
 ? "border-slate-900 ring-2 ring-slate-900/15 shadow-xs"
 : "border-slate-200 opacity-75 hover:opacity-100"
 }`}
            >
              <img src={imgUrl} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </m.div>

    <m.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.42, delay: 0.06, ease: FN_EASE }}
      className="lg:col-span-6 flex flex-col space-y-4"
    >
      <div className="flex flex-wrap items-center gap-2.5">
        <VegBadge isVeg={isVegDish} showLabel size="md" />
        {(product.cuisine || product.category) && (
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
            {product.cuisine && product.category ? `${product.cuisine} · ${product.category}` : product.cuisine || product.category}
          </span>
        )}
      </div>

      <div>
        <h1 className="text-2xl sm:text-[30px] font-black tracking-tight text-slate-900 leading-tight">{product.name}</h1>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 mt-2.5 text-xs text-slate-600">
          {hasNumericRating ? (
            <div className="inline-flex items-center gap-1 font-bold text-slate-900">
              <svg className="h-3.5 w-3.5 fill-amber-400 text-amber-400" viewBox="0 0 20 20" aria-hidden="true">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              <span>{displayRating}</span>
              <span className="font-medium text-slate-500">{ratingCountLabel}</span>
            </div>
          ) : (
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700">
              {displayRating} · {ratingCountLabel}
            </span>
          )}
          <span className="text-slate-300" aria-hidden="true">•</span>
          <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-slate-400" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" strokeLinecap="round" />
            </svg>
            <span>{prepTimeText} prep &amp; delivery</span>
          </span>
          {product.caloriesPerServing && (
            <>
              <span className="text-slate-300" aria-hidden="true">•</span>
              <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-amber-500" fill="currentColor" aria-hidden="true">
                  <path d="M12 2c.5 2.5 3 4.5 3 8a6 6 0 1 1-12 0c0-3.5 2.5-5.5 3-8a3 3 0 0 0 6 0z" />
                </svg>
                <span>{product.caloriesPerServing} kcal</span>
              </span>
            </>
          )}
        </div>
      </div>

      <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
        {product.description || "Freshly prepared to order in our kitchen."}
      </p>

      {portionOptions.length > 0 && (
        <fieldset className="rounded-xl border border-slate-200 bg-white p-2.5">
          <legend className="px-1.5 text-[11px] font-bold text-slate-800">Choose portion</legend>
          <div className="grid grid-cols-3 gap-2">
            {portionOptions.map((opt) => {
              const active = portionKey === opt.value;
              return (
                <m.button
                  key={opt.value}
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => onSelectPortion(opt.value)}
                  aria-pressed={active}
                  className={`relative rounded-lg border px-2 py-2 text-center transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
 active ? "border-transparent text-slate-950" : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
 }`}
                >
                  {active && (
                    <m.span
                      layoutId="dish-portion-indicator"
                      transition={FN_SPRING}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-lg border-2 border-slate-900 bg-red-50/70"
                    />
                  )}
                  <span className="relative z-10 block text-[11px] font-bold whitespace-nowrap">{opt.label}</span>
                  <span className="relative z-10 mt-0.5 block text-xs font-black tabular-nums">₹{opt.price}</span>
                </m.button>
              );
            })}
          </div>
        </fieldset>
      )}

      <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <m.span
              key={price}
              initial={{ opacity: 0.55, y: -3 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18 }}
              className="text-2xl font-black text-slate-900 tabular-nums"
            >
              ₹{price}
            </m.span>
            {product.hasPortions && selectedPortionOption && (
              <span className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-700 whitespace-nowrap shrink-0">
                {selectedPortionOption.label}
              </span>
            )}
            {(!product.hasPortions || portionKey === "Full") && Number(product.originalPrice) > price && (
              <>
                <span className="text-sm font-semibold text-slate-400 line-through">₹{product.originalPrice}</span>
                <span className="text-xs font-bold text-red-700 bg-red-50 border border-red-200/80 px-2.5 py-0.5 rounded-full whitespace-nowrap">
                  Save ₹{product.originalPrice - price} ({Math.round(((product.originalPrice - price) / product.originalPrice) * 100)}% OFF)
                </span>
              </>
            )}
          </div>
          <span className="text-[11px] font-medium text-slate-400 whitespace-nowrap">GST &amp; packaging at checkout</span>
        </div>

        {product.inStock === false ? (
          <div className="flex items-center justify-center rounded-lg bg-slate-200 text-slate-500 px-4 py-2.5 text-xs font-bold">
            Currently Sold Out
          </div>
        ) : cartQty > 0 ? (
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-2.5 py-2 w-24 shrink-0">
                <button type="button" onClick={onRemoveFromCart} className="text-base font-bold text-slate-500 hover:text-slate-900 cursor-pointer leading-none" title="Remove one" aria-label="Decrease quantity">
                  −
                </button>
                <m.span key={cartQty} initial={{ scale: 0.8 }} animate={{ scale: 1 }} transition={FN_SPRING_BOUNCY} className="text-sm font-black text-slate-900 select-none tabular-nums">
                  {cartQty}
                </m.span>
                <button type="button" onClick={onAddToCart} className="text-base font-bold text-slate-500 hover:text-slate-900 cursor-pointer leading-none" title="Add one more" aria-label="Increase quantity">
                  +
                </button>
              </div>
              <span className="text-xs font-semibold text-slate-600">
                {cartQty}{" "}
                {selectedPortionOption
                  ? `${selectedPortionOption.label.replace(" Plate", "")} ${cartQty === 1 ? "Plate" : "Plates"} in cart`
                  : "in cart"}
              </span>
            </div>
            <Link to="/cart" className="text-xs font-bold text-red-600 hover:text-red-700 hover:underline whitespace-nowrap">
              View Cart →
            </Link>
          </div>
        ) : (
          <m.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            onClick={onAddToCart}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-slate-900 hover:bg-red-600 text-white px-5 py-3 text-xs sm:text-sm font-bold shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 motion-reduce:transform-none"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.3" aria-hidden="true">
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
            <span>{selectedPortionOption ? `Add ${selectedPortionOption.label} to Cart` : "Add to Cart"}</span>
          </m.button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-slate-700">
        {[
          { title: "Cooked Fresh", sub: "Prepared on order", icon: "M12 2c.5 2.5 3 4.5 3 8a6 6 0 1 1-12 0c0-3.5 2.5-5.5 3-8a3 3 0 0 0 6 0z" },
          { title: "Est. Delivery", sub: prepTimeText, icon: "M12 7v5l3 2M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z" },
          { title: "Sealed Packaging", sub: "Food-grade box", icon: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" },
        ].map((b) => (
          <div key={b.title} className="flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-white px-3 py-2.5 shadow-2xs">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-slate-700 shrink-0">
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={b.icon} />
              </svg>
            </div>
            <div className="leading-tight min-w-0">
              <div className="text-[11px] font-bold text-slate-900">{b.title}</div>
              <div className="text-[10px] text-slate-500">{b.sub}</div>
            </div>
          </div>
        ))}
      </div>
    </m.div>

    <AnimatePresence>
      {lightboxOpen && (
        <m.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={product.name}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close photo preview"
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 transition cursor-pointer"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M18 6 6 18M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <img
            src={activeDishImg}
            alt={product.name}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-full rounded-2xl object-contain shadow-2xl"
          />
        </m.div>
      )}
    </AnimatePresence>
  </div>
  );
};

export default DishHero;
