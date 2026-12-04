import { useState, useEffect, useContext, useRef } from "react";
import { NavLink, Link, useNavigate, useLocation } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { clearCart } from "../utils/cartSlice";
import { clearWishlist } from "../utils/wishlistSlice";
import { clearOrders } from "../utils/ordersSlice";
import UserContext from "./Usercontext";
import { LOGO } from "../utils/Constants";
import { getClosedStoreNotice } from "../utils/storeNotices";
import { logoutFromServer } from "../utils/authClient";
import { fetchStoreSettings } from "../utils/settingsClient";
import { AnimatePresence, FN_EASE, FN_SPRING, FN_SPRING_BOUNCY, m } from "./MotionPrimitives";

const Header = () => {
  const [isAdmin, setIsAdmin] = useState(false);
  const [userDropdown, setUserDropdown] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isScrolled, setIsScrolled] = useState(false);
  const dropdownRef = useRef(null);
  const searchRef = useRef(null);
  const searchInputRef = useRef(null);
  const mobileSearchBarRef = useRef(null);
  const mobileSearchInputRef = useRef(null);

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();

  const { user, setUser } = useContext(UserContext);

  // Sync search query from URL when on /menu
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const q = params.get("search") || "";
    setSearchQuery(q);
    if (q) {
      setSearchOpen(true);
    }
  }, [location.search]);

  const [storeSettings, setStoreSettings] = useState(null);

  useEffect(() => {
    const refreshSettings = (force = false) => {
      fetchStoreSettings({ force }).then((s) => {
        if (s) setStoreSettings(s);
      });
    };
    const handleUpdated = () => refreshSettings(true);
    refreshSettings(false);
    const interval = setInterval(() => refreshSettings(false), 60_000);
    window.addEventListener("store_settings_updated", handleUpdated);
    return () => {
      clearInterval(interval);
      window.removeEventListener("store_settings_updated", handleUpdated);
    };
  }, [location.pathname]);

  useEffect(() => {
    setIsAdmin(Boolean(user && user.role === "admin"));
  }, [user, location.pathname]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 12);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close dropdown & search on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setUserDropdown(false);
      }
      const insideSearch =
        (searchRef.current && searchRef.current.contains(e.target)) ||
        (mobileSearchBarRef.current && mobileSearchBarRef.current.contains(e.target));
      if (!insideSearch) {
        if (!searchQuery) {
          setSearchOpen(false);
        }
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setUserDropdown(false);
        setSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [searchQuery]);

  const handleSearchSubmit = (e) => {
    if (e) e.preventDefault();
    const trimmed = searchQuery.trim();
    if (trimmed) {
      navigate(`/menu?search=${encodeURIComponent(trimmed)}`);
    } else {
      navigate("/menu");
    }
    setMobileMenuOpen(false);
  };

  const handleClearSearch = () => {
    setSearchQuery("");
    if (location.pathname === "/menu") {
      const params = new URLSearchParams(location.search);
      params.delete("search");
      const newQuery = params.toString();
      navigate(newQuery ? `/menu?${newQuery}` : "/menu");
    }
    setSearchOpen(false);
  };

  const handleLogout = async () => {
    await logoutFromServer();
    setIsAdmin(false);
    dispatch(clearCart());
    dispatch(clearWishlist());
    dispatch(clearOrders());
    setUser(null);
    setUserDropdown(false);
    navigate("/login");
  };

  const cartItem = useSelector((state) => state.cart.item);
  const cartCount = cartItem.reduce((n, i) => n + (i.quantity || 1), 0);
  const prevCartCountRef = useRef(cartCount);
  const [cartBouncing, setCartBouncing] = useState(false);

  useEffect(() => {
    if (cartCount > prevCartCountRef.current) {
      setCartBouncing(true);
      const timer = setTimeout(() => setCartBouncing(false), 520);
      prevCartCountRef.current = cartCount;
      return () => clearTimeout(timer);
    }
    prevCartCountRef.current = cartCount;
    return undefined;
  }, [cartCount]);

  const navItems = [
    { to: "/", label: "Home", end: true },
    { to: "/menu", label: "Menu", end: false },
    { to: "/about", label: "About", end: false },
    { to: "/contact", label: "Contact", end: false },
  ];

  const userInitial = user ? (user.name ? user.name[0].toUpperCase() : user.email ? user.email[0].toUpperCase() : "U") : null;

  return (
    <header
      data-scrolled={isScrolled ? "true" : "false"}
      className={`sticky top-0 z-50 backdrop-blur-md border-b transition-[box-shadow,border-color,background-color] duration-300 ${
        isScrolled
          ? "bg-white/98 border-slate-200/80 shadow-md shadow-slate-900/[0.06]"
          : "bg-white/95 border-slate-100 shadow-none"
      }`}
    >
      <AnimatePresence initial={false}>
        {storeSettings && (storeSettings.isEffectiveOpen === false || storeSettings.restaurantOpen === false) ? (
          <m.div
            key="store-closed-banner"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: FN_EASE }}
            className="overflow-hidden bg-rose-600 text-white text-[11px] font-bold shadow-xs"
          >
            <div className="py-1.5 px-4 text-center tracking-wide flex items-center justify-center gap-2">
              <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
              <span>{getClosedStoreNotice(storeSettings)}</span>
            </div>
          </m.div>
        ) : storeSettings?.announcement ? (
          <m.div
            key="store-announcement-banner"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: FN_EASE }}
            className="overflow-hidden bg-emerald-700 text-white text-[11px] font-semibold"
          >
            <div className="py-1 px-4 text-center tracking-wide">
              <span>{storeSettings.announcement}</span>
            </div>
          </m.div>
        ) : null}
      </AnimatePresence>
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-10 py-3.5">
        <Link to="/" className="flex items-center gap-2 sm:gap-2.5 group shrink-0">
          <img src={LOGO} alt={storeSettings?.restaurantName || "Food Ninja"} className="h-8 w-8 sm:h-9 sm:w-9 rounded-full object-cover shadow-2xs group-hover:scale-105 group-hover:-rotate-3 transition-transform duration-300" />
          <span className="font-black text-lg sm:text-xl tracking-tight text-slate-900 whitespace-nowrap">
            {storeSettings?.restaurantName ? (
              (() => {
                const parts = storeSettings.restaurantName.trim().split(/\s+/);
                if (parts.length > 1) {
                  return (
                    <>
                      {parts[0]} <span className="text-emerald-600">{parts.slice(1).join(" ")}</span>
                    </>
                  );
                }
                return storeSettings.restaurantName;
              })()
            ) : (
              <>Food<span className="text-emerald-600">Ninja</span></>
            )}
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-5 lg:gap-8 xl:gap-10 shrink-0">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `relative text-[15px] font-semibold transition-colors duration-200 py-1 whitespace-nowrap rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/40 ${
                  isActive ? "text-slate-900" : "text-slate-600 hover:text-slate-900"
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
                      className="absolute bottom-[-20px] left-0 right-0 h-[2.5px] rounded-full bg-emerald-600"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2.5 sm:gap-4 lg:gap-5 shrink-0">
          <div ref={searchRef} className="relative">
            {/* Inline animated search on lg+ viewports */}
            <div className="hidden lg:block">
              <AnimatePresence mode="wait" initial={false}>
                {searchOpen ? (
                  <m.form
                    key="header-search-open"
                    onSubmit={handleSearchSubmit}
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
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-40 xl:w-56 rounded-full border border-emerald-500 bg-slate-50 py-1.5 pl-3.5 pr-8 text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          onClick={handleClearSearch}
                          className="absolute right-2.5 text-slate-400 hover:text-slate-600 text-xs font-bold cursor-pointer"
                          title="Clear"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                    <m.button
                      type="submit"
                      whileHover={{ scale: 1.06 }}
                      whileTap={{ scale: 0.92 }}
                      className="ml-1.5 rounded-full bg-emerald-600 p-1.5 text-white hover:bg-emerald-700 transition shadow-xs cursor-pointer"
                      title="Search"
                    >
                      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <circle cx="11" cy="11" r="8" />
                        <line x1="21" y1="21" x2="16.65" y2="16.65" />
                      </svg>
                    </m.button>
                  </m.form>
                ) : (
                  <m.button
                    key="header-search-closed"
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
                    className="text-slate-700 hover:text-slate-950 transition p-1 cursor-pointer"
                    title="Search dishes"
                    aria-label="Search"
                  >
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="11" cy="11" r="8" />
                      <line x1="21" y1="21" x2="16.65" y2="16.65" />
                    </svg>
                  </m.button>
                )}
              </AnimatePresence>
            </div>

            {/* Compact trigger on < lg viewports (opens slide-down search bar below header) */}
            <button
              type="button"
              onClick={() => {
                setSearchOpen((prev) => {
                  const next = !prev;
                  if (next) setTimeout(() => mobileSearchInputRef.current?.focus(), 160);
                  return next;
                });
              }}
              className={`lg:hidden p-1 transition cursor-pointer ${searchOpen ? "text-emerald-700" : "text-slate-700 hover:text-slate-950"}`}
              title="Search dishes"
              aria-label="Search"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </button>
          </div>

          <Link
            to="/cart"
            className="relative text-slate-700 hover:text-slate-950 transition p-1"
            title="Cart"
            aria-label="Cart"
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
                  className="absolute -top-1.5 -right-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-emerald-600 px-1 text-[10px] font-bold text-white shadow-xs"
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
                onClick={() => setUserDropdown(!userDropdown)}
                className="flex items-center gap-1.5 focus:outline-none cursor-pointer group"
                aria-label="User profile menu"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white shadow-xs ring-2 ring-emerald-500/20 group-hover:ring-emerald-500/40 transition">
                  {userInitial}
                </div>
                <svg viewBox="0 0 20 20" className={`h-4 w-4 text-slate-500 transition-transform duration-200 ${userDropdown ? "rotate-180" : ""}`} fill="currentColor">
                  <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </button>

              <AnimatePresence>
                {userDropdown && (
                  <m.div
                    initial={{ opacity: 0, y: -6, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.96 }}
                    transition={{ duration: 0.16, ease: FN_EASE }}
                    className="absolute right-0 mt-2.5 w-52 origin-top-right rounded-2xl border border-slate-100 bg-white py-2 shadow-xl z-50"
                  >
                    <div className="px-4 py-2 border-b border-slate-100">
                      <p className="text-xs font-bold text-slate-900 truncate">
                        {user.name || user.email}
                      </p>
                      <p className="text-[11px] text-slate-400 truncate">
                        {user.email}
                      </p>
                    </div>
                    <Link
                      to="/orders"
                      onClick={() => setUserDropdown(false)}
                      className="block px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                    >
                      My Orders
                    </Link>
                    <Link
                      to="/wishlist"
                      onClick={() => setUserDropdown(false)}
                      className="block px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                    >
                      My Wishlist
                    </Link>
                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setUserDropdown(false)}
                        className="block px-4 py-2 text-xs font-bold text-emerald-600 hover:bg-emerald-50 transition-colors"
                      >
                        Admin Dashboard
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 border-t border-slate-100 cursor-pointer transition-colors"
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
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-full bg-slate-900 hover:bg-emerald-600 text-white px-2.5 sm:px-3.5 py-1.5 text-xs font-bold transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md active:scale-95 shadow-xs"
            >
              <svg className="h-3.5 w-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              <span>Sign In</span>
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden flex h-8 w-8 shrink-0 items-center justify-center text-slate-700 rounded-lg hover:bg-slate-50 transition"
            aria-label="Toggle mobile menu"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
              {mobileMenuOpen ? (
                <path strokeLinecap="round" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Animated Search Panel for tablet/mobile (< lg) */}
      <AnimatePresence initial={false}>
        {searchOpen && (
          <m.div
            ref={mobileSearchBarRef}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: FN_EASE }}
            className="lg:hidden overflow-hidden border-t border-slate-100 bg-slate-50/80"
          >
            <form onSubmit={handleSearchSubmit} className="mx-auto flex max-w-2xl items-center gap-2 px-4 py-2.5">
              <div className="relative flex-1">
                <input
                  ref={mobileSearchInputRef}
                  type="text"
                  placeholder="Search dishes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-full border border-emerald-500 bg-white py-1.5 pl-3.5 pr-8 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-bold cursor-pointer"
                    title="Clear"
                  >
                    ✕
                  </button>
                )}
              </div>
              <button
                type="submit"
                className="rounded-full bg-emerald-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 transition shadow-xs cursor-pointer"
              >
                Search
              </button>
            </form>
          </m.div>
        )}
      </AnimatePresence>

      <AnimatePresence initial={false}>
        {mobileMenuOpen && (
          <m.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: FN_EASE }}
            className="md:hidden overflow-hidden border-t border-slate-100 bg-white"
          >
            <div className="px-6 py-4 space-y-3">
              <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 pb-2">
                <input
                  type="text"
                  placeholder="Search dishes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-800 focus:outline-none focus:border-emerald-500"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs active:scale-95 transition"
                >
                  Search
                </button>
              </form>

              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileMenuOpen(false)}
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
              <Link to="/orders" onClick={() => setMobileMenuOpen(false)} className="block text-sm font-semibold text-slate-800 hover:text-emerald-700 transition-colors">
                My Orders
              </Link>
              {!user && (
                <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="block text-sm font-bold text-emerald-700">
                  Sign In
                </Link>
              )}
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Header;
