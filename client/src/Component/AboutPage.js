import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { fetchStoreSettings } from "../utils/settingsClient";
import { FN_EASE, RevealSection, StaggerGrid, StaggerItem, m, useSafeReducedMotion } from "./MotionPrimitives";

const METRICS = [
  { val: "120+", label: "Signature Dishes", kind: "count", target: 120, suffix: "+" },
  { val: "100%", label: "Cooked Fresh", kind: "count", target: 100, suffix: "%" },
  { val: "25–30m", label: "Express Delivery", kind: "range", start: 25, end: 30, suffix: "m" },
  { val: "Delhi NCR", label: "Central Kitchen Hub", kind: "text" },
];

/**
 * Animates a metric statistic once when entering the viewport using IntersectionObserver.
 */
const AnimatedStatValue = ({ metric }) => {
  const prefersReduced = useSafeReducedMotion();
  const hasIO = typeof IntersectionObserver !== "undefined";
  const shouldAnimate = !prefersReduced && hasIO && metric.kind !== "text";

  const [display, setDisplay] = useState(() => {
    if (!shouldAnimate) return metric.val;
    if (metric.kind === "range") return `0–0${metric.suffix}`;
    return `0${metric.suffix}`;
  });

  const elRef = useRef(null);
  const hasCompletedRef = useRef(false);

  useEffect(() => {
    if (!shouldAnimate || hasCompletedRef.current) {
      setDisplay(metric.val);
      return undefined;
    }

    const node = elRef.current;
    if (!node) return undefined;

    let cancelled = false;
    let rafId = 0;

    const startAnimation = () => {
      const durationMs = 900;
      const startTime = typeof performance !== "undefined" ? performance.now() : Date.now();

      const step = (now) => {
        if (cancelled) return;
        const current = typeof now === "number" ? now : Date.now();
        const elapsed = Math.max(0, current - startTime);
        const progress = Math.min(1, elapsed / durationMs);
        const eased = 1 - Math.pow(1 - progress, 3);

        if (metric.kind === "count") {
          setDisplay(`${Math.round(metric.target * eased)}${metric.suffix}`);
        } else if (metric.kind === "range") {
          setDisplay(`${Math.round(metric.start * eased)}–${Math.round(metric.end * eased)}${metric.suffix}`);
        }

        if (progress < 1) {
          rafId = window.requestAnimationFrame(step);
        } else {
          hasCompletedRef.current = true;
          setDisplay(metric.val);
        }
      };

      rafId = window.requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          startAnimation();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(node);

    return () => {
      cancelled = true;
      observer.disconnect();
      if (rafId && typeof window.cancelAnimationFrame === "function") {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [metric, shouldAnimate]);

  return (
    <p ref={elRef} className="text-2xl font-black text-emerald-700 tabular-nums">
      {display}
    </p>
  );
};

const KITCHEN_STEPS = [
  {
    num: "01",
    title: "Fresh Farm Sourcing",
    desc: "Vegetables, dairy, and poultry are procured fresh every morning from verified local suppliers. Zero preservatives or artificial coloring."
  },
  {
    num: "02",
    title: "Dedicated Kitchen Zones",
    desc: "100% strictly segregated cutting boards, utensils, and cooking stations for Vegetarian (Green), Non-Vegetarian (Red), and Vegan meals."
  },
  {
    num: "03",
    title: "Tamper-Evident Thermal Seals",
    desc: "Hot dishes are packed in biodegradable, food-grade thermal containers sealed with security labels to guarantee hygiene."
  },
  {
    num: "04",
    title: "Direct Express Delivery",
    desc: "Dispatched directly from our central kitchen via our dedicated delivery fleet within 25–30 minutes flat."
  }
];

const AboutPage = () => {
  const [profile, setProfile] = useState(null);
  const [settings, setSettings] = useState({
    restaurantName: "Food Ninja",
    fssaiNumber: "10020011000123",
    gstinNumber: "07AAAAF1234A1Z5",
    storePhone: "+91 98765 43210",
    storeEmail: "support@foodninja.com",
    storeAddress: "Shop 12, Food Street, Sector 62, Delhi NCR",
    operatingHoursText: "6:00 AM – 8:00 PM",
  });

  useEffect(() => {
    window.scrollTo(0, 0);
    fetch("https://api.github.com/users/zaid154")
      .then((res) => res.json())
      .then((data) => setProfile(data))
      .catch(() => {});

    const loadSettings = (force = false) => {
      fetchStoreSettings({ force }).then((s) => {
        if (s) setSettings((prev) => ({ ...prev, ...s }));
      });
    };
    const handleUpdated = () => loadSettings(true);

    loadSettings(false);
    window.addEventListener("store_settings_updated", handleUpdated);
    return () => {
      window.removeEventListener("store_settings_updated", handleUpdated);
    };
  }, []);

  const brandName = settings.restaurantName || "Food Ninja";

  return (
    <div className="bg-white pt-2 sm:pt-4 text-slate-800">
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        {/* Hero Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-8 sm:mb-10">
          <m.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: FN_EASE }}
            className="lg:col-span-7"
          >
            <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight leading-tight">
              Fresh Restaurant Food. <br />
              <span className="text-emerald-700">Crafted on Order, Delivered Fast.</span>
            </h1>
            <p className="mt-4 text-xs sm:text-sm text-slate-600 leading-relaxed">
              {brandName} is our flagship artisanal restaurant and dedicated cloud kitchen based in {settings.storeAddress ? settings.storeAddress : "Delhi NCR"}. Unlike third-party marketplace aggregators, we don&apos;t outsource your food. Every meal on our menu is prepared in-house by our master chefs using fresh morning produce, cold-pressed oils, and authentic regional spice blends.
            </p>
            <p className="mt-2.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
              We maintain strictly segregated, hygienic preparation zones for Vegetarian, Non-Vegetarian, and Vegan dishes. No frozen pre-cooked gravies — only piping hot food delivered within 25–30 minutes flat.
            </p>

            {/* Quick Metrics Bar */}
            <StaggerGrid immediate stagger={0.07} className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
              {METRICS.map((mItem, idx) => (
                <StaggerItem
                  key={idx}
                  className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5 text-center sm:text-left transition-all duration-300 ease-out hover:-translate-y-1 hover:border-emerald-400/80 hover:bg-white hover:shadow-md hover:shadow-emerald-950/5 motion-reduce:transform-none"
                >
                  <AnimatedStatValue metric={mItem} />
                  <p className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">{mItem.label}</p>
                </StaggerItem>
              ))}
            </StaggerGrid>

            {/* Actions */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                to="/menu"
                className="group inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-6 py-2.5 text-xs font-bold text-white shadow-xs transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-emerald-800 hover:shadow-md active:translate-y-0 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 motion-reduce:transform-none"
              >
                <span>Browse Our Menu</span>
                <span aria-hidden="true" className="inline-block transition-transform duration-300 ease-out group-hover:translate-x-1 motion-reduce:transform-none">→</span>
              </Link>
              <Link
                to="/contact"
                className="group inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-xs font-bold text-slate-700 shadow-2xs transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-emerald-400 hover:bg-emerald-50/40 hover:text-emerald-800 hover:shadow-sm active:translate-y-0 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 motion-reduce:transform-none"
              >
                <span>Contact Kitchen Desk</span>
                <span aria-hidden="true" className="inline-block text-emerald-700 opacity-75 transition-all duration-300 ease-out group-hover:translate-x-1 group-hover:opacity-100 motion-reduce:transform-none">→</span>
              </Link>
            </div>
          </m.div>

          {/* Right Visual Image Card */}
          <m.div
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.48, delay: 0.1, ease: FN_EASE }}
            className="lg:col-span-5"
          >
            <div className="relative rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-white group transition-all duration-300 ease-out hover:-translate-y-1 hover:border-emerald-400/80 hover:shadow-lg hover:shadow-emerald-950/5 motion-reduce:transform-none">
              <div className="relative overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=900&q=80"
                  alt={`${brandName} Master Chefs in Kitchen`}
                  className="h-72 sm:h-80 w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:group-hover:scale-100"
                  loading="lazy"
                />
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-900/20 via-transparent to-transparent opacity-60 transition-opacity duration-300 group-hover:opacity-80" />
              </div>
              <div className="p-5 bg-white border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700">Culinary Standard</span>
                    <h3 className="text-sm font-black text-slate-900 transition-colors duration-200 group-hover:text-emerald-900">{brandName} Central Kitchen</h3>
                  </div>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800 transition-colors duration-300 group-hover:bg-emerald-600 group-hover:text-white">FSSAI Verified</span>
                </div>
                <p className="mt-2 text-xs text-slate-500 leading-relaxed">
                  Every dish is cooked in small artisanal batches using authentic cast-iron woks, clay tandoors, and stone-ground spices.
                </p>
              </div>
            </div>
          </m.div>
        </div>

        {/* 4-Step Kitchen Process */}
        <div className="mb-10">
          <RevealSection className="mb-4">
            <span className="text-xs font-black uppercase tracking-widest text-emerald-700">Kitchen Philosophy</span>
            <h2 className="mt-1 text-xl sm:text-2xl font-black text-slate-900 tracking-tight">How {brandName} Prepares Your Meal</h2>
            <p className="text-xs text-slate-500 mt-0.5">From morning farm sourcing to hot, tamper-evident doorstep dispatch.</p>
          </RevealSection>

          <StaggerGrid stagger={0.09} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {KITCHEN_STEPS.map((s) => (
              <StaggerItem
                key={s.num}
                className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-emerald-400/80 hover:shadow-lg hover:shadow-emerald-950/5 motion-reduce:transform-none"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-700 text-white text-xs font-mono font-bold mb-3 transition-all duration-300 ease-out group-hover:scale-110 group-hover:bg-emerald-600 group-hover:-rotate-3 group-hover:shadow-sm group-hover:shadow-emerald-600/25 motion-reduce:transform-none">
                  {s.num}
                </span>
                <h3 className="text-sm font-black text-slate-900 mb-1.5 transition-colors duration-200 group-hover:text-emerald-900">{s.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">{s.desc}</p>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>

        {/* 2-Column Section: Food Safety + Founder Story */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <RevealSection
            y={22}
            duration={0.5}
            className="group/safety lg:col-span-6 h-full rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-7 shadow-xs transition-all duration-300 ease-out hover:-translate-y-1 hover:border-emerald-400/80 hover:shadow-lg hover:shadow-emerald-950/5 motion-reduce:transform-none"
          >
            <div className="flex items-center gap-2 mb-2">
              <span className="h-2 w-2 rounded-full bg-emerald-600 transition-transform duration-300 group-hover/safety:scale-125 motion-reduce:transform-none"></span>
              <h3 className="text-base font-black text-slate-900">Food Safety, Hygiene & Statutory Verification</h3>
            </div>
            <p className="text-xs text-slate-500 mb-4">We operate under strict compliance with the Food Safety and Standards Act of India (FSSAI).</p>
            <div className="space-y-3 text-xs text-slate-600 border-t border-slate-100 pt-3.5">
              <div>
                <strong className="text-slate-900 block font-bold">FSSAI Central Kitchen Registration:</strong>
                <span className="text-slate-500 font-mono">License No. {settings.fssaiNumber || "10020011000123"} (Single Commercial Restaurant & Cloud Kitchen)</span>
              </div>
              {settings.gstinNumber && (
                <div>
                  <strong className="text-slate-900 block font-bold">GSTIN Registration:</strong>
                  <span className="text-slate-500 font-mono">{settings.gstinNumber}</span>
                </div>
              )}
              <div>
                <strong className="text-slate-900 block font-bold">Registered Office & Kitchen Address:</strong>
                <span className="text-slate-500">{settings.storeAddress || "Shop 12, Food Street, Sector 62, Delhi NCR"}</span>
              </div>
              <div>
                <strong className="text-slate-900 block font-bold">Direct Customer & Order Support:</strong>
                <a
                  href={`mailto:${settings.storeEmail || "support@foodninja.com"}`}
                  className="text-emerald-700 font-semibold hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                >
                  {settings.storeEmail || "support@foodninja.com"}
                </a>
                <span className="text-slate-400 block mt-0.5">
                  Helpline: <a href={`tel:${(settings.storePhone || "+919876543210").replace(/\s/g, "")}`} className="hover:underline text-slate-600 font-semibold rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600">{settings.storePhone || "+91 98765 43210"}</a> ({settings.operatingHoursText ? `Operating Hours: ${settings.operatingHoursText}` : "Mon–Sun, 9:00 AM – 11:30 PM"})
                </span>
              </div>
            </div>
          </RevealSection>

          <RevealSection
            y={22}
            duration={0.5}
            delay={0.1}
            className="group/founder lg:col-span-6 h-full rounded-2xl border border-slate-200/80 bg-[#f8fafc] p-6 sm:p-7 shadow-xs transition-all duration-300 ease-out hover:-translate-y-1 hover:border-emerald-400/80 hover:bg-white hover:shadow-lg hover:shadow-emerald-950/5 motion-reduce:transform-none"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="relative shrink-0 rounded-full p-0.5 ring-2 ring-transparent transition-all duration-300 group-hover/founder:ring-emerald-500/30">
                {profile ? (
                  <img
                    src={profile.avatar_url}
                    alt={profile.name || "Mohd Zaid"}
                    className="h-12 w-12 rounded-full object-cover border-2 border-emerald-600 shadow-xs transition-transform duration-300 ease-out group-hover/founder:scale-105 group-hover/founder:shadow-md motion-reduce:transform-none"
                  />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-700 text-white font-black text-lg transition-transform duration-300 ease-out group-hover/founder:scale-105 group-hover/founder:shadow-md motion-reduce:transform-none">
                    MZ
                  </div>
                )}
              </div>
              <div>
                <h3 className="text-sm font-black text-slate-900">{profile?.name || "Mohd Zaid"}</h3>
                <p className="text-[11px] font-semibold text-emerald-700">Founder & Engineering Lead • github.com/zaid154</p>
              </div>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed italic border-t border-slate-200/60 pt-3.5">
              &quot;We founded {brandName} with a simple commitment: exceptional, chef-crafted meals without compromising on kitchen hygiene, authentic ingredients, or speed. Every line of code on this web platform and every recipe cooked in our kitchen is crafted with genuine passion.&quot;
            </p>
            <div className="mt-4 flex items-center justify-between text-[11px] text-slate-400">
              <span>Full-Stack Architecture (MERN)</span>
              <a
                href={profile?.html_url || "https://github.com/zaid154"}
                target="_blank"
                rel="noreferrer"
                className="group/link inline-flex items-center gap-1 rounded-full px-2.5 py-1 -mr-2.5 text-emerald-700 font-bold transition-all duration-200 hover:bg-emerald-50 hover:text-emerald-800 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-1 motion-reduce:transform-none"
              >
                <span>View GitHub Profile</span>
                <span aria-hidden="true" className="inline-block transition-transform duration-200 group-hover/link:translate-x-1 motion-reduce:transform-none">→</span>
              </a>
            </div>
          </RevealSection>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;
