import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import DishCard from "./DishCard";
import MenuFilterBar from "./menu/MenuFilterBar";
import MenuCategoryStrip from "./menu/MenuCategoryStrip";
import MenuPagination from "./menu/MenuPagination";
import { API_BASE_URL } from "../utils/Constants";
import { DishCardSkeletonGrid } from "./SharedUI";
import { AnimatePresence, CAN_USE_IN_VIEW, FN_EASE, RevealSection, m, useSafeReducedMotion } from "./MotionPrimitives";

export const clearMenuCache = () => {};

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

  useEffect(() => {
    dishesRef.current = dishes;
  }, [dishes]);

  useEffect(() => {
    setSearchInput(currentSearch);
  }, [currentSearch]);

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

  const handleToggleDietary = (value) => {
    pageDirectionRef.current = 0;
    updateQuery({ dietary: currentDietary === value ? "all" : value, page: 1 });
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
    updateQuery({ category: next.length > 0 ? next.join(",") : "All", page: 1 });
  };

  const handleSelectAllCategories = () => {
    if (selectedCategories.length === 0) return;
    pageDirectionRef.current = 0;
    updateQuery({ category: "All", page: 1 });
  };

  const handleSortChange = (sortValue) => {
    pageDirectionRef.current = 0;
    updateQuery({ sort: sortValue, page: 1 });
  };

  const handleResetAll = () => {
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
      menuTopRef.current.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth", block: "start" });
    }
  };

  const startItem = pagination.totalItems === 0 ? 0 : (currentPage - 1) * pagination.limit + 1;
  const endItem = Math.min(currentPage * pagination.limit, pagination.totalItems);
  const dishCountLabel = pagination.totalItems || dishes.length;
  const gridKey = `${currentPage}-${categoryParam}-${currentDietary}-${currentSort}-${currentSearch}`;
  const slideDir = prefersReduced ? 0 : pageDirectionRef.current;
  const hasActiveFilters = Boolean(selectedCategories.length > 0 || currentDietary !== "all" || currentSearch || currentSort !== "recommended");

  return (
    <div className="bg-white min-h-[85vh] pt-1 pb-8" ref={menuTopRef}>
      <div className="mx-auto max-w-7xl px-3 sm:px-6">
        <MenuFilterBar
          dishCountLabel={dishCountLabel}
          isRefetching={isRefetching}
          searchInput={searchInput}
          onSearchChange={setSearchInput}
          onClearSearch={handleClearSearchInput}
          currentDietary={currentDietary}
          onToggleDietary={handleToggleDietary}
          currentSort={currentSort}
          onSortChange={handleSortChange}
          hasActiveFilters={hasActiveFilters}
          onResetAll={handleResetAll}
        />

        <MenuCategoryStrip
          categoriesLoading={categoriesLoading}
          menuCategories={menuCategories}
          selectedCategories={selectedCategories}
          onSelectAll={handleSelectAllCategories}
          onToggleCategory={handleToggleCategory}
        />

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
            onPageChange={handlePageChange}
          />
        )}
      </div>
    </div>
  );
};

export default MenuPage;
