import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { DEFAULT_STORE_SETTINGS } from "../utils/Constants";
import { FN_EASE, RevealSection, StaggerGrid, StaggerItem, m, useSafeReducedMotion } from "./MotionPrimitives";
import { useStoreSettings } from "./SharedUI";

const GITHUB_CACHE_KEY = "fn_founder_github_profile";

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
    desc: "Vegetables, dairy, and poultry are sourced fresh daily from local suppliers with no added preservatives."
  },
  {
    num: "02",
    title: "Dedicated Kitchen Zones",
    desc: "Separate cutting boards, utensils, and cooking stations for Vegetarian, Non-Vegetarian, and Vegan dishes."
  },
  {
    num: "03",
    title: "Sealed Packaging",
    desc: "Hot meals are packed in food-grade thermal containers with sealed lids to keep food warm in transit."
  },
  {
    num: "04",
    title: "Direct Express Delivery",
    desc: "Orders leave our kitchen directly through our delivery team with a 25–30 minute target window."
  }
];

const AboutPage = () => {
  const [profile, setProfile] = useState(null);
  const [settings] = useStoreSettings({
    restaurantName: DEFAULT_STORE_SETTINGS.restaurantName,
    fssaiNumber: DEFAULT_STORE_SETTINGS.fssaiNumber,
    gstinNumber: DEFAULT_STORE_SETTINGS.gstinNumber,
    storePhone: DEFAULT_STORE_SETTINGS.storePhone,
    storeEmail: DEFAULT_STORE_SETTINGS.storeEmail,
    storeAddress: DEFAULT_STORE_SETTINGS.storeAddress,
    operatingHoursText: DEFAULT_STORE_SETTINGS.operatingHoursText,
  });

  useEffect(() => {
    window.scrollTo(0, 0);
    try {
      const cached = sessionStorage.getItem(GITHUB_CACHE_KEY);
      if (cached) {
        setProfile(JSON.parse(cached));
        return;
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
              {brandName} is our restaurant and cloud kitchen based in {settings.storeAddress ? settings.storeAddress : "Delhi NCR"}. Every order is cooked in-house using fresh daily produce and house spice blends instead of outsourcing to third-party kitchens.
            </p>
            <p className="mt-2.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
              We run separate prep stations for Vegetarian, Non-Vegetarian, and Vegan dishes, cooking meals fresh to order for a 25–30 minute delivery window.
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
                    <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700">Kitchen Setup</span>
                    <h3 className="text-sm font-black text-slate-900">{brandName} Central Kitchen</h3>
                  </div>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">FSSAI Listed</span>
                </div>
                <p className="mt-2 text-xs text-slate-500 leading-relaxed">
                  Dishes are cooked fresh per order in small batches using standard woks, tandoors, and daily-prepped ingredients.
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
            <p className="text-xs text-slate-500 mt-0.5">From daily sourcing to sealed doorstep delivery.</p>
          </RevealSection>

          <StaggerGrid stagger={0.09} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {KITCHEN_STEPS.map((s) => (
              <StaggerItem
                key={s.num}
                className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-700 text-white text-xs font-mono font-bold mb-3">
                  {s.num}
                </span>
                <h3 className="text-sm font-black text-slate-900 mb-1.5">{s.title}</h3>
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
            className="lg:col-span-6 h-full rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-7 shadow-xs"
          >
            <div className="flex items-center gap-2 mb-2">
              <span className="h-2 w-2 rounded-full bg-emerald-600"></span>
              <h3 className="text-base font-black text-slate-900">Food Safety, Hygiene & Statutory Verification</h3>
            </div>
            <p className="text-xs text-slate-500 mb-4">Sample kitchen compliance details stored in store settings.</p>
            <div className="space-y-3 text-xs text-slate-600 border-t border-slate-100 pt-3.5">
              <div>
                <strong className="text-slate-900 block font-bold">FSSAI Registration:</strong>
                <span className="text-slate-500 font-mono">License No. {settings.fssaiNumber || DEFAULT_STORE_SETTINGS.fssaiNumber}</span>
              </div>
              {settings.gstinNumber && (
                <div>
                  <strong className="text-slate-900 block font-bold">GSTIN Registration:</strong>
                  <span className="text-slate-500 font-mono">{settings.gstinNumber}</span>
                </div>
              )}
              <div>
                <strong className="text-slate-900 block font-bold">Registered Office & Kitchen Address:</strong>
                <span className="text-slate-500">{settings.storeAddress || DEFAULT_STORE_SETTINGS.storeAddress}</span>
              </div>
              <div>
                <strong className="text-slate-900 block font-bold">Direct Customer & Order Support:</strong>
                <a
                  href={`mailto:${settings.storeEmail || DEFAULT_STORE_SETTINGS.storeEmail}`}
                  className="text-emerald-700 font-semibold hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                >
                  {settings.storeEmail || DEFAULT_STORE_SETTINGS.storeEmail}
                </a>
                <span className="text-slate-400 block mt-0.5">
                  Helpline: <a href={`tel:${(settings.storePhone || DEFAULT_STORE_SETTINGS.storePhone).replace(/\s/g, "")}`} className="hover:underline text-slate-600 font-semibold rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600">{settings.storePhone || DEFAULT_STORE_SETTINGS.storePhone}</a> ({settings.operatingHoursText ? `Operating Hours: ${settings.operatingHoursText}` : `Operating Hours: ${DEFAULT_STORE_SETTINGS.operatingHoursText}`})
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
