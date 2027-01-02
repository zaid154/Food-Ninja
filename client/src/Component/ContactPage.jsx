import { useState, useEffect, useRef } from "react";
import { API_BASE_URL, DEFAULT_STORE_SETTINGS } from "../utils/Constants";
import { normalizeBrandName } from "../utils/brand";
import { AnimatePresence, FN_EASE, FN_SPRING_BOUNCY, m } from "./MotionPrimitives";
import { InlineSpinner, SafeLink, useStoreSettings } from "./SharedUI";
import { useToast } from "./ToastContext";
import ContactInfoCards from "./contact/InfoCards";
import ContactFaqSection from "./contact/FaqSection";

const GITHUB_CACHE_KEY = "fn_founder_github_profile";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const INITIAL_FORM = {
  name: "",
  email: "",
  phone: "",
  subject: "General Inquiry",
  message: "",
};

const VALIDATORS = {
  name: (v) =>
    !v ? "Please enter your full name." : v.length < 2 ? "Full name must be at least 2 characters." : "",
  email: (v) =>
    !v ? "Email address is required." : !EMAIL_PATTERN.test(v) ? "Please enter a valid email address." : "",
  phone: (v) => {
    if (!v) return "";
    const digits = v.replace(/\D/g, "");
    return digits.length < 7 || digits.length > 15 ? "Enter a valid phone number (7–15 digits)." : "";
  },
  message: (v) =>
    !v
      ? "Please describe your issue or question."
      : v.length < 10
        ? "Please write at least 10 characters so we can assist you."
        : "",
};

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

const validateField = (field, values) =>
  VALIDATORS[field]?.(String(values[field] || "").trim()) || "";

const getFieldClass = (hasError) =>
  `input transition-colors ${
    hasError
      ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20"
      : "hover:border-slate-300"
  }`;

const copyToClipboard = async (value) => {
  if (navigator?.clipboard?.writeText) {
    await navigator.clipboard.writeText(value);
    return;
  }
  const textarea = document.createElement("textarea");
  textarea.value = value;
  textarea.setAttribute("readonly", "");
  textarea.style.cssText = "position:absolute;left:-9999px";
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand("copy");
  document.body.removeChild(textarea);
};

const readInitialOrderId = () => {
  try {
    return new URLSearchParams(window.location.search).get("orderId") || "";
  } catch {
    return "";
  }
};

