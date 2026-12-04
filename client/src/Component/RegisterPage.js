import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API_BASE_URL, LOGO } from "../utils/Constants";
import { useAppDialog } from "./AppDialog";
import { AnimatePresence, FN_EASE, m } from "./MotionPrimitives";

const RegisterPage = () => {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [phone, setPhone] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const navigate = useNavigate();
    const { alert: showDialog } = useAppDialog();

    const handleRegister = async (e) => {
        e.preventDefault();

        if (name.trim() === "" || email.trim() === "" || password.trim() === "") {
            setError("Please fill all required fields.");
            return;
        }

        if (password.length < 6) {
            setError("Password must be at least 6 characters long.");
            return;
        }

        try {
            setSubmitting(true);
            setError("");

            const res = await fetch(`${API_BASE_URL}/users/register`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({
                    name: name.trim(),
                    email: email.trim(),
                    password,
                    phone: phone.trim()
                }),
            });

            const data = await res.json();

            if (res.ok) {
                await showDialog("Your account is ready. Sign in with your new credentials.", {
                    title: "Account created",
                    variant: "success",
                    confirmLabel: "Go to Sign In",
                });
                navigate("/login");
            } else {
                setError(data.message || "Registration failed. Please try a different email.");
            }
        } catch (err) {
            console.error("Registration error:", err);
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
                        Join Food<span className="text-emerald-600">Ninja</span>
                    </h1>
                    <p className="mt-1 text-xs text-slate-500">
                        Sign up to order delicious meals and track deliveries.
                    </p>
                </div>

                {/* Form */}
                <form onSubmit={handleRegister} className="mt-6 space-y-4 text-xs">
                    <div>
                        <label className="block font-bold text-slate-700 mb-1">Full Name *</label>
                        <input
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-xs outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                            placeholder="e.g. Mohd Zaid"
                        />
                    </div>

                    <div>
                        <label className="block font-bold text-slate-700 mb-1">Email Address *</label>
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
                        <label className="block font-bold text-slate-700 mb-1">Phone Number (Optional)</label>
                        <input
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-xs outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                            placeholder="10-digit mobile number"
                        />
                    </div>

                    <div>
                        <label className="block font-bold text-slate-700 mb-1">Password *</label>
                        <div className="relative">
                            <input
                                type={showPassword ? "text" : "password"}
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 pr-10 text-xs outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                                placeholder="Create a strong password"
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
                        <span>{submitting ? "Creating Account..." : "Register Account"}</span>
                    </m.button>
                </form>

                {/* Footer Switch */}
                <p className="mt-6 text-center text-xs text-slate-600">
                    Already have an account?{" "}
                    <Link to="/login" className="font-bold text-emerald-600 hover:underline">
                        Login here
                    </Link>
                </p>
            </m.div>
        </section>
    );
};

export default RegisterPage;
