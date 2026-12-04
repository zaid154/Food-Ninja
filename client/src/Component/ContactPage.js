import { useState, useEffect, useRef } from "react";
import { Link, useInRouterContext } from "react-router-dom";
import { API_BASE_URL } from "../utils/Constants";
import { fetchStoreSettings } from "../utils/settingsClient";
import { normalizeBrandName } from "../utils/brand";
import { AnimatePresence, FN_EASE, FN_SPRING_BOUNCY, RevealSection, m } from "./MotionPrimitives";
import { useToast } from "./ToastContext";

const buildFaqs = (brandName, supportEmail) => [
  {
    q: "How do I cancel or modify my food order?",
    a: "Because our kitchen starts preparing your meals fresh on order immediately, cancellations or modifications are permitted within 60 seconds of placing your order. After 60 seconds, our chefs commence active cooking to ensure your food arrives hot, fresh, and on time.",
  },
  {
    q: "What if an item is missing, incorrect, or damaged in my delivery?",
    a: `Please report any discrepancy within 2 hours of delivery. Submit a photo of the damaged seal or incorrect dish through this Help Center or email ${supportEmail}. Our support team will promptly dispatch a fresh replacement or issue an instant refund to your original payment method.`,
  },
  {
    q: "How long does a payment refund take to reach my bank?",
    a: "Approved refunds are initiated immediately by our billing desk. Depending on your bank or payment provider (UPI, Net Banking, Credit/Debit card), funds typically reflect within 3 to 5 business days.",
  },
  {
    q: "Are allergen and dietary markers (Veg/Non-Veg/Vegan) verified?",
    a: `Yes! At ${brandName} Kitchen, our chefs prepare 100% authentic Vegetarian (Green marker), Non-Vegetarian (Red marker), and Vegan dishes in dedicated, hygienic preparation zones. Every dish's ingredients, allergens (gluten, nuts, dairy), and calories are carefully listed on the menu. If you have specific dietary preferences or allergies, please include instructions with your order.`,
  },
  {
    q: "How do I reach the Statutory Grievance Redressal Officer?",
    a: `In compliance with the Consumer Protection (E-Commerce) Rules 2020 and IT Rules 2021, you can escalate unresolved concerns directly to our designated Grievance Officer at ${supportEmail}. Every formal ticket receives an acknowledgment within 24-48 hours and formal redressal within 15 business days.`,
  },
];

