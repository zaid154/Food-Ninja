import { useEffect, useRef, useState } from "react";
import { AnimatePresence, FN_EASE, FN_SPRING_BOUNCY, RevealSection, m } from "../MotionPrimitives";
import { InlineSpinner } from "../SharedUI";

const SORT_OPTIONS = [
  { value: "recommended", label: "Recommended" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "rating", label: "Highest Rated" },
];

const SortIcon = ({ value, isSelected }) => {
  const cls = `h-3.5 w-3.5 shrink-0 ${isSelected ? "text-red-600" : "text-slate-400 group-hover:text-slate-600"}`;
  if (value === "recommended") {
    return (
      <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z" />
      </svg>
    );
  }
  if (value === "rating") {
    return (
      <svg className={cls} viewBox="0 0 24 24" fill={isSelected ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    );
  }
  return (
    <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d={value === "price_asc" ? "m3 16 4 4 4-4M7 20V4M11 4h4M11 8h7M11 12h10" : "m3 8 4-4 4 4M7 4v16M11 4h10M11 8h7M11 12h4"} />
    </svg>
  );
};

const MenuFilterBar = ({
  dishCountLabel,
  loading,
  isRefetching,
  searchInput,
  onSearchChange,
  onClearSearch,
  currentDietary,
  onToggleDietary,
  currentSort,
  onSortChange,
  hasActiveFilters,
  onResetAll,
}) => {
  const [sortOpen, setSortOpen] = useState(false);
  const sortRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (sortRef.current && !sortRef.current.contains(e.target)) setSortOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  return (
    <RevealSection y={12} duration={0.4} className="relative z-20 overflow-visible rounded-2xl border border-slate-200/80 bg-white/95 backdrop-blur-md shadow-xs px-3.5 py-3 sm:px-5 sm:py-4 mb-5">
      <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-2.5 sm:gap-3">
        <div className="flex w-full sm:w-auto items-center justify-between sm:justify-start gap-2 min-w-0">
          <h1 className="text-[15px] sm:text-lg font-extrabold tracking-tight text-slate-900 whitespace-nowrap truncate">
            Explore Food<span className="text-[#E23744]">Ninja</span> Menu
          </h1>
          {loading ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 border border-rose-200 text-[#be123c] px-2.5 py-0.5 text-[10px] sm:text-[11px] font-bold whitespace-nowrap shrink-0">
              <InlineSpinner className="h-2.5 w-2.5 border-[1.5px] border-rose-200 border-t-[#E23744]" />
              <span>Loading...</span>
            </span>
          ) : (
            <m.span
              key={dishCountLabel}
              initial={{ scale: 0.86, opacity: 0.7 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={FN_SPRING_BOUNCY}
              className="rounded-full bg-slate-900 text-white px-2.5 py-0.5 text-[10px] sm:text-[11px] font-bold tabular-nums whitespace-nowrap shrink-0 shadow-xs"
            >
              {dishCountLabel} {Number(dishCountLabel) === 1 ? "Dish" : "Dishes"}
            </m.span>
          )}

          <AnimatePresence>
            {isRefetching && (
              <m.span
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -4 }}
                transition={{ duration: 0.16 }}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-white border border-red-200 px-2.5 py-0.5 text-[10px] font-semibold text-red-700"
              >
                <InlineSpinner className="h-2.5 w-2.5 border-[1.5px] border-red-200 border-t-red-600" />
                <span>Updating menu...</span>
              </m.span>
            )}
          </AnimatePresence>
        </div>

        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2 sm:ml-auto w-full sm:w-auto sm:justify-end">
          <div className="relative w-full sm:w-48 md:w-56 focus-within:sm:w-64 md:focus-within:w-72 transition-all duration-200">
            <svg
              viewBox="0 0 24 24"
              className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" strokeLinecap="round" />
            </svg>
            <input
              id="menu-search-input"
              type="search"
              value={searchInput}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Instant search dishes..."
              aria-label="Search dishes"
              className="w-full rounded-xl border border-slate-200 bg-white pl-8 pr-8 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 transition focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-cancel-button]:hidden"
            />
            {searchInput && (
              <button
                type="button"
                onClick={onClearSearch}
                aria-label="Clear search"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 flex h-5 w-5 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition cursor-pointer"
              >
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
                  <path d="M18 6 6 18M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            )}
          </div>

          <div className="flex flex-wrap w-full sm:w-auto items-center justify-between sm:justify-end gap-1.5 sm:gap-2">
          <div className="inline-flex items-center gap-1.5 shrink-0" role="group" aria-label="Dietary filters">
            <m.button
              type="button"
              whileTap={{ scale: 0.93 }}
              transition={FN_SPRING_BOUNCY}
              onClick={() => onToggleDietary("veg")}
              aria-pressed={currentDietary === "veg"}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] sm:text-xs font-semibold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
 currentDietary === "veg"
 ? "border-emerald-600 bg-emerald-600 text-white"
 : "border-slate-200 bg-white text-slate-700 hover:border-emerald-400 hover:bg-emerald-50/40"
 }`}
            >
              <span
                className={`flex h-3 w-3 items-center justify-center rounded-[2px] border ${
 currentDietary === "veg" ? "border-white bg-white" : "border-emerald-600 bg-white"
 }`}
                aria-hidden="true"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
              </span>
              <span className="whitespace-nowrap">Pure Veg</span>
            </m.button>
            <m.button
              type="button"
              whileTap={{ scale: 0.93 }}
              transition={FN_SPRING_BOUNCY}
              onClick={() => onToggleDietary("non-veg")}
              aria-pressed={currentDietary === "non-veg"}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] sm:text-xs font-semibold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 ${
 currentDietary === "non-veg"
 ? "border-rose-600 bg-rose-600 text-white"
 : "border-slate-200 bg-white text-slate-700 hover:border-rose-300 hover:bg-rose-50/40"
 }`}
            >
              <span
                className={`flex h-3 w-3 items-center justify-center rounded-[2px] border ${
 currentDietary === "non-veg" ? "border-white bg-white" : "border-rose-600 bg-white"
 }`}
                aria-hidden="true"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-rose-600" />
              </span>
              <span className="whitespace-nowrap">Non-Veg</span>
            </m.button>
          </div>

          <div className="relative shrink-0" ref={sortRef}>
            <button
              type="button"
              onClick={() => setSortOpen((p) => !p)}
              aria-expanded={sortOpen}
              aria-haspopup="listbox"
              className={`group flex max-w-full items-center gap-1 sm:gap-1.5 rounded-xl border px-2.5 sm:px-3 py-1.5 text-xs transition-all duration-200 cursor-pointer ${
 sortOpen
 ? "border-red-600 bg-white ring-2 ring-red-500/20 text-slate-900"
 : currentSort !== "recommended"
 ? "border-red-600 bg-red-50 text-red-900 font-semibold"
 : "border-slate-200 bg-white text-slate-700 hover:border-red-300 hover:bg-red-50/25"
 }`}
              title="Sort dishes"
            >
              {currentSort !== "recommended" && (
                <span className="h-2 w-2 rounded-full bg-red-600 shrink-0" aria-hidden="true" />
              )}
              <SortIcon value={currentSort} isSelected={sortOpen || currentSort !== "recommended"} />
              <span className="text-slate-400 font-normal hidden md:inline">Sort:</span>
              <span className="font-semibold text-slate-800 text-[11px] sm:text-xs truncate max-w-[92px] sm:max-w-none">
                {SORT_OPTIONS.find((o) => o.value === currentSort)?.label || "Recommended"}
              </span>
              <svg className={`h-3 w-3 shrink-0 text-slate-400 transition-transform duration-200 ${sortOpen ? "rotate-180 text-red-600" : "group-hover:text-red-600"}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>

            <AnimatePresence>
              {sortOpen && (
                <m.div
                  initial={{ opacity: 0, y: -6, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.96 }}
                  transition={{ duration: 0.16, ease: FN_EASE }}
                  className="absolute right-0 top-full mt-1.5 w-52 origin-top-right rounded-xl border border-slate-200 bg-white p-1 shadow-lg shadow-slate-900/10 z-50 overflow-hidden"
                >
                  <div className="space-y-0.5" role="listbox">
                    {SORT_OPTIONS.map((opt) => {
                      const isSelected = currentSort === opt.value;
                      return (
                        <m.button
                          key={opt.value}
                          type="button"
                          whileTap={{ scale: 0.98 }}
                          onClick={() => {
                            onSortChange(opt.value);
                            setSortOpen(false);
                          }}
                          className={`group flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs transition cursor-pointer text-left ${
 isSelected ? "bg-red-50 text-red-950 font-semibold" : "text-slate-700 hover:bg-slate-50 font-medium"
 }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <SortIcon value={opt.value} isSelected={isSelected} />
                            <span>{opt.label}</span>
                          </div>
                          {isSelected && (
                            <m.svg
                              initial={{ scale: 0.5, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              transition={FN_SPRING_BOUNCY}
                              className="h-3.5 w-3.5 text-red-600 shrink-0"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.5"
                            >
                              <polyline points="20 6 9 17 4 12" />
                            </m.svg>
                          )}
                        </m.button>
                      );
                    })}
                  </div>
                </m.div>
              )}
            </AnimatePresence>
          </div>

          {hasActiveFilters && (
            <m.button
              type="button"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              whileTap={{ scale: 0.95 }}
              onClick={onResetAll}
              className="flex shrink-0 whitespace-nowrap items-center gap-1 rounded-xl border border-slate-200 bg-white hover:border-rose-200 hover:bg-rose-50/70 px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 hover:text-rose-700 transition cursor-pointer"
              title="Reset all filters"
            >
              <svg className="h-3 w-3 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                <path d="M3 3v5h5" />
              </svg>
              <span>Reset</span>
            </m.button>
          )}
          </div>
        </div>
      </div>
    </RevealSection>
  );
};

export default MenuFilterBar;
