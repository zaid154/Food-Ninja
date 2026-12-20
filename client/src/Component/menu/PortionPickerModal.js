import { createPortal } from "react-dom";
import { DEFAULT_DISH_IMAGE } from "../../utils/Constants";
import { AnimatePresence, FN_SPRING, FN_SPRING_BOUNCY, m } from "../MotionPrimitives";
import { SafeLink, VegBadge } from "../SharedUI";

const PortionPickerModal = ({
  isOpen,
  onClose,
  dish,
  portionOptions,
  cartItems,
  cardPrice,
  totalDishQty,
  totalDishAmount,
  onAddPortion,
  onRemovePortion,
}) => {
  if (typeof document === "undefined") return null;
  const { id, name, image, isVeg, category } = dish;

  return createPortal(
    <AnimatePresence>
      {isOpen && dish.hasPortions && (
        <m.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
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
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 bg-slate-50/70 p-4">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={image}
                  alt={name}
                  className="h-14 w-14 shrink-0 rounded-xl object-cover border border-slate-200/80 shadow-2xs bg-white"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = DEFAULT_DISH_IMAGE;
                  }}
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 mb-1">
                    <VegBadge isVeg={isVeg} showLabel size="xs" />
                    {category && <span className="text-[10px] font-semibold text-slate-400 truncate">{category}</span>}
                  </div>
                  <h4 id={`portion-modal-title-${id}`} className="text-sm font-black text-slate-900 leading-snug">
                    {name}
                  </h4>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200/80 bg-white text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition cursor-pointer active:scale-95"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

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
                        <p className="text-xs font-black text-emerald-700 mt-0.5 tabular-nums">₹{opt.price}</p>
                      </div>

                      {optQty > 0 ? (
                        <div className="flex items-center gap-2 rounded-lg border border-emerald-600 bg-white px-2.5 py-1 shadow-2xs">
                          <button
                            type="button"
                            onClick={() => onRemovePortion(opt)}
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
                            onClick={() => onAddPortion(opt)}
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
                          onClick={() => onAddPortion(opt)}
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
                    onClick={onClose}
                    className="rounded-lg border border-emerald-600/80 bg-white px-3 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-50 transition active:scale-95"
                  >
                    View Cart
                  </SafeLink>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg bg-emerald-700 hover:bg-emerald-800 px-4 py-1.5 text-xs font-bold text-white shadow-xs transition active:scale-95 cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>,
    document.body
  );
};

export default PortionPickerModal;
