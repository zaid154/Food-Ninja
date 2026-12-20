import { useState, useEffect, useRef, useContext } from "react";
import { NavLink, Link, Outlet, useNavigate, useLocation } from "react-router-dom";
import AdminLoginPage from "./admin/AdminLoginPage";
import Header from "./Header";
import Footer from "./Footer";
import UserContext from "./Usercontext";
import { API_BASE_URL, LOGO } from "../utils/Constants";
import { authFetch, setAuthSession, fetchCurrentSessionUser, logoutFromServer } from "../utils/authClient";
import { useAppDialog } from "./AppDialog";
import { useDispatch } from "react-redux";
import { clearCart } from "../utils/cartSlice";

const AdminLayout = () => {
  const { confirm, alert: showDialog } = useAppDialog();
  const { setUser } = useContext(UserContext);
  const dispatch = useDispatch();
  const location = useLocation();
  const [isAdminAuth, setIsAdminAuth] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [adminUser, setAdminUser] = useState(null);
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [authError, setAuthError] = useState("");

  const [orders, setOrders] = useState([]);
  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const toastTimeoutRef = useRef(null);

  const navigate = useNavigate();

  const [userDropdown, setUserDropdown] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setUserDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      clearTimeout(toastTimeoutRef.current);
    };
  }, []);

  const showToast = (text) => {
    setMsg(text);
    clearTimeout(toastTimeoutRef.current);
    toastTimeoutRef.current = setTimeout(() => {
      setMsg("");
      toastTimeoutRef.current = null;
    }, 5000);
  };

  useEffect(() => {
    let active = true;
    fetchCurrentSessionUser()
      .then((me) => {
        if (!active) return;
        if (me && me.role === "admin") {
          setAdminUser(me);
          setUser(me);
          setIsAdminAuth(true);
        } else {
          setAdminUser(null);
          setIsAdminAuth(false);
        }
      })
      .catch(() => {
        if (active) setIsAdminAuth(false);
      })
      .finally(() => {
        if (active) setCheckingAuth(false);
      });
    return () => { active = false; };
  }, []);

  const handleAdminLogin = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    const cleanEmail = adminEmail.trim().toLowerCase();
    if (!cleanEmail || !adminPassword) {
      setAuthError("Please enter both admin email and password.");
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/users/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email: cleanEmail, password: adminPassword }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.user) {
        if (data.user.role !== "admin") {
          setAuthError("Access denied: this account does not have administrator privileges.");
          return;
        }
        setAuthSession(data.token, data.user);
        setAdminUser(data.user);
        setUser(data.user);
        setIsAdminAuth(true);
        setAdminPassword("");
        setAuthError("");
        return;
      }
      setAuthError(data.message || "Invalid admin credentials. Please check your email and password.");
    } catch {
      setAuthError("Unable to verify credentials with server. Please try again.");
    }
  };

  const handleAdminLogout = async () => {
    await logoutFromServer();
    dispatch(clearCart());
    setAdminUser(null);
    setUser(null);
    setIsAdminAuth(false);
    navigate("/");
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      const [ordRes, foodRes, inqRes, catRes] = await Promise.all([
        authFetch(`${API_BASE_URL}/orders`).then((r) => (r.status === 401 || r.status === 403 ? { _unauthorized: true } : r.json())).catch(() => ({ orders: [] })),
        fetch(`${API_BASE_URL}/recipes?all=true`).then((r) => r.json()).catch(() => ({ recipes: [] })),
        authFetch(`${API_BASE_URL}/contact`).then((r) => (r.status === 401 || r.status === 403 ? { _unauthorized: true } : r.json())).catch(() => ({ inquiries: [] })),
        fetch(`${API_BASE_URL}/categories?includeInactive=true`).then((r) => r.json()).catch(() => ({ categories: [] })),
      ]);
      if (ordRes?._unauthorized || inqRes?._unauthorized) {
        await handleAdminLogout();
        return;
      }
      setOrders(ordRes.orders || []);
      setFoods(foodRes.recipes || []);
      setInquiries(inqRes.inquiries || []);
      setCategories(catRes.categories || []);
    } catch (err) {
      console.error("Admin data fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdminAuth) {
      fetchData();
      const interval = setInterval(fetchData, 30000);
      return () => clearInterval(interval);
    }
  }, [isAdminAuth]);

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      const res = await authFetch(`${API_BASE_URL}/orders/${orderId}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        showToast(`Order #${orderId} status updated to ${newStatus}`);
        setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o)));
      }
    } catch {
      showDialog("Failed to update order status.", { title: "Update failed", variant: "error" });
    }
  };

  const handleDeleteInquiry = async (id) => {
    if (!await confirm("This customer inquiry will be permanently removed.", {
      title: "Delete customer inquiry?",
      variant: "danger",
      confirmLabel: "Delete Inquiry",
    })) return;
    try {
      const res = await authFetch(`${API_BASE_URL}/contact/${id}`, { method: "DELETE" });
      if (res.ok) {
        showToast("Customer inquiry deleted successfully");
        setInquiries((prev) => prev.filter((i) => (i._id || i.id) !== id));
      }
    } catch {
      showDialog("Failed to delete customer inquiry.", { title: "Could not delete inquiry", variant: "error" });
    }
  };

  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-emerald-600 border-t-transparent" />
      </div>
    );
  }

  if (!isAdminAuth) {
    return (
      <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
        <Header />
        <main className="flex-1">
          <AdminLoginPage
            adminEmail={adminEmail}
            setAdminEmail={setAdminEmail}
            adminPassword={adminPassword}
            setAdminPassword={setAdminPassword}
            authError={authError}
            onLogin={handleAdminLogin}
          />
        </main>
        <Footer />
      </div>
    );
  }

  const navLinks = [
    {
      to: "/admin",
      end: true,
      label: "Overview",
      badge: null,
      icon: (
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      )
    },
    {
      to: "/admin/orders",
      end: false,
      label: "Orders",
      badge: orders.length,
      icon: (
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
        </svg>
      )
    },
    {
      to: "/admin/foods",
      end: false,
      label: "Dishes",
      badge: foods.length,
      icon: (
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      )
    },
    {
      to: "/admin/categories",
      end: false,
      label: "Categories",
      badge: categories.length,
      icon: (
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
        </svg>
      )
    },
    {
      to: "/admin/customers",
      end: false,
      label: "Customers",
      badge: null,
      icon: (
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      )
    },
    {
      to: "/admin/settings",
      end: false,
      label: "Settings",
      badge: null,
      icon: (
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      )
    },
    {
      to: "/admin/inquiries",
      end: false,
      label: "Messages",
      badge: inquiries.filter((i) => !i.isResolved).length,
      icon: (
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      )
    }
  ];

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-slate-50 text-slate-900 flex flex-col">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white shadow-2xs">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8 py-3">
          <div className="shrink-0">
            <Link to="/admin" className="flex items-center gap-2">
              <img src={LOGO} alt="Food Ninja Admin" className="h-8 w-8 rounded-full object-contain bg-white border border-slate-200/90 ring-2 ring-emerald-500/15 shadow-xs" />
              <span className="font-black text-lg tracking-tight text-slate-900">Food<span className="text-emerald-600">Ninja</span></span>
              <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-600 text-white px-2 py-0.5 rounded-full shadow-xs">Admin</span>
            </Link>
          </div>

          <nav className="hidden lg:flex min-w-0 flex-1 items-center justify-center gap-1 overflow-x-auto scrollbar-none text-xs font-semibold">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 px-2.5 xl:px-3 py-1.5 rounded-xl transition whitespace-nowrap shrink-0 ${
                    isActive
                      ? "bg-emerald-600 text-white font-bold shadow-xs"
                      : "text-slate-600 hover:text-emerald-700 hover:bg-emerald-50/70"
                  }`
                }
              >
                {link.icon}
                <span>{link.label}</span>
                {link.badge !== null && (
                  <span className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold transition ${
                    location.pathname === link.to || (link.to !== "/admin" && location.pathname.startsWith(link.to))
                      ? "bg-white text-emerald-800"
                      : "bg-emerald-100 text-emerald-800"
                  }`}>
                    {link.badge}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="relative shrink-0" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setUserDropdown(!userDropdown)}
              className="flex items-center gap-1.5 focus:outline-none cursor-pointer"
              aria-label="Admin profile menu"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white shadow-xs ring-2 ring-emerald-500/20">
                A
              </div>
              <svg viewBox="0 0 20 20" className="h-4 w-4 text-slate-500" fill="currentColor">
                <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>

            {userDropdown && (
              <div className="absolute right-0 mt-2.5 w-56 rounded-2xl border border-slate-100 bg-white py-2 shadow-xl z-50">
                <div className="px-4 py-2.5 border-b border-slate-100">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-slate-900 truncate">{adminUser?.name || "Store Administrator"}</p>
                    <span className="rounded bg-emerald-50 text-emerald-700 border border-emerald-200 px-1.5 py-0.5 text-[9px] font-bold uppercase">
                      Admin
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 truncate mt-0.5">{adminUser?.email || "Administrator"}</p>
                </div>
                <Link
                  to="/"
                  target="_blank"
                  onClick={() => setUserDropdown(false)}
                  className="flex items-center justify-between px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <span>View Customer Store</span>
                  <span className="text-slate-400">↗</span>
                </Link>
                <Link
                  to="/orders"
                  onClick={() => setUserDropdown(false)}
                  className="block px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Customer Orders Page
                </Link>
                <Link
                  to="/wishlist"
                  onClick={() => setUserDropdown(false)}
                  className="block px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Customer Wishlist
                </Link>
                <div className="border-t border-slate-100 mt-1 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setUserDropdown(false);
                      handleAdminLogout();
                    }}
                    className="w-full text-left px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 flex items-center gap-1.5 cursor-pointer"
                  >
                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                    <span>Logout</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="lg:hidden border-t border-slate-100 bg-white">
          <div className="mx-auto flex max-w-7xl items-center gap-1 px-4 sm:px-6 overflow-x-auto scrollbar-none text-xs font-semibold py-2">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition whitespace-nowrap ${
                    isActive
                      ? "bg-emerald-600 text-white font-bold shadow-xs"
                      : "text-slate-600 hover:text-emerald-700 hover:bg-emerald-50/70"
                  }`
                }
              >
                {link.icon}
                <span>{link.label}</span>
                {link.badge !== null && (
                  <span className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold transition ${
                    location.pathname === link.to || (link.to !== "/admin" && location.pathname.startsWith(link.to))
                      ? "bg-white text-emerald-800"
                      : "bg-emerald-100 text-emerald-800"
                  }`}>
                    {link.badge}
                  </span>
                )}
              </NavLink>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl w-full flex-1 px-4 sm:px-6 lg:px-8 py-6 min-w-0">
        {msg && (
          <div role="status" aria-live="polite" className="fixed left-4 right-4 top-24 z-[100] mx-auto flex max-w-lg items-center gap-3 rounded-xl border border-emerald-200 bg-white px-4 py-3 text-xs text-slate-700 shadow-xl">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <svg className="h-4 w-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                <path d="m4 10 4 4 8-8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-bold text-emerald-800">Success</p>
              <p className="mt-0.5 break-words text-slate-600">{msg}</p>
            </div>
            <button type="button" onClick={() => { clearTimeout(toastTimeoutRef.current); setMsg(""); }} className="shrink-0 rounded-md px-1.5 py-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="Dismiss notification">✕</button>
          </div>
        )}

        <Outlet
          context={{
            orders,
            foods,
            categories,
            inquiries,
            loading,
            fetchData,
            showToast,
            handleUpdateOrderStatus,
            handleDeleteInquiry,
          }}
        />
      </main>
    </div>
  );
};

export default AdminLayout;
