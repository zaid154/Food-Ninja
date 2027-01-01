import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import DishCard from "./DishCard";
import MenuFilterBar from "./menu/FilterBar";
import MenuCategoryStrip from "./menu/CategoryStrip";
import MenuPagination from "./menu/Pagination";
import { API_BASE_URL } from "../utils/Constants";
import { getCartCounts } from "../utils/orderPricing";
import { DishCardSkeletonGrid } from "./SharedUI";
import { AnimatePresence, CAN_USE_IN_VIEW, FN_EASE, FN_SPRING, RevealSection, m, useSafeReducedMotion } from "./MotionPrimitives";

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
  const [searchInput, setSearchInput] = useState(currentSearch);

  const menuTopRef = useRef(null);
  const dishesRef = useRef([]);
  const pageDirectionRef = useRef(0);

  const cartItems = useSelector((state) => state.cart?.item || []);
  const { itemCount: cartCount } = getCartCounts(cartItems);
  const cartSubtotal = useMemo(
    () =>
      cartItems.reduce(
        (sum, it) => sum + (Number(it.price) || 0) * Math.max(1, Number(it.quantity) || 1),
        0
      ),
    [cartItems]
  );

  // Keyboard "/" shortcut focuses menu search input
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target?.tagName || "").toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select" || e.target?.isContentEditable) return;
      const input = document.getElementById("menu-search-input");
      if (input) {
        e.preventDefault();
        input.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    dishesRef.current = dishes;
  }, [dishes]);

  useEffect(() => {
    setSearchInput(currentSearch);
  }, [currentSearch]);

  const fetchCategories = useCallback(() => {
    setCategoriesLoading(true);
    fetch(`${API_BASE_URL}/categories`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        setMenuCategories(Array.isArray(data?.categories) ? data.categories.filter((c) => c.isActive !== false) : []);
      })
      .catch(() => {
        setMenuCategories([]);
      })
      .finally(() => {
        setCategoriesLoading(false);
      });
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const updateQuery = useCallback((updates, options = undefined) => {
    setSearchParams((prev) => {
      const newParams = new URLSearchParams(prev);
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
      return newParams;
    }, options);
  }, [setSearchParams]);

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

  const toggleDietary = (value) => {
    pageDirectionRef.current = 0;
    updateQuery({ dietary: currentDietary === value ? "all" : value, page: 1 });
  };

  const clearSearch = () => {
    setSearchInput("");
    pageDirectionRef.current = 0;
    updateQuery({ search: "", page: 1 }, { replace: true });
  };

  const toggleCategory = (catName) => {
    pageDirectionRef.current = 0;
    const exists = selectedCategories.some((c) => c.toLowerCase() === catName.toLowerCase());
    const next = exists
      ? selectedCategories.filter((c) => c.toLowerCase() !== catName.toLowerCase())
      : [...selectedCategories, catName];
    updateQuery({ category: next.length > 0 ? next.join(",") : "All", page: 1 });
  };

  const selectAll = () => {
    if (selectedCategories.length === 0) return;
    pageDirectionRef.current = 0;
    updateQuery({ category: "All", page: 1 });
  };

  const changeSort = (sort) => {
    pageDirectionRef.current = 0;
    updateQuery({ sort, page: 1 });
  };

  const resetAll = () => {
    pageDirectionRef.current = 0;
    setSearchInput("");
    setSearchParams(new URLSearchParams());
  };

  const fetchDishes = useCallback(async (signal) => {
    const queryParts = [`page=${currentPage}`, "limit=12"];
    if (selectedCategories.length > 0) queryParts.push(`category=${encodeURIComponent(selectedCategories.join(","))}`);
    if (currentDietary !== "all") queryParts.push(`dietary=${encodeURIComponent(currentDietary)}`);
    if (currentSearch) queryParts.push(`search=${encodeURIComponent(currentSearch)}`);
    if (currentSort && currentSort !== "recommended") queryParts.push(`sort=${encodeURIComponent(currentSort)}`);

    try {
      setError(null);
      if (dishesRef.current.length > 0) setIsRefetching(true);
      else setLoading(true);

      const res = await fetch(`${API_BASE_URL}/recipes?${queryParts.join("&")}`, { signal });
      const data = await res.json();
      if (signal?.aborted) return;

      if (res.ok && Array.isArray(data.recipes)) {
        setDishes(data.recipes);
        setPagination(
          data.pagination || {
            currentPage,
            limit: 12,
            totalItems: data.recipes.length,
            totalPages: Math.ceil(data.recipes.length / 12) || 1,
          }
        );
      } else {
        setDishes([]);
        setPagination({ currentPage, limit: 12, totalItems: 0, totalPages: 1 });
      }
    } catch (err) {
      if (err?.name === "AbortError" || signal?.aborted) return;
      setDishes([]);
      setPagination({ currentPage, limit: 12, totalItems: 0, totalPages: 1 });
      const rawMsg = String(err?.message || "");
      const isNetworkErr =
        (typeof navigator !== "undefined" && navigator.onLine === false) ||
        /failed to fetch|networkerror|load failed/i.test(rawMsg);
      setError(
        isNetworkErr
          ? "You appear to be offline or our kitchen server is unreachable. Check your connection and try again."
          : rawMsg || "Could not connect to the menu server."
      );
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

  useEffect(() => {
    const handleOnline = () => {
      if (menuCategories.length === 0) fetchCategories();
      if (error) fetchDishes();
    };
    window.addEventListener("online", handleOnline);
    return () => window.removeEventListener("online", handleOnline);
  }, [error, menuCategories.length, fetchCategories, fetchDishes]);

  const goToPage = (newPage) => {
    if (newPage < 1 || newPage > pagination.totalPages || newPage === currentPage) return;
    pageDirectionRef.current = newPage > currentPage ? 1 : -1;
    updateQuery({ page: newPage });
    if (typeof menuTopRef.current?.scrollIntoView === "function") {
      menuTopRef.current.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth", block: "start" });
    }
  };

  const startItem = pagination.totalItems === 0 ? 0 : (currentPage - 1) * pagination.limit + 1;
  const endItem = Math.min(currentPage * pagination.limit, pagination.totalItems);
  const dishCountLabel = pagination.totalItems || dishes.length;
  const gridKey = `${currentPage}-${categoryParam}-${currentDietary}-${currentSort}-${currentSearch}`;
  const slideDir = prefersReduced ? 0 : pageDirectionRef.current;
  const hasActiveFilters = Boolean(selectedCategories.length > 0 || currentDietary !== "all" || currentSearch || currentSort !== "recommended");

  const SORT_LABELS = {
    rating: "Highest Rated",
    price_asc: "Price: Low to High",
    price_desc: "Price: High to Low",
  };

  return (
    <div className={`bg-white min-h-[85vh] pt-1 ${cartCount > 0 ? "pb-24" : "pb-8"}`} ref={menuTopRef}>
      <div className="mx-auto max-w-7xl px-3 sm:px-6">
        <MenuFilterBar
          dishCountLabel={dishCountLabel}
          loading={loading}
          isRefetching={isRefetching}
          searchInput={searchInput}
          onSearchChange={setSearchInput}
          onClearSearch={clearSearch}
          currentDietary={currentDietary}
          onToggleDietary={toggleDietary}
          currentSort={currentSort}
          onSortChange={changeSort}
          hasActiveFilters={hasActiveFilters}
          onResetAll={resetAll}
        />

        <MenuCategoryStrip
          categoriesLoading={categoriesLoading}
          menuCategories={menuCategories}
          selectedCategories={selectedCategories}
          onSelectAll={selectAll}
          onToggleCategory={toggleCategory}
        />

        {/* Removable Active Filter Pills (shown only when filters are active) */}
        {!error && hasActiveFilters && (
          <div className="mb-4 flex flex-wrap items-center gap-1.5">
            {selectedCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                aria-label={`Remove ${cat} filter`}
                onClick={() => toggleCategory(cat)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition hover:bg-rose-50 hover:text-[#E23744]"
              >
                <span>{cat}</span>
                <span aria-hidden="true">×</span>
              </button>
            ))}
            {currentDietary !== "all" && (
              <button
                type="button"
                aria-label={`Remove ${currentDietary === "veg" ? "Pure Veg" : "Non-Veg"} filter`}
                onClick={() => toggleDietary(currentDietary)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition hover:bg-rose-50 hover:text-[#E23744]"
              >
                <span>{currentDietary === "veg" ? "Pure Veg" : "Non-Veg"}</span>
                <span aria-hidden="true">×</span>
              </button>
            )}
            {currentSearch && (
              <button
                type="button"
                aria-label="Remove search filter"
                onClick={clearSearch}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition hover:bg-rose-50 hover:text-[#E23744]"
              >
                <span>&ldquo;{currentSearch}&rdquo;</span>
                <span aria-hidden="true">×</span>
              </button>
            )}
            {currentSort !== "recommended" && SORT_LABELS[currentSort] && (
              <button
                type="button"
                aria-label="Remove sort filter"
                onClick={() => changeSort("recommended")}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition hover:bg-rose-50 hover:text-[#E23744]"
              >
                <span>{SORT_LABELS[currentSort]}</span>
                <span aria-hidden="true">×</span>
              </button>
            )}
            <button
              type="button"
              onClick={resetAll}
              className="cursor-pointer px-1.5 py-1 text-[11px] font-bold text-[#E23744] hover:underline"
            >
              Clear all
            </button>
          </div>
        )}

        <div className="relative min-h-[540px]">
          {loading ? (
            <DishCardSkeletonGrid
              count={12}
              gridClass="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5"
            />
          ) : error ? (
            <RevealSection className="rounded-2xl border border-rose-200 bg-rose-50/50 p-6 sm:p-12 text-center my-6">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-[#E23744]">
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M2 8.82a15 15 0 0 1 20 0" />
                  <path d="M5 12.859a10 10 0 0 1 14 0" />
                  <path d="M8.5 16.429a5 5 0 0 1 7 0" />
                  <line x1="2" y1="2" x2="22" y2="22" />
                </svg>
              </div>
              <h3 className="text-base font-bold text-slate-900">Unable to Load Dishes</h3>
              <p className="mt-1.5 mx-auto max-w-md text-xs leading-relaxed text-slate-600">{error}</p>
              <button
                type="button"
                onClick={() => {
                  if (menuCategories.length === 0) fetchCategories();
                  fetchDishes();
                }}
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#E23744] px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-red-700 transition cursor-pointer"
              >
                Try Again
              </button>
            </RevealSection>
          ) : dishes.length === 0 ? (
            <RevealSection className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 p-8 sm:p-16 text-center my-6">
              <h3 className="text-base font-bold text-slate-800">No Dishes Found</h3>
              <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">We couldn&apos;t find any dishes matching your current selection.</p>
              <button type="button" onClick={resetAll} className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-red-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-red-800 transition cursor-pointer">
                Reset All Filters
              </button>
            </RevealSection>
          ) : (
            <div>
              <AnimatePresence>
                {isRefetching && (
                  <m.div
                    initial={{ opacity: 0, scaleX: 0.3 }}
                    animate={{ opacity: 1, scaleX: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25, ease: FN_EASE }}
                    style={{ transformOrigin: "left" }}
                    className="mb-2 h-[2px] w-full rounded-full bg-gradient-to-r from-red-500 via-red-600 to-red-400"
                    aria-hidden="true"
                  />
                )}
              </AnimatePresence>

              <div className={`transition-opacity duration-200 ${isRefetching ? "opacity-60 pointer-events-none" : "opacity-100"}`}>
                <AnimatePresence mode="wait" initial={false}>
                  <m.div
                    key={gridKey}
                    initial={prefersReduced ? { opacity: 0 } : { opacity: 0, x: slideDir * 20, y: slideDir === 0 ? 10 : 0 }}
                    animate={{ opacity: 1, x: 0, y: 0 }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, x: slideDir * -14 }}
                    transition={{ duration: 0.2, ease: FN_EASE }}
                    className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5"
                  >
                    {dishes.map((dish, index) => {
                      if (!CAN_USE_IN_VIEW || prefersReduced) {
                        return (
                          <div key={dish.id}>
                            <DishCard data={dish} />
                          </div>
                        );
                      }
                      if (index < 4) {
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

        {!loading && !error && dishes.length > 0 && (
          <MenuPagination
            currentPage={currentPage}
            pagination={pagination}
            startItem={startItem}
            endItem={endItem}
            onPageChange={goToPage}
          />
        )}
      </div>

      {/* Floating Bottom Cart Summary Bar */}
      <AnimatePresence>
        {cartCount > 0 && (
          <m.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={FN_SPRING}
            className="fixed bottom-4 inset-x-3 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 sm:min-w-[380px] z-40"
          >
            <div className="flex items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/95 px-4 py-3 text-white shadow-2xl backdrop-blur-md">
              <div className="min-w-0">
                <p className="text-xs font-extrabold tracking-wide">
                  {cartCount} {cartCount === 1 ? "Item" : "Items"} in Cart ·{" "}
                  <span className="tabular-nums text-red-400">₹{Math.round(cartSubtotal)}</span>
                </p>
                <p className="text-[10px] text-slate-300">
                  {cartSubtotal >= 499 ? "Unlocked FREE delivery!" : `Add ₹${Math.max(0, Math.round(499 - cartSubtotal))} more for FREE delivery`}
                </p>
              </div>
              <Link
                to="/cart"
                className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-[#E23744] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-red-700 active:scale-95"
              >
                <span>View Cart</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MenuPage;
