import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../utils/Constants";
import { useAppDialog } from "./AppDialog";
import AuthFormShell, { PasswordField } from "./AuthFormShell";

const RegisterPage = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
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
          phone: phone.trim(),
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
    } catch {
      setError("Unable to connect to server. Please check your network connection.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthFormShell
      titlePrefix="Join"
      subtitle="Sign up to order delicious meals and track deliveries."
      onSubmit={handleRegister}
      formClassName="mt-3 space-y-3 text-xs"
      error={error}
      submitting={submitting}
      submitLabel="Register Account"
      submittingLabel="Creating Account..."
      footer={
        <p className="mt-4 text-center text-xs text-slate-600">
          Already have an account?{" "}
          <Link to="/login" className="font-bold text-red-600 hover:underline">
            Login here
          </Link>
        </p>
      }
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="block font-bold text-slate-700 mb-1">Full Name *</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-xs outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-500/20"
            placeholder="e.g. Mohd Zaid"
          />
        </div>

        <div>
          <label className="block font-bold text-slate-700 mb-1">Phone (Optional)</label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-xs outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-500/20"
            placeholder="10-digit mobile number"
          />
        </div>
      </div>

      <div>
        <label className="block font-bold text-slate-700 mb-1">Email Address *</label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-xs outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-500/20"
          placeholder="name@example.com"
        />
      </div>

      <PasswordField
        label="Password *"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Create a strong password"
      />
    </AuthFormShell>
  );
};

export default RegisterPage;
