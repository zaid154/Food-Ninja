import { useState, useEffect, useContext, useRef } from "react";
import { NavLink, Link, useNavigate, useLocation } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { clearCart } from "../utils/cartSlice";
import { getCartCounts } from "../utils/orderPricing";
import { clearWishlist } from "../utils/wishlistSlice";
import { clearOrders } from "../utils/ordersSlice";
import UserContext from "./Usercontext";
import { LOGO } from "../utils/Constants";
import { getClosedStoreNotice } from "../utils/storeNotices";
import { logoutFromServer } from "../utils/authClient";
import { BrandWordmark, normalizeBrandName } from "../utils/brand";
import { AnimatePresence, CollapseSection, FN_EASE, FN_SPRING, FN_SPRING_BOUNCY, m } from "./MotionPrimitives";
import { useStoreSettings } from "./SharedUI";

const NAV_ITEMS = [
  { to: "/", label: "Home", end: true },
  { to: "/menu", label: "Menu", end: false },
  { to: "/about", label: "About", end: false },
  { to: "/contact", label: "Contact", end: false },
];

const SearchIcon = ({ className = "h-5 w-5", strokeWidth = 2 }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth}>
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

const SearchForm = ({ value, onChange, onSubmit, onClear, inputRef, compact = false }) => (
  <form onSubmit={onSubmit} className={compact ? "flex items-center gap-2 pb-2" : "mx-auto flex max-w-2xl items-center gap-2 px-4 py-2.5"}>
    <div className="relative flex-1">
      <input
        ref={inputRef}
        type="text"
        placeholder="Search dishes..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={
          compact
            ? "w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none"
            : "w-full rounded-full border border-emerald-500 bg-white py-1.5 pl-3.5 pr-8 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
        }
      />
      {!compact && value && (
        <button
          type="button"
          onClick={onClear}
          title="Clear"
          className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-xs font-bold text-slate-400 hover:text-slate-600"
        >
          ✕
        </button>
      )}
    </div>
    <button
      type="submit"
      className={
        compact
          ? "rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white transition active:scale-95"
          : "cursor-pointer rounded-full bg-emerald-600 px-4 py-1.5 text-xs font-bold text-white transition hover:bg-emerald-700"
      }
    >
      Search
    </button>
  </form>
);

