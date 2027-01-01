import { useRef } from "react";
import { optimizeImageUrl } from "../../utils/Constants";
import { AnimatePresence, FN_SPRING_BOUNCY, m } from "../MotionPrimitives";

const themeProps = (active, rawBg) => {
  const trimmed = typeof rawBg === "string" ? rawBg.trim() : "";
  const arbitraryMatch = trimmed.match(/^bg-\[((?:#|rgb|hsl|oklch|var)[^\]]+)\]$/i);
  const isRawCssColor = /^(#|rgb\(|rgba\(|hsl\(|hsla\(|var\()/i.test(trimmed);

  const dynamicClass = active
    ? "bg-[#fff5f6]"
    : !trimmed
      ? "bg-[#faf8f6] hover:bg-white"
      : isRawCssColor
        ? ""
        : trimmed;

  const style = active
    ? undefined
    : arbitraryMatch
      ? { backgroundColor: arbitraryMatch[1] }
      : isRawCssColor
        ? { backgroundColor: trimmed }
        : undefined;

  const stateClass = active
    ? "border-2 border-[#E23744] text-red-950 font-bold shadow-md shadow-red-500/10"
    : "border border-slate-200/80 text-slate-700 hover:border-red-300 hover:bg-white hover:shadow-md";

  return {
    className: `group relative flex w-[88px] sm:w-[104px] shrink-0 snap-start flex-col items-center justify-start rounded-2xl px-2 py-2.5 sm:py-3 text-center transition-all duration-200 cursor-pointer focus:outline-none focus-visible:border-[#E23744] ${dynamicClass} ${stateClass}`,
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
  const scrollRef = useRef(null);

  const scrollBy = (offset) => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({ left: offset, behavior: "smooth" });
  };

  if (categoriesLoading) {
    return (
      <div className="flex w-full gap-2.5 overflow-hidden pb-2 mb-5">
        {Array.from({ length: 12 }).map((_, idx) => (
          <div key={idx} className="flex w-[88px] sm:w-[104px] shrink-0 flex-col items-center rounded-2xl border border-gray-200/80 bg-gray-50/80 p-2.5">
            <div className="mb-2 h-14 w-14 sm:h-16 sm:w-16 rounded-full skeleton" />
            <div className="h-3 w-14 rounded skeleton" />
          </div>
        ))}
      </div>
    );
  }

  if (menuCategories.length === 0) return null;

  const allCategoryTheme = themeProps(selectedCategories.length === 0);

  return (
    <div className="relative mb-6 group/strip">
      <div className="flex items-center justify-between mb-2.5 px-0.5">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
          What&apos;s on your mind?
        </p>
        <div className="hidden sm:flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => scrollBy(-360)}
            aria-label="Scroll categories left"
            className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-xs hover:border-red-400 hover:text-red-700 transition cursor-pointer"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="m15 18-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => scrollBy(360)}
            aria-label="Scroll categories right"
            className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-xs hover:border-red-400 hover:text-red-700 transition cursor-pointer"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="m9 18 6-6-6-6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex w-full items-stretch gap-2.5 sm:gap-3 overflow-x-auto scroll-smooth snap-x snap-mandatory py-3 px-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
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
            className={`mb-2 flex h-14 w-14 sm:h-16 sm:w-16 shrink-0 items-center justify-center rounded-full transition-all duration-300 group-hover:scale-105 ${
 selectedCategories.length === 0
 ? "bg-[#E23744] text-white shadow-md shadow-[#E23744]/25"
 : "bg-white text-slate-600 border border-slate-200"
 }`}
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.1">
              <rect x="3" y="3" width="7" height="7" rx="1.5" />
              <rect x="14" y="3" width="7" height="7" rx="1.5" />
              <rect x="3" y="14" width="7" height="7" rx="1.5" />
              <rect x="14" y="14" width="7" height="7" rx="1.5" />
            </svg>
          </div>
          <span
            className={`text-[11px] sm:text-xs leading-tight ${
 selectedCategories.length === 0 ? "font-bold text-red-900" : "font-semibold text-slate-700 group-hover:text-slate-900"
 }`}
          >
            All
          </span>
        </m.button>

        {menuCategories.map((cat) => {
          const isActive = selectedCategories.some((c) => c.toLowerCase() === cat.name.toLowerCase());
          const catTheme = themeProps(isActive, cat.bg);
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
                className={`mb-2 h-14 w-14 sm:h-16 sm:w-16 shrink-0 overflow-hidden rounded-full bg-white p-0.5 shadow-xs transition-all duration-300 ${
 isActive ? "ring-2 ring-red-500" : "ring-1 ring-slate-200/80 group-hover:ring-red-300"
 }`}
              >
                {cat.img ? (
                  <img
                    src={optimizeImageUrl(cat.img, 180)}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full rounded-full object-cover transition-transform duration-300 ease-out group-hover:scale-110 motion-reduce:transform-none"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <span className="flex h-full w-full items-center justify-center rounded-full bg-red-50 text-xs font-bold text-red-700">
                    {cat.name?.charAt(0)}
                  </span>
                )}
              </div>
              <span
                className={`w-full line-clamp-2 px-0.5 text-[11px] sm:text-xs leading-tight ${
 isActive ? "font-bold text-red-900" : "font-semibold text-slate-800 group-hover:text-slate-950"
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
                    className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-red-600 text-white text-[10px] font-bold ring-2 ring-white shadow-xs"
                  >
                    ✓
                  </m.span>
                )}
              </AnimatePresence>
            </m.button>
          );
        })}
      </div>
    </div>
  );
};

export default MenuCategoryStrip;
