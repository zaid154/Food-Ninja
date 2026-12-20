import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import DishCard from "./DishCard";
import { API_BASE_URL } from "../utils/Constants";
import { DishCardSkeletonGrid, InlineSpinner } from "./SharedUI";
import {
  AnimatePresence,
  CAN_USE_IN_VIEW,
  FN_EASE,
  FN_SPRING,
  FN_SPRING_BOUNCY,
  RevealSection,
  m,
  useSafeReducedMotion,
} from "./MotionPrimitives";

const SORT_OPTIONS = [
  { value: "recommended", label: "Recommended" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "rating", label: "Highest Rated" },
];

const MENU_CACHE_TTL_MS = 15_000;
const MENU_CACHE_MAX_ENTRIES = 25;
const menuQueryCache = new Map();

export const clearMenuCache = () => menuQueryCache.clear();

const readMenuCache = (key) => {
  const entry = menuQueryCache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.timestamp > MENU_CACHE_TTL_MS) {
    menuQueryCache.delete(key);
    return null;
  }
  return entry;
};

const writeMenuCache = (key, data) => {
  if (menuQueryCache.size >= MENU_CACHE_MAX_ENTRIES) {
    const oldestKey = menuQueryCache.keys().next().value;
    if (oldestKey) menuQueryCache.delete(oldestKey);
  }
  menuQueryCache.set(key, { ...data, timestamp: Date.now() });
};