const Header = () => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [isScrolled, setIsScrolled] = useState(false);
  const [cartBouncing, setCartBouncing] = useState(false);

  const dropdownRef = useRef(null);
  const searchRef = useRef(null);
  const searchInputRef = useRef(null);
  const mobileBarRef = useRef(null);
  const mobileInputRef = useRef(null);

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();
  const { user, setUser } = useContext(UserContext);
  const isAdmin = user?.role === "admin";
  const userInitial = (user?.name || user?.email || "U")[0].toUpperCase();

  const [storeSettings] = useStoreSettings(null, {
    pollIntervalMs: 60_000,
    watchKey: location.pathname,
  });

  const cartItems = useSelector((state) => state.cart.item);
  const { itemCount: cartCount } = getCartCounts(cartItems);
  const prevCartCount = useRef(cartCount);

  useEffect(() => {
    const q = new URLSearchParams(location.search).get("search") || "";
    setQuery(q);
    if (location.pathname === "/menu") {
      setSearchOpen(false);
    } else if (q) {
      setSearchOpen(true);
    }
  }, [location.pathname, location.search]);

  // Debounced live search when the user is already on /menu
  useEffect(() => {
    if (location.pathname !== "/menu") return undefined;
    const params = new URLSearchParams(location.search);
    const trimmed = query.trim();
    if (trimmed === (params.get("search") || "").trim()) return undefined;

    const timer = setTimeout(() => {
      const next = new URLSearchParams(location.search);
      if (trimmed) next.set("search", trimmed);
      else next.delete("search");
      next.delete("page");
      const qs = next.toString();
      navigate(qs ? `/menu?${qs}` : "/menu", { replace: true });
    }, 250);

    return () => clearTimeout(timer);
  }, [query, location.pathname, location.search, navigate]);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
      const inSearch =
        searchRef.current?.contains(e.target) || mobileBarRef.current?.contains(e.target);
      if (!inSearch && !query) {
        setSearchOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setDropdownOpen(false);
        setSearchOpen(false);
      }
    };

    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [query]);

  useEffect(() => {
    if (cartCount > prevCartCount.current) {
      setCartBouncing(true);
      const timer = setTimeout(() => setCartBouncing(false), 520);
      prevCartCount.current = cartCount;
      return () => clearTimeout(timer);
    }
    prevCartCount.current = cartCount;
    return undefined;
  }, [cartCount]);

  const submitSearch = (e) => {
    e?.preventDefault();
    const trimmed = query.trim();
    navigate(trimmed ? `/menu?search=${encodeURIComponent(trimmed)}` : "/menu");
    setMobileOpen(false);
  };

  const clearSearch = () => {
    setQuery("");
    if (location.pathname === "/menu") {
      const params = new URLSearchParams(location.search);
      params.delete("search");
      const qs = params.toString();
      navigate(qs ? `/menu?${qs}` : "/menu");
    }
    setSearchOpen(false);
  };

  const handleLogout = async () => {
    await logoutFromServer();
    dispatch(clearCart());
    dispatch(clearWishlist());
    dispatch(clearOrders());
    setUser(null);
    setDropdownOpen(false);
    navigate("/login");
  };

  const isClosed =
    storeSettings &&
    (storeSettings.isEffectiveOpen === false || storeSettings.restaurantOpen === false);

  const isHomePage = location.pathname === "/";
  const isHomeOverlay = isHomePage && !isScrolled && !mobileOpen;

  const headerPositionClass = isHomePage ? "fixed left-0 right-0 top-0" : "sticky top-0";
  const headerSurfaceClass = isHomeOverlay
    ? "border-transparent bg-gradient-to-b from-slate-950/75 via-slate-950/35 to-transparent shadow-none"
    : isScrolled
      ? "border-slate-200 bg-white/95 backdrop-blur-md shadow-md"
      : "border-slate-100 bg-white shadow-none";

  return (
    <header
      data-scrolled={isScrolled ? "true" : "false"}
      className={`${headerPositionClass} z-50 border-b transition-[box-shadow,border-color,background-color] duration-300 ${headerSurfaceClass}`}
    >
      <AnimatePresence initial={false}>
        {isClosed ? (
          <CollapseSection key="closed" duration={0.25} className="bg-rose-600 text-[11px] font-bold text-white">
            <div className="flex items-center justify-center gap-2 px-4 py-1.5 text-center tracking-wide">
              <span className="h-2 w-2 rounded-full bg-white" />
              <span>{getClosedStoreNotice(storeSettings)}</span>
            </div>
          </CollapseSection>
        ) : storeSettings?.announcement ? (
          <CollapseSection key="announce" duration={0.25} className="bg-emerald-700 text-[11px] font-semibold text-white">
            <div className="px-4 py-1 text-center tracking-wide">
              <span>{storeSettings.announcement}</span>
            </div>
          </CollapseSection>
        ) : null}
      </AnimatePresence>

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-10">
        <Link to="/" className="group flex shrink-0 items-center gap-2 sm:gap-2.5">
          <img
            src={LOGO}
            alt={normalizeBrandName(storeSettings?.restaurantName)}
            className="h-8 w-8 rounded-full border border-slate-200 bg-white object-contain ring-2 ring-emerald-500/15 transition-transform duration-500 group-hover:rotate-90 group-hover:scale-105 sm:h-9 sm:w-9"
          />
          <span className={`whitespace-nowrap text-lg font-black sm:text-xl ${isHomeOverlay ? "text-white" : "text-slate-900"}`}>
            <BrandWordmark
              name={storeSettings?.restaurantName}
              accentClass={isHomeOverlay ? "text-emerald-400" : "text-emerald-600"}
            />
          </span>
        </Link>

        <nav className="hidden shrink-0 items-center gap-5 md:flex lg:gap-8 xl:gap-10">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `relative whitespace-nowrap rounded-md py-1 text-[15px] font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/40 ${
                  isHomeOverlay
                    ? isActive
                      ? "text-white"
                      : "text-white/80 hover:text-white"
                    : isActive
                      ? "text-slate-900"
                      : "text-slate-600 hover:text-slate-900"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className="relative z-10">{item.label}</span>
                  {isActive && (
                    <m.span
                      layoutId="header-nav-indicator"
                      transition={FN_SPRING}
                      className={`absolute bottom-[-20px] left-0 right-0 h-[2.5px] rounded-full ${
                        isHomeOverlay ? "bg-emerald-400" : "bg-emerald-600"
                      }`}
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2.5 sm:gap-4 lg:gap-5">
          <div ref={searchRef} className="relative">
            <div className="hidden lg:block">
              <AnimatePresence mode="wait" initial={false}>
                {searchOpen ? (
                  <m.form
                    key="search-open"
                    onSubmit={submitSearch}
                    initial={{ opacity: 0, x: 10, scale: 0.96 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: 8, scale: 0.96 }}
                    transition={{ duration: 0.2, ease: FN_EASE }}
                    className="flex items-center"
                  >
                    <div className="relative flex items-center">
                      <input
                        ref={searchInputRef}
                        type="text"
                        placeholder="Search dishes..."
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        className="w-40 rounded-full border border-emerald-500 bg-slate-50 py-1.5 pl-3.5 pr-8 text-xs text-slate-900 placeholder-slate-400 transition-all focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 xl:w-56"
                      />
                      {query && (
                        <button
                          type="button"
                          onClick={clearSearch}
                          title="Clear"
                          className="absolute right-2.5 cursor-pointer text-xs font-bold text-slate-400 hover:text-slate-600"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                    <m.button
                      type="submit"
                      whileHover={{ scale: 1.06 }}
                      whileTap={{ scale: 0.92 }}
                      title="Search"
                      className="ml-1.5 cursor-pointer rounded-full bg-emerald-600 p-1.5 text-white transition hover:bg-emerald-700"
                    >
                      <SearchIcon className="h-3.5 w-3.5" strokeWidth={2.5} />
                    </m.button>
                  </m.form>
                ) : (
                  <m.button
                    key="search-closed"
                    type="button"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.92 }}
                    onClick={() => {
                      setSearchOpen(true);
                      setTimeout(() => searchInputRef.current?.focus(), 140);
                    }}
                    title="Search dishes"
                    aria-label="Search"
                    className={`cursor-pointer p-1 transition ${
                      isHomeOverlay ? "text-white/90 hover:text-white" : "text-slate-700 hover:text-slate-950"
                    }`}
                  >
                    <SearchIcon />
                  </m.button>
                )}
              </AnimatePresence>
            </div>

            <button
              type="button"
              onClick={() => {
                setSearchOpen((prev) => {
                  if (!prev) setTimeout(() => mobileInputRef.current?.focus(), 160);
                  return !prev;
                });
              }}
              title="Search dishes"
              aria-label="Search"
              className={`cursor-pointer p-1 transition lg:hidden ${
                searchOpen
                  ? isHomeOverlay
                    ? "text-emerald-300"
                    : "text-emerald-700"
                  : isHomeOverlay
                    ? "text-white/90 hover:text-white"
                    : "text-slate-700 hover:text-slate-950"
              }`}
            >
              <SearchIcon />
            </button>
          </div>

          <Link
            to="/cart"
            title="Cart"
            aria-label="Cart"
            className={`relative p-1 transition ${
              isHomeOverlay ? "text-white/90 hover:text-white" : "text-slate-700 hover:text-slate-950"
            }`}
          >
            <m.span
              className="inline-flex items-center justify-center"
              animate={
                cartBouncing
                  ? { rotate: [0, -14, 12, -6, 0], scale: [1, 1.2, 0.95, 1] }
                  : { rotate: 0, scale: 1 }
              }
              transition={{ duration: 0.45, ease: FN_EASE }}
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
              </svg>
            </m.span>
            <span className="sr-only">Cart</span>

            <AnimatePresence mode="popLayout">
              {cartCount > 0 && (
                <m.span
                  key={cartCount}
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.5, opacity: 0 }}
                  transition={FN_SPRING_BOUNCY}
                  className="absolute -right-1.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-emerald-600 px-1 text-[10px] font-bold text-white"
                >
                  {cartCount}
                </m.span>
              )}
            </AnimatePresence>
          </Link>

          {user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((open) => !open)}
                aria-label="User profile menu"
                className="group flex cursor-pointer items-center gap-1.5 focus:outline-none"
              >
                <div className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-white ring-2 transition ${
                  isHomeOverlay
                    ? "bg-emerald-600 ring-white/30 group-hover:ring-emerald-300"
                    : "bg-slate-900 ring-emerald-500/20 group-hover:ring-emerald-500/40"
                }`}>
                  {userInitial}
                </div>
                <svg
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  className={`h-4 w-4 transition-transform duration-200 ${
                    isHomeOverlay ? "text-white/80" : "text-slate-500"
                  } ${dropdownOpen ? "rotate-180" : ""}`}
                >
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                  />
                </svg>
              </button>

              <AnimatePresence>
                {dropdownOpen && (
                  <m.div
                    initial={{ opacity: 0, y: -6, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.96 }}
                    transition={{ duration: 0.16, ease: FN_EASE }}
                    className="absolute right-0 z-50 mt-2.5 w-52 origin-top-right rounded-2xl border border-slate-100 bg-white py-2 shadow-xl"
                  >
                    <div className="border-b border-slate-100 px-4 py-2">
                      <p className="truncate text-xs font-bold text-slate-900">{user.name || user.email}</p>
                      <p className="truncate text-[11px] text-slate-400">{user.email}</p>
                    </div>
                    <Link
                      to="/orders"
                      onClick={() => setDropdownOpen(false)}
                      className="block px-4 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
                    >
                      My Orders
                    </Link>
                    <Link
                      to="/wishlist"
                      onClick={() => setDropdownOpen(false)}
                      className="block px-4 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
                    >
                      My Wishlist
                    </Link>
                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setDropdownOpen(false)}
                        className="block px-4 py-2 text-xs font-bold text-emerald-600 transition-colors hover:bg-emerald-50"
                      >
                        Admin Dashboard
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full cursor-pointer border-t border-slate-100 px-4 py-2 text-left text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-50"
                    >
                      Logout
                    </button>
                  </m.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <Link
              to="/login"
              className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-bold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-emerald-600 hover:shadow-md active:scale-95 sm:px-3.5 ${
                isHomeOverlay ? "border border-white/25 bg-white/15 backdrop-blur-sm" : "bg-slate-900"
              }`}
            >
              <svg className="h-3.5 w-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              <span>Sign In</span>
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            aria-label="Toggle mobile menu"
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition md:hidden ${
              isHomeOverlay ? "text-white hover:bg-white/10" : "text-slate-700 hover:bg-slate-50"
            }`}
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
              {mobileOpen ? (
                <path strokeLinecap="round" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {searchOpen && (
          <CollapseSection ref={mobileBarRef} duration={0.2} className="border-t border-slate-100 bg-slate-50 lg:hidden">
            <SearchForm
              value={query}
              onChange={setQuery}
              onSubmit={submitSearch}
              onClear={clearSearch}
              inputRef={mobileInputRef}
            />
          </CollapseSection>
        )}
      </AnimatePresence>

      <AnimatePresence initial={false}>
        {mobileOpen && (
          <CollapseSection className="border-t border-slate-100 bg-white md:hidden">
            <div className="space-y-3 px-6 py-4">
              <SearchForm compact value={query} onChange={setQuery} onSubmit={submitSearch} />

              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between rounded-lg px-2.5 py-1.5 text-sm font-semibold transition-colors ${
                      isActive
                        ? "bg-emerald-50 text-emerald-700"
                        : "text-slate-800 hover:bg-slate-50 hover:text-emerald-700"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span>{item.label}</span>
                      {isActive && <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-emerald-600" />}
                    </>
                  )}
                </NavLink>
              ))}

              <Link
                to="/orders"
                onClick={() => setMobileOpen(false)}
                className="block text-sm font-semibold text-slate-800 transition-colors hover:text-emerald-700"
              >
                My Orders
              </Link>
              {!user && (
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="block text-sm font-bold text-emerald-700"
                >
                  Sign In
                </Link>
              )}
            </div>
          </CollapseSection>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Header;
