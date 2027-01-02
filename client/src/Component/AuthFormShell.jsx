import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, CollapseSection, FN_EASE, m } from "./MotionPrimitives";
import { LOGO } from "../utils/Constants";
import { InlineSpinner } from "./SharedUI";

export const PasswordField = ({ label = "Password", value, onChange, placeholder = "Enter your password", required = true }) => {
  const [show, setShow] = useState(false);

  return (
    <div>
      <label className="block font-bold text-slate-700 mb-1">{label}</label>
      <div className="relative">
        <input
          type={show ? "text" : "password"}
          required={required}
          value={value}
          onChange={onChange}
          className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 pr-10 text-xs outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-500/20"
          placeholder={placeholder}
        />
        <button
          type="button"
          onClick={() => setShow((v) => !v)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 font-bold text-[11px] cursor-pointer"
        >
          {show ? "HIDE" : "SHOW"}
        </button>
      </div>
    </div>
  );
};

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
    <section className="flex min-h-[calc(100vh-140px)] items-center justify-center bg-[#fafafa] px-3 py-3 sm:px-6 sm:py-5">
      <m.div
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.38, ease: FN_EASE }}
        className="grid w-full max-w-4xl overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-lg md:grid-cols-12"
      >
        {/* Left Editorial Food Panel (Desktop & Tablet) */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-slate-950 p-6 lg:p-7 text-white md:col-span-5 md:flex">
          <img
            src="/hero/slide-02.webp"
            alt="FoodNinja Signature Spread"
            className="absolute inset-0 h-full w-full object-cover object-center opacity-80"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/55 to-slate-950/25"
          />

          <div className="relative z-10">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-slate-950/55 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-[#E23744]" />
              Delhi NCR Kitchen
            </span>
          </div>

          <div className="relative z-10 space-y-4">
            <div>
              <h2 className="text-2xl font-black leading-[1.15] tracking-tight">
                Freshly Cooked,
                <span className="block text-red-400">Delivered Hot.</span>
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-slate-200/90">
                Order from 300+ freshly prepared dishes across 20 cuisines with live kitchen tracking.
              </p>
            </div>

            <ul className="space-y-2 border-t border-white/15 pt-3.5 text-[11px] font-medium text-slate-100">
              <li className="flex items-center gap-2.5">
                <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#E23744] text-[9px] font-bold text-white">✓</span>
                <span>300+ Freshly Made Dishes</span>
              </li>
              <li className="flex items-center gap-2.5">
                <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#E23744] text-[9px] font-bold text-white">✓</span>
                <span>Hot Delivery in 25–30 Mins</span>
              </li>
              <li className="flex items-center gap-2.5">
                <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#E23744] text-[9px] font-bold text-white">✓</span>
                <span>Pay via UPI, Cards, or Cash</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="p-5 sm:p-7 md:col-span-7 flex flex-col justify-center">
          <div className="mb-4 text-left">
            <div className="flex items-center gap-2.5 sm:gap-3">
              <Link to="/" className="group shrink-0">
                <img
                  src={LOGO}
                  alt="Food Ninja"
                  className="h-9 w-9 sm:h-10 sm:w-10 rounded-full object-contain bg-white border border-slate-200 ring-2 ring-red-500/15 group-hover:scale-105 group-hover:rotate-90 transition-transform duration-500"
                />
              </Link>
              <h1 className="text-lg sm:text-2xl font-black tracking-tight text-slate-900 whitespace-nowrap">
                {titlePrefix} Food<span className="text-[#E23744]">Ninja</span>
              </h1>
            </div>
            <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">{subtitle}</p>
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
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#E23744] py-3 text-xs font-bold uppercase tracking-wider text-white shadow-sm transition-colors hover:bg-red-700 disabled:opacity-60 cursor-pointer"
            >
              {submitting && <InlineSpinner />}
              <span>{submitting ? submittingLabel : submitLabel}</span>
            </m.button>
          </form>

          {footer}
        </div>
      </m.div>
    </section>
  );
};

export default AuthFormShell;
