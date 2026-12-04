import { useState, useEffect, useContext } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useDispatch } from "react-redux";
import UserContext from "./Usercontext";
import { API_BASE_URL } from "../utils/Constants";
import { getStoredUser, setAuthSession } from "../utils/authClient";
import { clearCart } from "../utils/cartSlice";
import { useToast } from "./ToastContext";
import AuthFormShell, { PasswordField } from "./AuthFormShell";

const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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
    const timer = setTimeout(() => setShowCheckoutNotice(false), 5000);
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
          role: data.user.role,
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

        navigate(data.user.role === "admin" ? "/admin" : from, { replace: data.user.role !== "admin" });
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
    <AuthFormShell
      titlePrefix="Welcome to"
      subtitle="Sign in to your account to place and track orders."
      onSubmit={handleLogin}
      formClassName="mt-4 space-y-4 text-xs"
      error={error}
      submitting={submitting}
      submitLabel="Login to Account"
      submittingLabel="Logging in..."
      notice={
        showCheckoutNotice ? (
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
        ) : null
      }
      footer={
        <p className="mt-6 text-center text-xs text-slate-600">
          Don't have an account?{" "}
          <Link to="/register" className="font-bold text-emerald-600 hover:underline">
            Create an account
          </Link>
        </p>
      }
    >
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

      <PasswordField
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Enter your password"
      />
    </AuthFormShell>
  );
};

export default LoginPage;