const ContactInputField = ({
  id,
  label,
  required,
  type = "text",
  value,
  onChange,
  onBlur,
  placeholder,
  error,
}) => (
  <div>
    <label htmlFor={id} className="mb-1 block text-xs font-bold text-slate-700">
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
  const [orderId, setOrderId] = useState(readInitialOrderId);
  const [form, setForm] = useState(INITIAL_FORM);
  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});
  const [openFaq, setOpenFaq] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const [copiedField, setCopiedField] = useState(null);
  const copyTimer = useRef(null);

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
    window.scrollTo?.(0, 0);
    if (orderId) {
      setForm((prev) => ({
        ...prev,
        subject: "Delivery Issue",
        message: prev.message || `Assistance requested for Order #${orderId}: `,
      }));
    }

    try {
      const cached = sessionStorage.getItem(GITHUB_CACHE_KEY);
      if (cached) {
        setProfile(JSON.parse(cached));
        return () => clearTimeout(copyTimer.current);
      }
    } catch {}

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

    return () => clearTimeout(copyTimer.current);
  }, [orderId]);

  const brandName = normalizeBrandName(storeSettings.restaurantName);
  const supportPhone = storeSettings.storePhone || "+91 98765 43210";
  const supportEmail = storeSettings.storeEmail || "support@foodninja.com";
  const faqs = buildFaqs(brandName, supportEmail);

  const setField = (field, value) => {
    const next = { ...form, [field]: value };
    setForm(next);
    if (touched[field]) {
      setErrors((prev) => ({ ...prev, [field]: validateField(field, next) }));
    }
  };

  const blurField = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors((prev) => ({ ...prev, [field]: validateField(field, form) }));
  };

  const handleCopy = async (fieldKey, value, label) => {
    try {
      await copyToClipboard(value);
    } catch {}

    clearTimeout(copyTimer.current);
    setCopiedField(fieldKey);
    copyTimer.current = setTimeout(() => setCopiedField(null), 2000);
    showToast({
      title: `${label} Copied`,
      message: value,
      variant: "cart",
      duration: 2200,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = Object.fromEntries(
      Object.keys(VALIDATORS).map((field) => [field, validateField(field, form)])
    );
    if (Object.values(nextErrors).some(Boolean)) {
      setTouched({ name: true, email: true, phone: true, message: true });
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    setServerError("");

    try {
      const res = await fetch(`${API_BASE_URL}/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          orderId,
          type: orderId ? "order_issue" : "general",
          priority: orderId ? "urgent" : "normal",
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSubmitted(true);
        setForm(INITIAL_FORM);
        setTouched({});
        setErrors({});
        showToast({
          title: "Ticket Submitted",
          message: `${brandName} Support has logged your inquiry.`,
          variant: "cart",
        });
      } else {
        setServerError(data.message || "Failed to submit. Please try again.");
      }
    } catch {
      setServerError("Unable to reach the server right now. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white pb-2 pt-4 text-slate-800 sm:pb-4 sm:pt-6">
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <m.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, ease: FN_EASE }}
          className="mb-6 flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center"
        >
          <div>
            <h1 className="text-xl font-black text-slate-900 sm:text-3xl">
              Help Center &amp; Customer Support
            </h1>
            <p className="mt-1 flex flex-wrap items-center gap-x-1.5 text-xs text-slate-500 sm:text-sm">
              <span>{brandName} Customer Care</span>
              <span className="hidden sm:inline" aria-hidden="true">•</span>
              <span className="whitespace-nowrap">Mon–Sun, {storeSettings.operatingHoursText || DEFAULT_STORE_SETTINGS.operatingHoursText}</span>
            </p>
          </div>
          <div className="inline-flex shrink-0 whitespace-nowrap items-center gap-2 self-start rounded-full border border-red-200 bg-[#fff5f6] px-3 py-1 text-[11px] font-bold text-red-800 sm:self-auto sm:px-3.5 sm:py-1.5 sm:text-xs">
            <span>Avg Response &lt; 2 hrs</span>
          </div>
        </m.div>

        <div className="mb-8 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12 lg:gap-7">
          <m.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.06, ease: FN_EASE }}
            className="card flex flex-col p-4 sm:p-7 transition-colors hover:border-red-300 lg:col-span-7"
          >
            <div className="mb-1 flex items-center gap-2">
              <span className="h-2 w-2 shrink-0 rounded-full bg-red-600" />
              <h2 className="text-lg font-black text-slate-900 sm:text-xl">Submit a Support Ticket</h2>
            </div>
            <p className="mb-5 text-xs text-slate-500">
              Our support team reviews customer tickets around the clock. Typical response turnaround is under 2 hours.
            </p>

            {orderId && !submitted && (
              <div className="mb-5 flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-red-700 font-mono text-[10px] font-bold text-white">
                    #{orderId}
                  </span>
                  <div>
                    <p className="font-bold text-slate-900">Assisting with Order #{orderId}</p>
                    <p className="text-[11px] text-slate-500">
                      Ticket will be flagged as High Priority for the kitchen supervisor
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setOrderId("")}
                  className="cursor-pointer text-[11px] font-semibold text-slate-400 underline hover:text-slate-700"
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
                  className="my-auto rounded-2xl border border-red-200 bg-[#fff5f6] p-7 text-center"
                >
                  <m.div
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={FN_SPRING_BOUNCY}
                    className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-red-700 text-xl font-bold text-white shadow-sm"
                  >
                    ✓
                  </m.div>
                  <h3 className="text-base font-black text-red-950">Support Ticket Logged!</h3>
                  <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-red-800">
                    Thank you for contacting {brandName} Support. Your ticket has been registered in our database, and a support specialist will follow up via email shortly.
                  </p>
                  <m.button
                    type="button"
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setSubmitted(false)}
                    className="mt-5 cursor-pointer rounded-full bg-red-700 px-6 py-2.5 text-xs font-bold text-white transition hover:bg-red-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2"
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
                  className="flex flex-1 flex-col gap-4"
                >
                  {serverError && (
                    <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700">
                      {serverError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <ContactInputField
                      id="contact-name"
                      label="Full Name"
                      required
                      value={form.name}
                      onChange={(e) => setField("name", e.target.value)}
                      onBlur={() => blurField("name")}
                      placeholder="Enter your full name"
                      error={touched.name ? errors.name : ""}
                    />
                    <ContactInputField
                      id="contact-email"
                      label="Email Address"
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setField("email", e.target.value)}
                      onBlur={() => blurField("email")}
                      placeholder="you@example.com"
                      error={touched.email ? errors.email : ""}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <ContactInputField
                      id="contact-phone"
                      label="Contact Phone (Optional)"
                      type="tel"
                      value={form.phone}
                      onChange={(e) => setField("phone", e.target.value)}
                      onBlur={() => blurField("phone")}
                      placeholder="+91 98XXX XXXXX"
                      error={touched.phone ? errors.phone : ""}
                    />

                    <div>
                      <label htmlFor="contact-subject" className="mb-1 block text-xs font-bold text-slate-700">
                        Inquiry Category
                      </label>
                      <select
                        id="contact-subject"
                        value={form.subject}
                        onChange={(e) => setField("subject", e.target.value)}
                        className={`${getFieldClass(false)} cursor-pointer font-semibold`}
                      >
                        <option value="Delivery Issue">Delivery Delay / Rider Issue</option>
                        <option value="Refund Claim">Refund / Billing Discrepancy</option>
                        <option value="Food Quality">Food Quality / Missing Item</option>
                        <option value="General Inquiry">General Question / Feedback</option>
                        <option value="Statutory Grievance">Legal / Statutory Grievance</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col">
                    <div className="mb-1 flex items-center justify-between gap-2">
                      <label htmlFor="contact-message" className="block text-xs font-bold text-slate-700">
                        Describe Your Issue <span className="text-rose-500">*</span>
                      </label>
                      <span className="shrink-0 whitespace-nowrap text-[10px] font-medium tabular-nums text-slate-400">
                        {form.message.trim().length}/10 min
                      </span>
                    </div>
                    <textarea
                      id="contact-message"
                      required
                      rows="4"
                      value={form.message}
                      onChange={(e) => setField("message", e.target.value)}
                      onBlur={() => blurField("message")}
                      placeholder="Write your message here... Include your Order ID if applicable."
                      aria-invalid={Boolean(touched.message && errors.message)}
                      className={`${getFieldClass(touched.message && errors.message)} min-h-[120px] flex-1 resize-y lg:min-h-[180px]`}
                    />
                    {touched.message && errors.message && (
                      <p role="alert" className="mt-1 text-[11px] font-medium text-rose-600">
                        {errors.message}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col justify-between gap-3 pt-1 sm:flex-row sm:items-center">
                    <m.button
                      type="submit"
                      disabled={submitting}
                      whileHover={submitting ? undefined : { y: -1 }}
                      whileTap={submitting ? undefined : { scale: 0.98 }}
                      className="btn-primary px-8"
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
                      <SafeLink to="/privacy" className="font-semibold text-red-700 hover:underline">
                        Privacy Policy
                      </SafeLink>{" "}
                      and{" "}
                      <SafeLink to="/terms" className="font-semibold text-red-700 hover:underline">
                        Terms of Service
                      </SafeLink>
                      .
                    </p>
                  </div>
                </m.form>
              )}
            </AnimatePresence>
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

        <ContactFaqSection faqs={faqs} openFaq={openFaq} onToggleFaq={setOpenFaq} />
      </div>
    </div>
  );
};

export default ContactPage;
