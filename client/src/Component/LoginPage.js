import { useState, useEffect, useContext } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import UserContext from "./Usercontext";
import { API_BASE_URL, LOGO } from "../utils/Constants";
import { getStoredUser, setAuthSession } from "../utils/authClient";
import { useDispatch } from "react-redux";
import { clearCart } from "../utils/cartSlice";
import { AnimatePresence, FN_EASE, m } from "./MotionPrimitives";
import { useToast } from "./ToastContext";

const LoginPage = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const { setUser } = useContext(UserContext);
    const { showToast } = useToast();
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();
    const from = location.state?.from?.pathname || "/";
    const isFromCheckout = from === "/checkout";
    const [showCheckoutNotice, setShowCheckoutNotice] = useState(isFromCheckout);

    useEffect(() => {
        if (!isFromCheckout) return;
        const timer = setTimeout(() => {
            setShowCheckoutNotice(false);
        }, 5000); // 5 seconds    
        return () => clearTimeout(timer);
    }, [isFromCheckout]);

    const handleLogin = async (e) => {
        e.preventDefault();

        if (email.trim() === "" || password.trim() === "") {
            setError("Please enter both email and password.");
            return;
        }

        try {
            setSubmitting(true);
            setError("");

            const res = await fetch(`${API_BASE_URL}/users/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({ email: email.trim(), password }),
            });

            const data = await res.json();

            if (res.ok && data.user) {
                const loggedUser = {
                    id: data.user.id,
                    name: data.user.name,
                    email: data.user.email,
                    role: data.user.role
                };

                const previousUser = getStoredUser();
                if (previousUser && String(previousUser.id || previousUser._id) !== String(loggedUser.id)) {
                    dispatch(clearCart());
                }
                setAuthSession(data.token, loggedUser);
                setUser(loggedUser);
                showToast({
                    variant: "cart",
                    title: `Welcome back, ${loggedUser.name || "Foodie"}!`,
                    message: "Signed in to FoodNinja.",
                });

                if (data.user.role === "admin") {
                    navigate("/admin");
                } else {
                    navigate(from, { replace: true });
                }
            } else {
                setError(data.message || "Invalid email or password. Please check your credentials.");
            }
        } catch (err) {
            console.error("Login error:", err);
            setError("Unable to connect to server. Please check your network connection.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <section className="flex min-h-[80vh] items-center justify-center bg-slate-50 px-4 py-12">
            <m.div
                initial={{ opacity: 0, y: 18, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.38, ease: FN_EASE }}
                className="w-full max-w-md rounded-2xl bg-white p-7 sm:p-8 shadow-sm border border-slate-200"
            >
                {/* Brand Header */}
                <div className="text-center mb-6">
                    <Link to="/" className="inline-flex justify-center mb-3 group">
                        <img src={LOGO} alt="Food Ninja" className="h-14 w-14 rounded-full object-cover shadow-xs border border-slate-200 group-hover:scale-105 transition-transform duration-300" />
                    </Link>
                    <h1 className="text-2xl font-black text-slate-900">
                        Welcome to Food<span className="text-emerald-600">Ninja</span>
                    </h1>
                    <p className="mt-1 text-xs text-slate-500">
                        Sign in to your account to place and track orders.
                    </p>
                </div>

                {/* 3-5 Word Single-Line Notice (Auto-dismisses in 30s) */}
                <AnimatePresence>
                    {showCheckoutNotice && (
                        <m.div
                            initial={{ opacity: 0, height: 0, y: -6 }}
                            animate={{ opacity: 1, height: "auto", y: 0 }}
                            exit={{ opacity: 0, height: 0, y: -6 }}
                            transition={{ duration: 0.22, ease: FN_EASE }}
                            className="overflow-hidden mb-4"
                        >
                            <div className="rounded-xl bg-emerald-50 border border-emerald-200/90 px-3.5 py-2 text-xs font-semibold text-emerald-800 flex items-center justify-between gap-2 shadow-2xs">
                                <div className="flex items-center gap-2 min-w-0">
                                    <span className="h-2 w-2 rounded-full bg-emerald-600 animate-pulse shrink-0" />
                                    <span className="whitespace-nowrap">Sign in to checkout</span>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setShowCheckoutNotice(false)}
                                    className="text-emerald-700 hover:text-emerald-900 text-xs font-bold shrink-0 cursor-pointer px-1"
                                    aria-label="Dismiss notice"
                                >
                                    ✕
                                </button>
                            </div>
                        </m.div>
                    )}
                </AnimatePresence>

                {/* Form */}
                <form onSubmit={handleLogin} className="mt-4 space-y-4 text-xs">
                    <div>
                        <label className="block font-bold text-slate-700 mb-1">Email Address</label>
                        <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-xs outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                            placeholder="name@example.com"
                        />
                    </div>

                    <div>
                        <label className="block font-bold text-slate-700 mb-1">Password</label>
                        <div className="relative">
                            <input
                                type={showPassword ? "text" : "password"}
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 pr-10 text-xs outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                                placeholder="Enter your password"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 font-bold text-[11px] cursor-pointer"
                            >
                                {showPassword ? "HIDE" : "SHOW"}
                            </button>
                        </div>
                    </div>

                    <AnimatePresence>
                        {error && (
                            <m.div
                                initial={{ opacity: 0, x: -6 }}
                                animate={{ opacity: 1, x: [0, -4, 4, -2, 0] }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.3 }}
                                className="rounded-lg bg-red-50 border border-red-200 p-3 text-xs font-semibold text-red-700"
                            >
                                {error}
                            </m.div>
                        )}
                    </AnimatePresence>

                    <m.button
                        type="submit"
                        disabled={submitting}
                        whileHover={!submitting ? { scale: 1.01 } : undefined}
                        whileTap={!submitting ? { scale: 0.98 } : undefined}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-sm transition-colors hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
                    >
                        {submitting && (
                            <span className="h-3.5 w-3.5 rounded-full border-2 border-white/40 border-t-white animate-spin" aria-hidden="true" />
                        )}
                        <span>{submitting ? "Logging in..." : "Login to Account"}</span>
                    </m.button>
                </form>

                {/* Footer Switch */}
                <p className="mt-6 text-center text-xs text-slate-600">
                    Don't have an account?{" "}
                    <Link to="/register" className="font-bold text-emerald-600 hover:underline">
                        Create an account
                    </Link>
                </p>
            </m.div>
        </section>
    );
};

export default LoginPage;
