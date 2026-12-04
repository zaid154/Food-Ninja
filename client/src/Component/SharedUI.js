import { useState, useEffect } from "react";
import { Link, useInRouterContext } from "react-router-dom";
import { fetchStoreSettings } from "../utils/settingsClient";

/**
 * Renders a React Router Link when inside a router, falling back safely to <a> in isolated tests.
 */
export const SafeLink = ({ to, className, onClick, children }) => {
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

/**
 * Invokes onEscape whenever the Escape key is pressed while active is true.
 */
export const useEscapeKey = (active, onEscape) => {
  useEffect(() => {
    if (!active) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onEscape();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [active, onEscape]);
};

const ORDER_STATUS_STYLES = {
  delivered: { badge: "bg-emerald-50 text-emerald-800 border-emerald-200", dot: "bg-emerald-600", label: "Delivered" },
  "out for delivery": { badge: "bg-sky-50 text-sky-800 border-sky-200", dot: "bg-sky-600", label: "Out for delivery" },
  preparing: { badge: "bg-amber-50 text-amber-800 border-amber-200", dot: "bg-amber-600", label: "Preparing" },
  cancelled: { badge: "bg-rose-50 text-rose-800 border-rose-200", dot: "bg-rose-600", label: "Cancelled" },
  placed: { badge: "bg-slate-100 text-slate-800 border-slate-200", dot: "bg-slate-600", label: "Placed" },
};

/**
 * Shared order fulfillment status badge styles with optional caller label overrides.
 */
export const getOrderStatusMeta = (status, labelOverrides = {}) => {
  const key = String(status || "Placed").trim().toLowerCase();
  const base = ORDER_STATUS_STYLES[key] || ORDER_STATUS_STYLES.placed;
  return labelOverrides[key] ? { ...base, label: labelOverrides[key] } : base;
};

/**
 * Subscribes a component to cached store settings and live admin updates.
 */
export const useStoreSettings = (
  initialSettings = null,
  { pollIntervalMs = 0, listenUpdates = true, watchKey = null } = {}
) => {
  const [settings, setSettings] = useState(initialSettings);

  useEffect(() => {
    let active = true;
    const loadSettings = (force = false) => {
      fetchStoreSettings({ force }).then((next) => {
        if (!active || !next) return;
        setSettings((prev) =>
          prev && typeof prev === "object" ? { ...prev, ...next } : next
        );
      });
    };

    const handleUpdated = () => loadSettings(true);
    loadSettings(false);

    const interval = pollIntervalMs > 0 ? setInterval(() => loadSettings(false), pollIntervalMs) : null;
    if (listenUpdates) {
      window.addEventListener("store_settings_updated", handleUpdated);
    }

    return () => {
      active = false;
      if (interval) clearInterval(interval);
      if (listenUpdates) {
        window.removeEventListener("store_settings_updated", handleUpdated);
      }
    };
  }, [pollIntervalMs, listenUpdates, watchKey]);

  return [settings, setSettings];
};

/**
 * Shared FoodNinja Veg / Non-Veg dietary square indicator (icon-only or labeled pill).
 */
export const VegBadge = ({ isVeg = true, showLabel = false, size = "sm", pill = false, className = "" }) => {
  const borderClass = isVeg ? "border-emerald-600" : "border-rose-600";
  const dotClass = isVeg ? "bg-emerald-600" : "bg-rose-600";
  const boxSize = size === "md" ? "h-3.5 w-3.5 border-2 p-[1.5px]" : size === "xs" ? "h-2.5 w-2.5 border" : "h-3 w-3 border p-[2px]";
  const dotSize = size === "xs" ? "h-1 w-1" : "h-1.5 w-1.5";

  const icon = (
    <span className={`inline-flex items-center justify-center rounded-xs bg-white shrink-0 ${boxSize} ${borderClass}`}>
      <span className={`rounded-full ${dotSize} ${dotClass}`} />
    </span>
  );

  if (!showLabel && !pill) {
    return <span className={className}>{icon}</span>;
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border font-bold ${
        size === "md" ? "px-2.5 py-0.5 text-xs shadow-2xs" : "px-1.5 py-0.5 text-[10px]"
      } ${
        isVeg
          ? "bg-emerald-50 text-emerald-800 border-emerald-200"
          : "bg-rose-50 text-rose-800 border-rose-200"
      } ${className}`}
    >
      {icon}
      <span>{isVeg ? "Veg" : "Non-Veg"}</span>
    </span>
  );
};

/**
 * Shared lightweight CSS border spinner for submit buttons and inline pills.
 */
export const InlineSpinner = ({ className = "h-3.5 w-3.5 border-white/40 border-t-white" }) => (
  <span className={`inline-block rounded-full border-2 animate-spin shrink-0 ${className}`} aria-hidden="true" />
);

/**
 * Responsive skeleton loading grid matching DishCard dimensions across Home and Menu.
 */
export const DishCardSkeletonGrid = ({
  count = 4,
  gridClass = "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6",
}) => (
  <div className={gridClass}>
    {Array.from({ length: count }).map((_, idx) => (
      <div key={idx} className="rounded-2xl border border-slate-100 bg-white overflow-hidden shadow-xs">
        <div className="aspect-[16/10] w-full skeleton" />
        <div className="p-4 space-y-2.5">
          <div className="h-4 w-3/4 rounded skeleton" />
          <div className="h-3 w-5/6 rounded skeleton" />
          <div className="flex items-center justify-between pt-2.5 border-t border-slate-100/80">
            <div className="h-5 w-14 rounded skeleton" />
            <div className="h-8 w-24 rounded-lg skeleton" />
          </div>
        </div>
      </div>
    ))}
  </div>
);
