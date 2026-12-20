import { AnimatePresence, FN_SPRING_BOUNCY, m } from "../MotionPrimitives";

const getCategoryThemeProps = (active, rawBg) => {
  const trimmed = typeof rawBg === "string" ? rawBg.trim() : "";
  const arbitraryMatch = trimmed.match(/^bg-\[((?:#|rgb|hsl|oklch|var)[^\]]+)\]$/i);
  const isRawCssColor = /^(#|rgb\(|rgba\(|hsl\(|hsla\(|var\()/i.test(trimmed);

  const dynamicClass = !trimmed
    ? active
      ? "bg-emerald-50/70"
      : "bg-gray-50/80 hover:bg-white"
    : isRawCssColor
    ? ""
    : trimmed;

  const style = arbitraryMatch
    ? { backgroundColor: arbitraryMatch[1] }
    : isRawCssColor
    ? { backgroundColor: trimmed }
    : undefined;

  const stateClass = active
    ? "border-emerald-600 text-emerald-900 font-semibold shadow-sm shadow-emerald-950/10 ring-2 ring-emerald-500/35"
    : "border-slate-200/80 text-slate-800 hover:border-emerald-400/80 hover:shadow-md";

  return {
    className: `group relative flex w-full flex-col items-center justify-center rounded-xl border p-2 sm:p-2.5 text-center transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${dynamicClass} ${stateClass}`,
    style,
  };
};

const MenuCategoryStrip = ({
  categoriesLoading,
  menuCategories,
  selectedCategories,
  onSelectAll,
  onToggleCategory,
}) => {
  if (categoriesLoading) {
    return (
      <div className="grid w-full grid-cols-4 sm:grid-cols-6 lg:grid-cols-12 gap-2 sm:gap-2.5 mb-5">
        {Array.from({ length: 12 }).map((_, idx) => (
          <div key={idx} className="flex flex-col items-center rounded-xl border border-gray-200/80 bg-gray-50/80 p-2.5">
            <div className="mb-1.5 h-12 w-12 xl:h-14 xl:w-14 rounded-full skeleton" />
            <div className="h-3 w-12 rounded skeleton" />
          </div>
        ))}
      </div>
    );
  }

  if (menuCategories.length === 0) return null;

  const allCategoryTheme = getCategoryThemeProps(selectedCategories.length === 0);

  return (
    <div className="grid w-full grid-cols-4 sm:grid-cols-6 lg:grid-cols-12 gap-2 sm:gap-2.5 mb-5">
      <m.button
        type="button"
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.96 }}
        onClick={onSelectAll}
        aria-pressed={selectedCategories.length === 0}
        className={allCategoryTheme.className}
        title="Show all dishes"
      >
        <div
          className={`mb-1.5 flex h-12 w-12 xl:h-14 xl:w-14 shrink-0 items-center justify-center rounded-full shadow-xs transition-all duration-300 group-hover:scale-105 ${
            selectedCategories.length === 0
              ? "bg-emerald-600 text-white shadow-emerald-600/20"
              : "bg-white text-slate-600 border border-slate-200/70"
          }`}
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.1">
            <rect x="3" y="3" width="7" height="7" rx="1.5" />
            <rect x="14" y="3" width="7" height="7" rx="1.5" />
            <rect x="3" y="14" width="7" height="7" rx="1.5" />
            <rect x="14" y="14" width="7" height="7" rx="1.5" />
          </svg>
        </div>
        <span
          className={`text-[11px] leading-tight tracking-tight ${
            selectedCategories.length === 0 ? "font-bold text-emerald-900" : "font-semibold text-slate-700 group-hover:text-slate-900"
          }`}
        >
          All
        </span>
      </m.button>

      {menuCategories.map((cat) => {
        const isActive = selectedCategories.some((c) => c.toLowerCase() === cat.name.toLowerCase());
        const catTheme = getCategoryThemeProps(isActive, cat.bg);
        return (
          <m.button
            key={cat.name}
            type="button"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => onToggleCategory(cat.name)}
            aria-pressed={isActive}
            className={catTheme.className}
            style={catTheme.style}
            title={isActive ? `Deselect ${cat.name}` : `Select ${cat.name}`}
          >
            <div
              className={`mb-1.5 h-12 w-12 xl:h-14 xl:w-14 shrink-0 overflow-hidden rounded-full bg-white p-0.5 shadow-xs transition-all duration-300 ${
                isActive ? "ring-2 ring-emerald-500" : "ring-1 ring-slate-200/80 group-hover:ring-emerald-300"
              }`}
            >
              {cat.img ? (
                <img
                  src={cat.img}
                  alt=""
                  className="h-full w-full rounded-full object-cover transition-transform duration-300 ease-out group-hover:scale-110 motion-reduce:transform-none"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.style.display = "none";
                  }}
                />
              ) : (
                <span className="flex h-full w-full items-center justify-center rounded-full bg-emerald-50 text-xs font-bold text-emerald-700">
                  {cat.name?.charAt(0)}
                </span>
              )}
            </div>
            <span
              className={`w-full truncate px-0.5 text-[11px] leading-tight tracking-tight ${
                isActive ? "font-bold text-emerald-900" : "font-semibold text-slate-800 group-hover:text-slate-950"
              }`}
            >
              {cat.name}
            </span>
            <AnimatePresence>
              {isActive && (
                <m.span
                  aria-hidden="true"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  transition={FN_SPRING_BOUNCY}
                  className="absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-600 text-white shadow-xs text-[9px] font-bold ring-2 ring-white"
                >
                  ✓
                </m.span>
              )}
            </AnimatePresence>
          </m.button>
        );
      })}
    </div>
  );
};

export default MenuCategoryStrip;
