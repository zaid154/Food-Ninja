import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, CollapseSection, FN_EASE, m } from "./MotionPrimitives";
import { LOGO } from "../utils/Constants";
import { InlineSpinner } from "./SharedUI";

/**
 * Reusable password input with an accessible visibility toggle.
 */
export const PasswordField = ({
  label = "Password",
  value,
  onChange,
  placeholder = "Enter your password",
  required = true,
}) => {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div>
      <label className="block font-bold text-slate-700 mb-1">{label}</label>
      <div className="relative">
        <input
          type={showPassword ? "text" : "password"}
          required={required}
          value={value}
          onChange={onChange}
          className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 pr-10 text-xs outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
          placeholder={placeholder}
        />
        <button
          type="button"
          onClick={() => setShowPassword((prev) => !prev)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 font-bold text-[11px] cursor-pointer"
        >
          {showPassword ? "HIDE" : "SHOW"}
        </button>
      </div>
    </div>
  );
};

/**
 * Shared animated authentication card layout for Login and Register pages.
 */
const AuthFormShell = ({
  titlePrefix,
  subtitle,
  notice,
  onSubmit,
  formClassName = "mt-4 space-y-4 text-xs",
  error,
  submitting,
  submitLabel,
  submittingLabel,
  footer,
  children,
}) => {
  return (
    <section className="flex min-h-[80vh] items-center justify-center bg-slate-50 px-4 py-12">
      <m.div
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.38, ease: FN_EASE }}
        className="w-full max-w-md rounded-2xl bg-white p-7 sm:p-8 shadow-sm border border-slate-200"
      >
        <div className="text-center mb-6">
          <Link to="/" className="inline-flex justify-center mb-3 group">
            <img
              src={LOGO}
              alt="Food Ninja"
              className="h-14 w-14 rounded-full object-contain bg-white shadow-xs border border-slate-200 ring-4 ring-emerald-500/10 group-hover:scale-105 group-hover:rotate-90 transition-transform duration-500"
            />
          </Link>
          <h1 className="text-2xl font-black text-slate-900">
            {titlePrefix} Food<span className="text-emerald-600">Ninja</span>
          </h1>
          <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
        </div>

        <AnimatePresence>
          {notice && (
            <CollapseSection
              initial={{ opacity: 0, height: 0, y: -6 }}
              animate={{ opacity: 1, height: "auto", y: 0 }}
              exit={{ opacity: 0, height: 0, y: -6 }}
              className="mb-4"
            >
              {notice}
            </CollapseSection>
          )}
        </AnimatePresence>

        <form onSubmit={onSubmit} className={formClassName}>
          {children}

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
            {submitting && <InlineSpinner />}
            <span>{submitting ? submittingLabel : submitLabel}</span>
          </m.button>
        </form>

        {footer}
      </m.div>
    </section>
  );
};

export default AuthFormShell;
