import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, FN_SPRING, m } from "./MotionPrimitives";

const ToastContext = createContext(null);

const NOOP_TOAST = {
  showToast: () => {},
  dismissToast: () => {},
};

const VARIANT_STYLES = {
  cart: {
    ring: "border-emerald-200/90",
    badge: "bg-emerald-600 text-white",
    accent: "bg-emerald-500",
    icon: (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.4">
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
      </svg>
    ),
  },
  wishlist: {
    ring: "border-rose-200/90",
    badge: "bg-rose-500 text-white",
    accent: "bg-rose-500",
    icon: (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current">
        <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 1 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z" />
      </svg>
    ),
  },
  info: {
    ring: "border-slate-200/90",
    badge: "bg-slate-900 text-white",
    accent: "bg-slate-800",
    icon: (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.4">
        <circle cx="12" cy="12" r="9" />
        <path strokeLinecap="round" d="M12 8h.01M12 12v4" />
      </svg>
    ),
  },
  warning: {
    ring: "border-amber-200/90",
    badge: "bg-amber-500 text-white",
    accent: "bg-amber-500",
    icon: (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.4">
        <path strokeLinecap="round" d="M12 9v4m0 4h.01" />
      </svg>
    ),
  },
  error: {
    ring: "border-rose-200/90",
    badge: "bg-rose-600 text-white",
    accent: "bg-rose-600",
    icon: (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.4">
        <path strokeLinecap="round" d="M18 6 6 18M6 6l12 12" />
      </svg>
    ),
  },
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef(new Map());
  const idCounterRef = useRef(0);

  const dismissToast = useCallback((id) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    ({ title, message = "", image = "", variant = "cart", actionLabel = "", actionTo = "", duration = 2800 }) => {
      const id = ++idCounterRef.current;
      setToasts((prev) => [...prev.slice(-2), { id, title, message, image, variant, actionLabel, actionTo }]);

      const timer = setTimeout(() => {
        dismissToast(id);
      }, duration);
      timersRef.current.set(id, timer);

      return id;
    },
    [dismissToast]
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, []);

  return (
    <ToastContext.Provider value={{ showToast, dismissToast }}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="pointer-events-none fixed bottom-4 inset-x-4 sm:inset-x-auto sm:bottom-5 sm:right-5 z-[110] flex flex-col gap-2.5 sm:w-[340px]"
      >
        <AnimatePresence mode="popLayout">
          {toasts.map((toast) => {
            const style = VARIANT_STYLES[toast.variant] || VARIANT_STYLES.info;
            return (
              <m.div
                key={toast.id}
                layout
                role="status"
                initial={{ opacity: 0, y: 20, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: 24, scale: 0.95 }}
                transition={FN_SPRING}
                className={`pointer-events-auto relative overflow-hidden rounded-2xl border ${style.ring} bg-white/95 backdrop-blur-md p-3 shadow-[0_18px_40px_-14px_rgba(15,23,42,0.22)]`}
              >
                <div className="flex items-center gap-3">
                  {toast.image ? (
                    <div className="relative h-10 w-10 shrink-0">
                      <img
                        src={toast.image}
                        alt=""
                        className="h-10 w-10 rounded-xl object-cover border border-slate-100"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                      <span
                        className={`absolute -bottom-1 -right-1 flex h-4.5 w-4.5 items-center justify-center rounded-full border-2 border-white shadow-xs ${style.badge}`}
                      >
                        {style.icon}
                      </span>
                    </div>
                  ) : (
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl shadow-2xs ${style.badge}`}
                    >
                      {style.icon}
                    </span>
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-extrabold text-slate-900 truncate">{toast.title}</p>
                    {toast.message && (
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">{toast.message}</p>
                    )}
                  </div>

                  {toast.actionLabel && toast.actionTo && (
                    <Link
                      to={toast.actionTo}
                      onClick={() => dismissToast(toast.id)}
                      className="shrink-0 rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[11px] font-bold text-emerald-700 hover:bg-emerald-100 transition"
                    >
                      {toast.actionLabel}
                    </Link>
                  )}

                  <button
                    type="button"
                    onClick={() => dismissToast(toast.id)}
                    className="shrink-0 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition cursor-pointer"
                    aria-label="Dismiss notification"
                  >
                    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path strokeLinecap="round" d="M18 6 6 18M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <m.span
                  aria-hidden="true"
                  initial={{ scaleX: 1 }}
                  animate={{ scaleX: 0 }}
                  transition={{ duration: 2.8, ease: "linear" }}
                  style={{ transformOrigin: "left" }}
                  className={`absolute bottom-0 left-0 right-0 h-[2px] opacity-65 ${style.accent}`}
                />
              </m.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
};

/**
 * Access toast notifications safely even when a component mounts standalone in tests.
 */
export const useToast = () => {
  const ctx = useContext(ToastContext);
  return ctx || NOOP_TOAST;
};