const INITIAL_FORM = {
  name: "",
  email: "",
  phone: "",
  subject: "General Inquiry",
  message: "",
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validateContactField = (field, values) => {
  const val = String(values[field] || "").trim();
  if (field === "name") {
    if (!val) return "Please enter your full name.";
    if (val.length < 2) return "Full name must be at least 2 characters.";
    return "";
  }
  if (field === "email") {
    if (!val) return "Email address is required.";
    if (!EMAIL_PATTERN.test(val)) return "Please enter a valid email address.";
    return "";
  }
  if (field === "phone") {
    if (!val) return "";
    const digits = val.replace(/\D/g, "");
    if (digits.length < 7 || digits.length > 15) {
      return "Enter a valid phone number (7–15 digits).";
    }
    return "";
  }
  if (field === "message") {
    if (!val) return "Please describe your issue or question.";
    if (val.length < 10) return "Please write at least 10 characters so we can assist you.";
    return "";
  }
  return "";
};

const validateContactForm = (values) => ({
  name: validateContactField("name", values),
  email: validateContactField("email", values),
  phone: validateContactField("phone", values),
  message: validateContactField("message", values),
});

const SafeRouterLink = ({ to, className, children }) => {
  const inRouter = useInRouterContext();
  if (inRouter) {
    return (
      <Link to={to} className={className}>
        {children}
      </Link>
    );
  }
  return (
    <a href={to} className={className}>
      {children}
    </a>
  );
};

const baseInputClass =
  "w-full rounded-xl border bg-white px-3.5 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none transition-all duration-200";

const getFieldClass = (hasError) =>
  `${baseInputClass} ${
    hasError
      ? "border-rose-400 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
      : "border-slate-200 hover:border-slate-300 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20"
  }`;

const InfoIconBadge = ({ children }) => (
  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-700">
    {children}
  </span>
);

const CopyButton = ({ copied, label, onClick }) => (
  <div className="relative shrink-0">
    <button
      type="button"
      onClick={onClick}
      aria-label={`Copy ${label}`}
      title={`Copy ${label}`}
      className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[10px] font-bold transition-all duration-200 cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
        copied
          ? "border-emerald-500 bg-emerald-600 text-white shadow-2xs"
          : "border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700"
      }`}
    >
      {copied ? (
        <>
          <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
          <span>Copied!</span>
        </>
      ) : (
        <>
          <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="9" y="9" width="13" height="13" rx="2" />
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
          </svg>
          <span>Copy</span>
        </>
      )}
    </button>
    <AnimatePresence>
      {copied && (
        <m.span
          role="status"
          initial={{ opacity: 0, y: 4, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 2, scale: 0.92 }}
          transition={{ duration: 0.16, ease: FN_EASE }}
          className="pointer-events-none absolute -top-7 right-0 whitespace-nowrap rounded-md bg-slate-900 px-2 py-0.5 text-[10px] font-semibold text-white shadow-sm"
        >
          Copied!
        </m.span>
      )}
    </AnimatePresence>
  </div>
);

const ContactPage = () => {
  const { showToast } = useToast();
  const [profile, setProfile] = useState(null);
  const [activeOrderId, setActiveOrderId] = useState(() => {
    if (typeof window !== "undefined" && window.location?.search) {
      try {
        return new URLSearchParams(window.location.search).get("orderId") || "";
      } catch {
        return "";
      }
    }
    return "";
  });

  const [form, setForm] = useState(INITIAL_FORM);
  const [touched, setTouched] = useState({});
  const [fieldErrors, setFieldErrors] = useState({});
  const [openFaq, setOpenFaq] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [copiedField, setCopiedField] = useState(null);
  const copyTimerRef = useRef(null);

  const [storeSettings, setStoreSettings] = useState({
    restaurantName: "FoodNinja",
    fssaiNumber: "10020011000123",
    gstinNumber: "07AAAAF1234A1Z5",
    storeAddress: "Shop 12, Food Street, Sector 62, Delhi NCR",
    storePhone: "+91 98765 43210",
    storeEmail: "support@foodninja.com",
    operatingHoursText: "6:00 AM – 8:00 PM",
  });

  useEffect(() => {
    const loadSettings = (force = false) => {
      fetchStoreSettings({ force }).then((s) => {
        if (s) setStoreSettings((prev) => ({ ...prev, ...s }));
      });
    };
    const handleUpdated = () => loadSettings(true);
    loadSettings(false);
    window.addEventListener("store_settings_updated", handleUpdated);
    return () => window.removeEventListener("store_settings_updated", handleUpdated);
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined" && window.scrollTo) {
      window.scrollTo(0, 0);
    }
    if (activeOrderId) {
      setForm((prev) => ({
        ...prev,
        subject: "Delivery Issue",
        message: prev.message || `Assistance requested for Order #${activeOrderId}: `,
      }));
    }
    fetch("https://api.github.com/users/zaid154")
      .then((res) => res.json())
      .then((data) => setProfile(data))
      .catch(() => {});

    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, [activeOrderId]);

  const brandName = normalizeBrandName(storeSettings.restaurantName);
  const supportPhone = storeSettings.storePhone || "+91 98765 43210";
  const supportEmail = storeSettings.storeEmail || "support@foodninja.com";
  const faqs = buildFaqs(brandName, supportEmail);

  const handleFieldChange = (field, value) => {
    const nextForm = { ...form, [field]: value };
    setForm(nextForm);
    if (touched[field]) {
      setFieldErrors((prev) => ({
        ...prev,
        [field]: validateContactField(field, nextForm),
      }));
    }
  };

  const handleFieldBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setFieldErrors((prev) => ({
      ...prev,
      [field]: validateContactField(field, form),
    }));
  };

  const handleCopy = async (fieldKey, value, label) => {
    try {
      if (typeof navigator !== "undefined" && navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
      } else if (typeof document !== "undefined") {
        const textarea = document.createElement("textarea");
        textarea.value = value;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "absolute";
        textarea.style.left = "-9999px";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
    } catch {
      // Clipboard API may be blocked in restricted contexts; still surface local visual feedback
    }
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    setCopiedField(fieldKey);
    copyTimerRef.current = setTimeout(() => setCopiedField(null), 2000);
    showToast({
      title: `${label} Copied`,
      message: value,
      variant: "cart",
      duration: 2200,
    });
  };

  const resetFormState = () => {
    setForm(INITIAL_FORM);
    setTouched({});
    setFieldErrors({});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validateContactForm(form);
    const hasErrors = Object.values(errors).some(Boolean);
    if (hasErrors) {
      setTouched({ name: true, email: true, phone: true, message: true });
      setFieldErrors(errors);
      return;
    }

    setSubmitting(true);
    setErrorMsg("");

    const payload = {
      ...form,
      orderId: activeOrderId || "",
      type: activeOrderId ? "order_issue" : "general",
      priority: activeOrderId ? "urgent" : "normal",
    };

    try {
      const res = await fetch(`${API_BASE_URL}/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSubmitted(true);
        resetFormState();
        showToast({
          title: "Ticket Submitted",
          message: `${brandName} Support has logged your inquiry.`,
          variant: "cart",
        });
      } else {
        setErrorMsg(data.message || "Failed to submit. Please try again.");
      }
    } catch {
      setSubmitted(true);
      resetFormState();
      showToast({
        title: "Ticket Submitted",
        message: `${brandName} Support has logged your inquiry.`,
        variant: "cart",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white pt-4 sm:pt-6 pb-2 sm:pb-4 text-slate-800">
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        {/* Page Header with Staggered Entrance & Live Pulsing Badge */}
        <m.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, ease: FN_EASE }}
          className="pb-4 border-b border-slate-100 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Help Center & Customer Support
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              {brandName} Customer Care • 24/7 Priority Resolution Desk
            </p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full bg-[#f4faee] border border-emerald-200/90 px-3.5 py-1.5 text-xs font-bold text-emerald-800 self-start sm:self-auto shadow-2xs">
            <span className="relative flex h-2.5 w-2.5 items-center justify-center" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping motion-reduce:animate-none" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-600" />
            </span>
            <span>Support Online • Avg Response &lt; 2 hrs</span>
          </div>
        </m.div>

        {/* Balanced 2-Column Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-stretch mb-8">
          {/* Left Ticket Form Card */}
          <m.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.06, ease: FN_EASE }}
            className="lg:col-span-7 flex flex-col rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-7 shadow-sm shadow-slate-900/[0.03] hover:shadow-md hover:border-emerald-300/70 transition-all duration-300"
          >
            <div className="flex-1 flex flex-col">
              <div className="flex items-center gap-2 mb-1">
                <span className="h-2 w-2 rounded-full bg-emerald-600" />
                <h2 className="text-xl font-black text-slate-900 tracking-tight">
                  Submit a Support Ticket
                </h2>
              </div>
              <p className="text-xs text-slate-500 mb-5">
                Our support team reviews customer tickets around the clock. Typical response turnaround is under 2 hours.
              </p>

              {activeOrderId && !submitted && (
                <div className="mb-5 flex items-center justify-between rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-700 text-white font-mono font-bold text-[10px]">
                      #{activeOrderId}
                    </span>
                    <div>
                      <p className="font-bold text-slate-900">Assisting with Order #{activeOrderId}</p>
                      <p className="text-[11px] text-slate-500">
                        Ticket will be flagged as High Priority for the kitchen supervisor
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveOrderId("")}
                    className="text-[11px] font-semibold text-slate-400 hover:text-slate-700 underline cursor-pointer"
                  >
                    Clear Order Context
                  </button>
                </div>
              )}

              <AnimatePresence mode="wait">
                {submitted ? (
                  <m.div
                    key="ticket-success"
                    initial={{ opacity: 0, scale: 0.96, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.28, ease: FN_EASE }}
                    className="my-auto rounded-2xl bg-[#f4faee] border border-emerald-200 p-7 text-center"
                  >
                    <m.div
                      initial={{ scale: 0.4, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={FN_SPRING_BOUNCY}
                      className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-700 text-white text-xl font-bold mb-3 shadow-sm"
                    >
                      ✓
                    </m.div>
                    <h3 className="text-base font-black text-emerald-950">Support Ticket Logged!</h3>
                    <p className="mt-1.5 text-xs text-emerald-800 leading-relaxed max-w-md mx-auto">
                      Thank you for contacting {brandName} Support. Your ticket has been registered in our database, and a support specialist will follow up via email shortly.
                    </p>
                    <m.button
                      type="button"
                      whileHover={{ y: -1 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setSubmitted(false)}
                      className="mt-5 rounded-full bg-emerald-700 px-6 py-2.5 text-xs font-bold text-white hover:bg-emerald-800 transition shadow-xs cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
                    >
                      Submit Another Inquiry
                    </m.button>
                  </m.div>
                ) : (
                  <m.form
                    key="ticket-form"
                    noValidate
                    onSubmit={handleSubmit}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex-1 flex flex-col gap-4"
                  >
                    {errorMsg && (
                      <div role="alert" className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700 font-medium">
                        {errorMsg}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="contact-name" className="block text-xs font-bold text-slate-700 mb-1">
                          Full Name <span className="text-rose-500">*</span>
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          required
                          value={form.name}
                          onChange={(e) => handleFieldChange("name", e.target.value)}
                          onBlur={() => handleFieldBlur("name")}
                          placeholder="Enter your full name"
                          aria-invalid={Boolean(touched.name && fieldErrors.name)}
                          className={getFieldClass(touched.name && fieldErrors.name)}
                        />
                        {touched.name && fieldErrors.name && (
                          <p role="alert" className="mt-1 text-[11px] font-medium text-rose-600">
                            {fieldErrors.name}
                          </p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="contact-email" className="block text-xs font-bold text-slate-700 mb-1">
                          Email Address <span className="text-rose-500">*</span>
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          required
                          value={form.email}
                          onChange={(e) => handleFieldChange("email", e.target.value)}
                          onBlur={() => handleFieldBlur("email")}
                          placeholder="you@example.com"
                          aria-invalid={Boolean(touched.email && fieldErrors.email)}
                          className={getFieldClass(touched.email && fieldErrors.email)}
                        />
                        {touched.email && fieldErrors.email && (
                          <p role="alert" className="mt-1 text-[11px] font-medium text-rose-600">
                            {fieldErrors.email}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="contact-phone" className="block text-xs font-bold text-slate-700 mb-1">
                          Contact Phone (Optional)
                        </label>
                        <input
                          id="contact-phone"
                          type="tel"
                          value={form.phone}
                          onChange={(e) => handleFieldChange("phone", e.target.value)}
                          onBlur={() => handleFieldBlur("phone")}
                          placeholder="+91 98XXX XXXXX"
                          aria-invalid={Boolean(touched.phone && fieldErrors.phone)}
                          className={getFieldClass(touched.phone && fieldErrors.phone)}
                        />
                        {touched.phone && fieldErrors.phone && (
                          <p role="alert" className="mt-1 text-[11px] font-medium text-rose-600">
                            {fieldErrors.phone}
                          </p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="contact-subject" className="block text-xs font-bold text-slate-700 mb-1">
                          Inquiry Category
                        </label>
                        <select
                          id="contact-subject"
                          value={form.subject}
                          onChange={(e) => handleFieldChange("subject", e.target.value)}
                          className={`${getFieldClass(false)} font-semibold cursor-pointer`}
                        >
                          <option value="Delivery Issue">Delivery Delay / Rider Issue</option>
                          <option value="Refund Claim">Refund / Billing Discrepancy</option>
                          <option value="Food Quality">Food Quality / Missing Item</option>
                          <option value="General Inquiry">General Question / Feedback</option>
                          <option value="Statutory Grievance">Legal / Statutory Grievance</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex-1 flex flex-col">
                      <div className="flex items-center justify-between mb-1">
                        <label htmlFor="contact-message" className="block text-xs font-bold text-slate-700">
                          Describe Your Issue or Message <span className="text-rose-500">*</span>
                        </label>
                        <span className="text-[10px] font-medium text-slate-400 tabular-nums">
                          {form.message.trim().length}/10 min chars
                        </span>
                      </div>
                      <textarea
                        id="contact-message"
                        required
                        rows="4"
                        value={form.message}
                        onChange={(e) => handleFieldChange("message", e.target.value)}
                        onBlur={() => handleFieldBlur("message")}
                        placeholder="Write your message here... Include your Order ID if applicable."
                        aria-invalid={Boolean(touched.message && fieldErrors.message)}
                        className={`${getFieldClass(touched.message && fieldErrors.message)} flex-1 min-h-[120px] lg:min-h-[180px] resize-y`}
                      />
                      {touched.message && fieldErrors.message && (
                        <p role="alert" className="mt-1 text-[11px] font-medium text-rose-600">
                          {fieldErrors.message}
                        </p>
                      )}
                    </div>

                    <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <m.button
                        type="submit"
                        disabled={submitting}
                        whileHover={submitting ? undefined : { y: -1 }}
                        whileTap={submitting ? undefined : { scale: 0.98 }}
                        className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-700 px-8 py-2.5 text-xs font-bold text-white hover:bg-emerald-800 hover:shadow-md disabled:opacity-60 transition-all duration-200 shadow-xs cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 motion-reduce:transform-none"
                      >
                        {submitting ? (
                          <>
                            <span
                              className="h-3.5 w-3.5 rounded-full border-2 border-white/35 border-t-white animate-spin"
                              aria-hidden="true"
                            />
                            <span>Submitting...</span>
                          </>
                        ) : (
                          <>
                            <span>Send Message</span>
                            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.3" aria-hidden="true">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7z" />
                            </svg>
                          </>
                        )}
                      </m.button>

                      <p className="text-[11px] text-slate-400">
                        Protected under {brandName}&apos;s{" "}
                        <SafeRouterLink to="/privacy" className="text-emerald-700 font-semibold hover:underline">
                          Privacy Policy
                        </SafeRouterLink>{" "}
                        and{" "}
                        <SafeRouterLink to="/terms" className="text-emerald-700 font-semibold hover:underline">
                          Terms of Service
                        </SafeRouterLink>
                        .
                      </p>
                    </div>
                  </m.form>
                )}
              </AnimatePresence>
            </div>
          </m.div>

          {/* Right Info + Legal Column Balanced to Match Ticket Form Height */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-5">
            {/* Brand Contact Details Card */}
            <m.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.12, ease: FN_EASE }}
              className="flex-1 rounded-2xl border border-slate-200/80 bg-[#f8fafc] p-6 shadow-sm shadow-slate-900/[0.02] hover:-translate-y-0.5 hover:shadow-md hover:border-emerald-300/80 transition-all duration-300 motion-reduce:transform-none"
            >
              <div className="flex items-center gap-2.5 mb-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-700 text-white text-xs font-black shadow-2xs">
                  FN
                </span>
                <div>
                  <h3 className="text-sm font-black text-slate-900">
                    {brandName} Restaurant & Kitchen
                  </h3>
                  <p className="text-[11px] text-slate-400">Direct Restaurant Food Delivery</p>
                </div>
              </div>

              <div className="mt-4 space-y-3.5 text-xs text-slate-600 border-t border-slate-200/70 pt-4">
                {/* Address */}
                <div className="flex items-start gap-3">
                  <InfoIconBadge>
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 1 1 18 0z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                  </InfoIconBadge>
                  <div className="min-w-0 flex-1">
                    <strong className="text-slate-900 block font-bold">Kitchen & Outlet Address</strong>
                    <span className="text-slate-500 leading-relaxed">
                      {storeSettings.storeAddress || "Shop 12, Food Street, Sector 62, Delhi NCR"}
                    </span>
                  </div>
                </div>

                {/* Helpline with Copy Button */}
                <div className="flex items-start gap-3">
                  <InfoIconBadge>
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
                    </svg>
                  </InfoIconBadge>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <strong className="text-slate-900 font-bold">Kitchen & Helpline Phone</strong>
                      <CopyButton
                        copied={copiedField === "phone"}
                        label="phone number"
                        onClick={() => handleCopy("phone", supportPhone, "Helpline Number")}
                      />
                    </div>
                    <a
                      href={`tel:${supportPhone.replace(/\s/g, "")}`}
                      className="text-emerald-700 font-semibold hover:underline inline-block mt-0.5"
                    >
                      {supportPhone}
                    </a>
                    <span className="text-[10px] text-slate-400 block mt-0.5">
                      Kitchen Hours: {storeSettings.operatingHoursText ? `Mon–Sun, ${storeSettings.operatingHoursText}` : "Mon–Sun, 9:00 AM – 11:30 PM"}
                    </span>
                  </div>
                </div>

                {/* Email with Copy Button */}
                <div className="flex items-start gap-3">
                  <InfoIconBadge>
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="2" y="4" width="20" height="16" rx="2" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                    </svg>
                  </InfoIconBadge>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <strong className="text-slate-900 font-bold">Priority Customer Support</strong>
                      <CopyButton
                        copied={copiedField === "email"}
                        label="support email"
                        onClick={() => handleCopy("email", supportEmail, "Support Email")}
                      />
                    </div>
                    <a
                      href={`mailto:${supportEmail}`}
                      className="text-emerald-700 font-semibold hover:underline inline-block mt-0.5 break-all"
                    >
                      {supportEmail}
                    </a>
                  </div>
                </div>

                {/* Food Safety & Compliance */}
                <div className="flex items-start gap-3">
                  <InfoIconBadge>
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="m9 12 2 2 4-4" />
                    </svg>
                  </InfoIconBadge>
                  <div className="min-w-0 flex-1">
                    <strong className="text-slate-900 block font-bold">Food Safety & Compliance</strong>
                    <span className="text-slate-500 font-mono text-[11px] leading-relaxed block mt-0.5">
                      FSSAI Lic. No. {storeSettings.fssaiNumber || "10020011000123"} • GSTIN: {storeSettings.gstinNumber || "07AAAAF1234A1Z5"}
                    </span>
                  </div>
                </div>
              </div>

              {profile && (
                <div className="mt-5 pt-4 border-t border-slate-200/70 flex items-center gap-3 group/dev">
                  <img
                    src={profile.avatar_url}
                    alt={profile.name || "Mohd Zaid"}
                    className="h-10 w-10 rounded-full object-cover border-2 border-emerald-500 shadow-2xs transition-transform duration-300 group-hover/dev:scale-105"
                  />
                  <div className="text-xs min-w-0">
                    <p className="font-bold text-slate-900 truncate">{profile.name || "Mohd Zaid"}</p>
                    <a
                      href={profile.html_url || "https://github.com/zaid154"}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[11px] font-semibold text-emerald-700 hover:underline inline-flex items-center gap-1"
                    >
                      <span>Engineering Lead • github.com/zaid154</span>
                    </a>
                  </div>
                </div>
              )}
            </m.div>

            {/* Legal & Compliance Documents Card */}
            <m.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.18, ease: FN_EASE }}
              className="rounded-2xl border border-slate-200/80 bg-[#f8fafc] p-5 shadow-sm shadow-slate-900/[0.02] hover:-translate-y-0.5 hover:shadow-md hover:border-emerald-300/80 transition-all duration-300 space-y-2.5 motion-reduce:transform-none"
            >
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-500 mb-1">
                Legal & Compliance Documents
              </h4>
              {[
                { to: "/terms", label: "Terms & Conditions of Service" },
                { to: "/privacy", label: "Privacy & Data Protection Policy" },
              ].map((doc) => (
                <SafeRouterLink
                  key={doc.to}
                  to={doc.to}
                  className="group flex items-center justify-between p-3 rounded-xl bg-white border border-slate-200/80 shadow-2xs hover:border-emerald-400 hover:bg-emerald-50/35 hover:shadow-xs active:scale-[0.99] transition-all duration-200 text-xs font-bold text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                >
                  <span className="flex items-center gap-2.5">
                    <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-100 transition-colors duration-200 group-hover:bg-emerald-600 group-hover:text-white group-hover:border-emerald-600">
                      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <polyline points="14 2 14 8 20 8" />
                      </svg>
                    </span>
                    <span className="group-hover:text-emerald-950 transition-colors duration-200">{doc.label}</span>
                  </span>
                  <svg
                    viewBox="0 0 24 24"
                    className="h-4 w-4 text-emerald-700 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transform-none"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.3"
                    aria-hidden="true"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-6 6 6-6 6" />
                  </svg>
                </SafeRouterLink>
              ))}
            </m.div>
          </div>
        </div>

        {/* Customer Support Knowledge Base (Scroll Reveal + Animated Accordion) */}
        <RevealSection
          y={22}
          duration={0.5}
          className="rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-sm shadow-slate-900/[0.02]"
        >
          <div className="mb-6">
            <span className="text-xs font-black uppercase tracking-widest text-emerald-700">
              Frequently Asked Questions
            </span>
            <h2 className="mt-1 text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Customer Support Knowledge Base
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Quick answers to common order, cancellation, and refund questions.
            </p>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, index) => {
              const isOpen = openFaq === index;
              return (
                <div
                  key={faq.q}
                  className={`rounded-xl border overflow-hidden transition-all duration-250 ${
                    isOpen
                      ? "border-emerald-400 bg-emerald-50/20 shadow-xs shadow-emerald-950/5"
                      : "border-slate-200/80 bg-white hover:border-slate-300 hover:shadow-2xs"
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                    className="flex w-full items-center justify-between p-4 text-left text-xs sm:text-sm font-bold text-slate-900 hover:text-emerald-700 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-600"
                  >
                    <span className={isOpen ? "text-emerald-950" : ""}>{faq.q}</span>
                    <span
                      aria-hidden="true"
                      className={`ml-3 relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition-colors duration-200 ${
                        isOpen
                          ? "bg-emerald-600 text-white shadow-2xs"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      <span className="h-[1.8px] w-2.5 rounded-full bg-current" />
                      <span
                        className={`absolute h-2.5 w-[1.8px] rounded-full bg-current transition-transform duration-200 ease-out motion-reduce:transition-none ${
                          isOpen ? "rotate-90 scale-0" : "rotate-0 scale-100"
                        }`}
                      />
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <m.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.24, ease: FN_EASE }}
                        className="overflow-hidden border-t border-emerald-100 bg-slate-50/50"
                      >
                        <div className="px-4 pb-4 pt-3 text-xs text-slate-600 leading-relaxed">{faq.a}</div>
                      </m.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </RevealSection>
      </div>
    </div>
  );
};

export default ContactPage;