const SortIcon = ({ value, isSelected }) => {
  const cls = `h-3.5 w-3.5 shrink-0 ${isSelected ? "text-emerald-600" : "text-slate-400 group-hover:text-slate-600"}`;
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

const MenuPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const prefersReduced = useSafeReducedMotion();

  const categoryParam = searchParams.get("category") || "All";
  const currentSort = searchParams.get("sort") || "recommended";
  const currentSearch = searchParams.get("search") || "";
  const rawDietary = (searchParams.get("dietary") || "all").toLowerCase();
  const currentDietary = rawDietary === "veg" || rawDietary === "non-veg" ? rawDietary : "all";
  const currentPage = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);

  const selectedCategories = useMemo(() => {
    if (!categoryParam || categoryParam.toLowerCase() === "all") return [];
    return categoryParam.split(",").map((c) => c.trim()).filter(Boolean);
  }, [categoryParam]);

  const [dishes, setDishes] = useState([]);
  const [menuCategories, setMenuCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [pagination, setPagination] = useState({ currentPage: 1, limit: 12, totalItems: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [isRefetching, setIsRefetching] = useState(false);
  const [error, setError] = useState(null);
  const [sortOpen, setSortOpen] = useState(false);
  const [searchInput, setSearchInput] = useState(currentSearch);

  const sortRef = useRef(null);
  const menuTopRef = useRef(null);
  const dishesRef = useRef([]);
  const pageDirectionRef = useRef(0);

  useEffect(() => {
    setSearchInput(currentSearch);
  }, [currentSearch]);

  useEffect(() => {
    dishesRef.current = dishes;
  }, [dishes]);

  useEffect(() => {
    let mounted = true;
    fetch(`${API_BASE_URL}/categories`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!mounted) return;
        setMenuCategories(Array.isArray(data?.categories) ? data.categories.filter((c) => c.isActive !== false) : []);
      })
      .catch(() => { if (mounted) setMenuCategories([]); })
      .finally(() => { if (mounted) setCategoriesLoading(false); });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    const handleOutside = (e) => {
      if (sortRef.current && !sortRef.current.contains(e.target)) setSortOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const updateQuery = useCallback((updates, options = undefined) => {
    const newParams = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, val]) => {
      if (
        !val ||
        (key === "category" && val === "All") ||
        (key === "page" && val === 1) ||
        (key === "sort" && val === "recommended") ||
        (key === "dietary" && val === "all")
      ) {
        newParams.delete(key);
      } else {
        newParams.set(key, String(val));
      }
    });
    setSearchParams(newParams, options);
  }, [searchParams, setSearchParams]);

  // Debounced instant search (250ms) synced to URL query
  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === currentSearch.trim()) return undefined;
    const timer = setTimeout(() => {
      pageDirectionRef.current = 0;
      updateQuery({ search: trimmed, page: 1 }, { replace: true });
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput, currentSearch, updateQuery]);

  const handleToggleDietary = (value) => {
    pageDirectionRef.current = 0;
    const next = currentDietary === value ? "all" : value;
    updateQuery({ dietary: next, page: 1 });
  };

  const handleClearSearchInput = () => {
    setSearchInput("");
    pageDirectionRef.current = 0;
    updateQuery({ search: "", page: 1 }, { replace: true });
  };

  const handleToggleCategory = (catName) => {
    pageDirectionRef.current = 0;
    const exists = selectedCategories.some((c) => c.toLowerCase() === catName.toLowerCase());
    const next = exists
      ? selectedCategories.filter((c) => c.toLowerCase() !== catName.toLowerCase())
      : [...selectedCategories, catName];

    updateQuery({
      category: next.length > 0 ? next.join(",") : "All",
      page: 1,
    });
  };

  const handleSelectAllCategories = () => {
    if (selectedCategories.length === 0) return;
    pageDirectionRef.current = 0;
    updateQuery({ category: "All", page: 1 });
  };

  const handleSortChange = (sortValue) => {
    pageDirectionRef.current = 0;
    updateQuery({ sort: sortValue, page: 1 });
    setSortOpen(false);
  };

  const handleResetAll = () => {
    pageDirectionRef.current = 0;
    setSearchInput("");
    setSearchParams(new URLSearchParams());
  };

  const fetchDishes = useCallback(async (signal) => {
    const queryParts = [`page=${currentPage}`, "limit=12"];
    if (selectedCategories.length > 0) {
      queryParts.push(`category=${encodeURIComponent(selectedCategories.join(","))}`);
    }
    if (currentDietary !== "all") queryParts.push(`dietary=${encodeURIComponent(currentDietary)}`);
    if (currentSearch) queryParts.push(`search=${encodeURIComponent(currentSearch)}`);
    if (currentSort && currentSort !== "recommended") queryParts.push(`sort=${encodeURIComponent(currentSort)}`);

    const queryString = queryParts.join("&");
    const cached = readMenuCache(queryString);
    if (cached) {
      setError(null);
      setDishes(cached.recipes);
      setPagination(cached.pagination);
      setLoading(false);
      setIsRefetching(false);
      return;
    }

    try {
      setError(null);
      if (dishesRef.current.length > 0) {
        setIsRefetching(true);
      } else {
        setLoading(true);
      }

      const res = await fetch(`${API_BASE_URL}/recipes?${queryString}`, { signal });
      const data = await res.json();
      if (signal?.aborted) return;

      if (res.ok && Array.isArray(data.recipes)) {
        const nextPagination = data.pagination || {
          currentPage,
          limit: 12,
          totalItems: data.recipes.length,
          totalPages: Math.ceil(data.recipes.length / 12) || 1,
        };
        setDishes(data.recipes);
        setPagination(nextPagination);
        writeMenuCache(queryString, { recipes: data.recipes, pagination: nextPagination });
      } else {
        setDishes([]);
        setPagination({ currentPage, limit: 12, totalItems: 0, totalPages: 1 });
      }
    } catch (err) {
      if (err?.name === "AbortError" || signal?.aborted) return;
      setDishes([]);
      setPagination({ currentPage, limit: 12, totalItems: 0, totalPages: 1 });
      setError(err.message || "Could not connect to the menu server.");
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
        setIsRefetching(false);
      }
    }
  }, [currentPage, selectedCategories, currentDietary, currentSearch, currentSort]);

  useEffect(() => {
    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    fetchDishes(controller?.signal);
    return () => controller?.abort();
  }, [fetchDishes]);

  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > pagination.totalPages || newPage === currentPage) return;
    pageDirectionRef.current = newPage > currentPage ? 1 : -1;
    updateQuery({ page: newPage });
    if (typeof menuTopRef.current?.scrollIntoView === "function") {
      menuTopRef.current.scrollIntoView({
        behavior: prefersReduced ? "auto" : "smooth",
        block: "start",
      });
    }
  };

  const getPaginationItems = () => {
    const total = pagination.totalPages;
    if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
    if (currentPage <= 3) return [1, 2, 3, 4, "...", total];
    if (currentPage >= total - 2) return [1, "...", total - 3, total - 2, total - 1, total];
    return [1, "...", currentPage - 1, currentPage, currentPage + 1, "...", total];
  };

  const startItem = pagination.totalItems === 0 ? 0 : (currentPage - 1) * pagination.limit + 1;
  const endItem = Math.min(currentPage * pagination.limit, pagination.totalItems);
  const dishCountLabel = pagination.totalItems || dishes.length;
  const gridKey = `${currentPage}-${categoryParam}-${currentDietary}-${currentSort}-${currentSearch}`;
  const slideDir = prefersReduced ? 0 : pageDirectionRef.current;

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

  const allCategoryTheme = getCategoryThemeProps(selectedCategories.length === 0);

  return (
    <div className="bg-white min-h-[85vh] pt-1 pb-8" ref={menuTopRef}>
      <div className="mx-auto max-w-7xl px-3 sm:px-6">
        {/* Sleek Compact Header & Sort Bar */}
        <RevealSection y={12} duration={0.4} className="relative z-20 overflow-visible rounded-2xl border border-slate-200/80 bg-gradient-to-r from-emerald-50/55 via-white to-slate-50/60 px-4 py-3.5 sm:px-5 sm:py-4 mb-4 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2.5 min-w-0">
              <h1 className="text-sm sm:text-base font-black text-slate-900 tracking-tight whitespace-nowrap">
                Explore Food<span className="text-emerald-600">Ninja</span> Menu
              </h1>
              <m.span
                key={dishCountLabel}
                initial={{ scale: 0.86, opacity: 0.7 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={FN_SPRING_BOUNCY}
                className="rounded-full bg-emerald-600 text-white px-2.5 py-0.5 text-[10px] sm:text-[11px] font-bold shadow-xs tabular-nums whitespace-nowrap shrink-0"
              >
                {dishCountLabel} Dishes
              </m.span>

              <AnimatePresence>
                {isRefetching && (
                  <m.span
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -4 }}
                    transition={{ duration: 0.16 }}
                    className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-white/95 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700 shadow-2xs"
                  >
                    <InlineSpinner className="h-2.5 w-2.5 border-[1.5px] border-emerald-200 border-t-emerald-600" />
                    <span>Updating menu...</span>
                  </m.span>
                )}
              </AnimatePresence>
            </div>

            <div className="flex flex-wrap items-center gap-2 ml-auto w-full sm:w-auto justify-start sm:justify-end">
              {/* Instant Search Input (250ms debounced) */}
              <div className="relative flex-1 sm:flex-none sm:w-48 md:w-56">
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
                  type="search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Instant search dishes..."
                  aria-label="Search dishes"
                  className="w-full rounded-xl border border-slate-200/90 bg-white pl-8 pr-7 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 shadow-2xs transition focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-cancel-button]:hidden"
                />
                {searchInput && (
                  <button
                    type="button"
                    onClick={handleClearSearchInput}
                    aria-label="Clear search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer text-sm leading-none"
                  >
                    ×
                  </button>
                )}
              </div>

              {/* Dietary Filters: Pure Veg / Non-Veg */}
              <div className="inline-flex items-center gap-1.5 shrink-0" role="group" aria-label="Dietary filters">
                <button
                  type="button"
                  onClick={() => handleToggleDietary("veg")}
                  aria-pressed={currentDietary === "veg"}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] sm:text-xs font-semibold transition-all cursor-pointer shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                    currentDietary === "veg"
                      ? "border-emerald-600 bg-emerald-600 text-white shadow-xs"
                      : "border-slate-200/90 bg-white text-slate-700 hover:border-emerald-400 hover:bg-emerald-50/40"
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
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleDietary("non-veg")}
                  aria-pressed={currentDietary === "non-veg"}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] sm:text-xs font-semibold transition-all cursor-pointer shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 ${
                    currentDietary === "non-veg"
                      ? "border-rose-600 bg-rose-600 text-white shadow-xs"
                      : "border-slate-200/90 bg-white text-slate-700 hover:border-rose-300 hover:bg-rose-50/40"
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
                </button>
              </div>

              <div className="relative" ref={sortRef}>
                <button
                  type="button"
                  onClick={() => setSortOpen((p) => !p)}
                  aria-expanded={sortOpen}
                  aria-haspopup="listbox"
                  className={`group flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs transition-all duration-200 cursor-pointer shadow-2xs ${
                    sortOpen
                      ? "border-emerald-600 bg-white ring-2 ring-emerald-500/20 text-slate-900"
                      : currentSort !== "recommended"
                      ? "border-emerald-600 bg-emerald-50/80 text-emerald-900 font-semibold shadow-xs"
                      : "border-slate-200/90 bg-white text-slate-700 hover:border-emerald-300 hover:bg-emerald-50/25 hover:shadow-xs"
                  }`}
                  title="Sort dishes"
                >
                  {currentSort !== "recommended" && (
                    <span className="h-2 w-2 rounded-full bg-emerald-600 shrink-0" aria-hidden="true" />
                  )}
                  <SortIcon value={currentSort} isSelected={sortOpen || currentSort !== "recommended"} />
                  <span className="text-slate-400 font-normal hidden md:inline">Sort:</span>
                  <span className="font-semibold text-slate-800 tracking-tight text-[11px] sm:text-xs">
                    {SORT_OPTIONS.find((o) => o.value === currentSort)?.label || "Recommended"}
                  </span>
                  <svg className={`h-3 w-3 text-slate-400 transition-transform duration-200 ${sortOpen ? "rotate-180 text-emerald-600" : "group-hover:text-emerald-600"}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="6 9 12 15 18 9" /></svg>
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
                              onClick={() => handleSortChange(opt.value)}
                              className={`group flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs transition cursor-pointer text-left ${
                                isSelected ? "bg-emerald-50 text-emerald-950 font-semibold" : "text-slate-700 hover:bg-slate-50 font-medium"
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
                                  className="h-3.5 w-3.5 text-emerald-600 shrink-0"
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

              {(selectedCategories.length > 0 || currentDietary !== "all" || currentSearch || currentSort !== "recommended") && (
                <m.button
                  type="button"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleResetAll}
                  className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:border-rose-200 hover:bg-rose-50/70 px-2 py-1 text-[11px] font-semibold text-slate-600 hover:text-rose-700 transition cursor-pointer shadow-xs"
                  title="Reset all filters"
                >
                  <svg className="h-3 w-3 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /></svg>
                  <span>Reset</span>
                </m.button>
              )}
            </div>
          </div>
        </RevealSection>

        {/* Full-Width Balanced Category Strip (All + 11 Categories) */}
        {categoriesLoading ? (
          <div className="grid w-full grid-cols-4 sm:grid-cols-6 lg:grid-cols-12 gap-2 sm:gap-2.5 mb-5">
            {Array.from({ length: 12 }).map((_, idx) => (
              <div key={idx} className="flex flex-col items-center rounded-xl border border-gray-200/80 bg-gray-50/80 p-2.5">
                <div className="mb-1.5 h-12 w-12 xl:h-14 xl:w-14 rounded-full skeleton" />
                <div className="h-3 w-12 rounded skeleton" />
              </div>
            ))}
          </div>
        ) : menuCategories.length > 0 ? (
          <div className="grid w-full grid-cols-4 sm:grid-cols-6 lg:grid-cols-12 gap-2 sm:gap-2.5 mb-5">
            <m.button
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.96 }}
              onClick={handleSelectAllCategories}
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
                  onClick={() => handleToggleCategory(cat.name)}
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
        ) : null}

        {/* Dishes Grid + Anti-Layout-Shift Container */}
        <div className="relative min-h-[540px]">
          {loading ? (
            <DishCardSkeletonGrid
              count={12}
              gridClass="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5"
            />
          ) : error ? (
            <RevealSection className="rounded-2xl border border-rose-200 bg-rose-50/50 p-12 text-center my-6">
              <h3 className="text-base font-bold text-rose-800">Unable to Load Dishes</h3>
              <p className="mt-1 text-xs text-rose-600">{error}</p>
              <button type="button" onClick={() => fetchDishes()} className="mt-4 rounded-xl bg-rose-600 px-5 py-2 text-xs font-bold text-white shadow-xs hover:bg-rose-700 transition cursor-pointer">
                Try Again
              </button>
            </RevealSection>
          ) : dishes.length === 0 ? (
            <RevealSection className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 p-16 text-center my-6">
              <h3 className="text-base font-bold text-slate-800">No Dishes Found</h3>
              <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">We couldn&apos;t find any dishes matching your current selection.</p>
              <button type="button" onClick={handleResetAll} className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-5 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-emerald-800 transition cursor-pointer">
                Reset All Filters
              </button>
            </RevealSection>
          ) : (
            <div>
              {/* Subtle top updating bar for mobile/desktop refetches */}
              <AnimatePresence>
                {isRefetching && (
                  <m.div
                    initial={{ opacity: 0, scaleX: 0.3 }}
                    animate={{ opacity: 1, scaleX: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25, ease: FN_EASE }}
                    style={{ transformOrigin: "left" }}
                    className="mb-2 h-[2px] w-full rounded-full bg-gradient-to-r from-emerald-500 via-emerald-600 to-emerald-400"
                    aria-hidden="true"
                  />
                )}
              </AnimatePresence>

              <div className={`transition-opacity duration-200 ${isRefetching ? "opacity-60 pointer-events-none" : "opacity-100"}`}>
                <AnimatePresence mode="wait" initial={false}>
                  <m.div
                    key={gridKey}
                    initial={
                      prefersReduced
                        ? { opacity: 0 }
                        : { opacity: 0, x: slideDir * 20, y: slideDir === 0 ? 10 : 0 }
                    }
                    animate={{ opacity: 1, x: 0, y: 0 }}
                    exit={
                      prefersReduced
                        ? { opacity: 0 }
                        : { opacity: 0, x: slideDir * -14 }
                    }
                    transition={{ duration: 0.2, ease: FN_EASE }}
                    className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5"
                  >
                    {dishes.map((dish, index) => {
                      const isFirstRow = index < 4;

                      if (!CAN_USE_IN_VIEW || prefersReduced) {
                        return (
                          <div key={dish.id}>
                            <DishCard data={dish} />
                          </div>
                        );
                      }

                      if (isFirstRow) {
                        return (
                          <m.div
                            key={dish.id}
                            initial={{ opacity: 0, y: 14, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            transition={{ duration: 0.32, delay: index * 0.035, ease: FN_EASE }}
                          >
                            <DishCard data={dish} />
                          </m.div>
                        );
                      }

                      return (
                        <m.div
                          key={dish.id}
                          initial={{ opacity: 0, y: 18, scale: 0.98 }}
                          whileInView={{ opacity: 1, y: 0, scale: 1 }}
                          viewport={{ once: true, amount: 0.08 }}
                          transition={{ duration: 0.36, delay: (index % 4) * 0.045, ease: FN_EASE }}
                        >
                          <DishCard data={dish} />
                        </m.div>
                      );
                    })}
                  </m.div>
                </AnimatePresence>
              </div>
            </div>
          )}
        </div>

        {/* Pagination Controls (Always anchored stably above Footer) */}
        {!loading && !error && dishes.length > 0 && (
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-slate-100 text-xs text-slate-600">
            <div>
              Showing <span className="font-bold text-slate-900">{startItem}</span> to <span className="font-bold text-slate-900">{endItem}</span> of <span className="font-bold text-slate-900">{pagination.totalItems}</span> dishes
            </div>

            {pagination.totalPages > 1 && (
              <div className="flex items-center gap-1.5 flex-wrap justify-center">
                <m.button
                  type="button"
                  whileHover={currentPage > 1 ? { x: -2 } : undefined}
                  whileTap={currentPage > 1 ? { scale: 0.95 } : undefined}
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage <= 1}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-bold text-xs text-slate-700 shadow-2xs hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
                >
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="15 18 9 12 15 6" /></svg>
                  <span>Prev</span>
                </m.button>

                {getPaginationItems().map((item, idx) => (
                  item === "..." ? (
                    <span key={`ellipsis-${idx}`} className="h-8 w-8 flex items-center justify-center font-bold text-xs text-slate-400 select-none">•••</span>
                  ) : (
                    <m.button
                      key={item}
                      type="button"
                      whileHover={{ y: -1 }}
                      whileTap={{ scale: 0.93 }}
                      onClick={() => handlePageChange(item)}
                      aria-current={item === currentPage ? "page" : undefined}
                      className={`relative h-8 min-w-[32px] px-2.5 rounded-lg font-bold text-xs transition-colors cursor-pointer ${
                        item === currentPage
                          ? "text-white"
                          : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300"
                      }`}
                    >
                      {item === currentPage && (
                        <m.span
                          layoutId="menu-active-page"
                          transition={FN_SPRING}
                          className="absolute inset-0 rounded-lg bg-emerald-600 shadow-xs"
                        />
                      )}
                      <span className="relative z-10">{item}</span>
                    </m.button>
                  )
                ))}

                <m.button
                  type="button"
                  whileHover={currentPage < pagination.totalPages ? { x: 2 } : undefined}
                  whileTap={currentPage < pagination.totalPages ? { scale: 0.95 } : undefined}
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage >= pagination.totalPages}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-bold text-xs text-slate-700 shadow-2xs hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
                >
                  <span>Next</span>
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6" /></svg>
                </m.button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default MenuPage;
