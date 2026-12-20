import { useState, useEffect, useRef } from "react";
import { API_BASE_URL, DEFAULT_STORE_SETTINGS } from "../utils/Constants";
import { normalizeBrandName } from "../utils/brand";
import { AnimatePresence, FN_EASE, FN_SPRING_BOUNCY, m } from "./MotionPrimitives";
import { InlineSpinner, SafeLink, useStoreSettings } from "./SharedUI";
import { useToast } from "./ToastContext";
import ContactInfoCards from "./contact/ContactInfoCards";
import ContactFaqSection from "./contact/ContactFaqSection";

const GITHUB_CACHE_KEY = "fn_founder_github_profile";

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

const baseInputClass =
  "w-full rounded-xl border bg-white px-3.5 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none transition-all duration-200";

const getFieldClass = (hasError) =>
  `${baseInputClass} ${
    hasError
      ? "border-rose-400 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
      : "border-slate-200 hover:border-slate-300 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20"
  }`;

const ContactInputField = ({ id, label, required, type = "text", value, onChange, onBlur, placeholder, error }) => (
  <div>
    <label htmlFor={id} className="block text-xs font-bold text-slate-700 mb-1">
      {label} {required && <span className="text-rose-500">*</span>}
    </label>
    <input
      id={id}
      type={type}
      required={required}
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      placeholder={placeholder}
      aria-invalid={Boolean(error)}
      className={getFieldClass(error)}
    />
    {error && (
      <p role="alert" className="mt-1 text-[11px] font-medium text-rose-600">
        {error}
      </p>
    )}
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

  const [storeSettings] = useStoreSettings({
    restaurantName: "FoodNinja",
    fssaiNumber: DEFAULT_STORE_SETTINGS.fssaiNumber,
    gstinNumber: DEFAULT_STORE_SETTINGS.gstinNumber,
    storeAddress: DEFAULT_STORE_SETTINGS.storeAddress,
    storePhone: DEFAULT_STORE_SETTINGS.storePhone,
    storeEmail: DEFAULT_STORE_SETTINGS.storeEmail,
    operatingHoursText: DEFAULT_STORE_SETTINGS.operatingHoursText,
  });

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
    let cachedProfile = null;
    try {
      const raw = sessionStorage.getItem(GITHUB_CACHE_KEY);
      if (raw) cachedProfile = JSON.parse(raw);
    } catch {}

    if (cachedProfile) {
      setProfile(cachedProfile);
    } else {
      fetch("https://api.github.com/users/zaid154")
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (!data) return;
          setProfile(data);
          try {
            sessionStorage.setItem(GITHUB_CACHE_KEY, JSON.stringify(data));
          } catch {}
        })
        .catch(() => {});
    }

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
      setErrorMsg("Unable to reach the server right now. Please check your connection and try again.");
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
              {brandName} Customer Care • Mon–Sun, {storeSettings.operatingHoursText || DEFAULT_STORE_SETTINGS.operatingHoursText}
            </p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full bg-[#f4faee] border border-emerald-200/90 px-3.5 py-1.5 text-xs font-bold text-emerald-800 self-start sm:self-auto shadow-2xs">
            <span>Avg Response &lt; 2 hrs</span>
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
                      <ContactInputField
                        id="contact-name"
                        label="Full Name"
                        required
                        value={form.name}
                        onChange={(e) => handleFieldChange("name", e.target.value)}
                        onBlur={() => handleFieldBlur("name")}
                        placeholder="Enter your full name"
                        error={touched.name ? fieldErrors.name : ""}
                      />
                      <ContactInputField
                        id="contact-email"
                        label="Email Address"
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) => handleFieldChange("email", e.target.value)}
                        onBlur={() => handleFieldBlur("email")}
                        placeholder="you@example.com"
                        error={touched.email ? fieldErrors.email : ""}
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <ContactInputField
                        id="contact-phone"
                        label="Contact Phone (Optional)"
                        type="tel"
                        value={form.phone}
                        onChange={(e) => handleFieldChange("phone", e.target.value)}
                        onBlur={() => handleFieldBlur("phone")}
                        placeholder="+91 98XXX XXXXX"
                        error={touched.phone ? fieldErrors.phone : ""}
                      />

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
                            <InlineSpinner className="h-3.5 w-3.5 border-white/35 border-t-white" />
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
                        <SafeLink to="/privacy" className="text-emerald-700 font-semibold hover:underline">
                          Privacy Policy
                        </SafeLink>{" "}
                        and{" "}
                        <SafeLink to="/terms" className="text-emerald-700 font-semibold hover:underline">
                          Terms of Service
                        </SafeLink>
                        .
                      </p>
                    </div>
                  </m.form>
                )}
              </AnimatePresence>
            </div>
          </m.div>

          <ContactInfoCards
            brandName={brandName}
            storeSettings={storeSettings}
            supportPhone={supportPhone}
            supportEmail={supportEmail}
            copiedField={copiedField}
            onCopy={handleCopy}
            profile={profile}
          />
        </div>

        <ContactFaqSection
          faqs={faqs}
          openFaq={openFaq}
          onToggleFaq={(next) => setOpenFaq(next)}
        />
      </div>
    </div>
  );
};

export default ContactPage;
