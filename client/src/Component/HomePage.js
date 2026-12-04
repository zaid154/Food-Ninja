import { useState, useEffect, useMemo, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import DishCard from "./DishCard";
import { API_BASE_URL } from "../utils/Constants";
import {
  CAN_USE_IN_VIEW,
  FN_EASE,
  FN_SPRING,
  RevealSection,
  StaggerGrid,
  StaggerItem,
  m,
  useIntroState,
  useMotionValue,
  useSafeReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "./MotionPrimitives";

const HERO_ACCENT_DISHES = [
  {
    label: "Biryani",
    image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=240&auto=format&fit=crop&q=80",
    posClass: "-top-1 right-2 xl:right-4",
    floatClass: "fn-float-gentle",
    delay: 0.45,
  },
  {
    label: "Pizza",
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=240&auto=format&fit=crop&q=80",
    posClass: "bottom-5 -right-2 xl:right-0",
    floatClass: "fn-float-reverse",
    delay: 0.55,
  },
  {
    label: "Burgers",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=240&auto=format&fit=crop&q=80",
    posClass: "bottom-6 -left-3 xl:-left-1",
    floatClass: "fn-float-slow",
    delay: 0.65,
  },
];

const CATEGORY_GLOWS = {
  biryani: "from-amber-200/75 via-emerald-100/60 to-transparent",
  pizza: "from-orange-200/75 via-rose-100/50 to-transparent",
  burgers: "from-amber-200/80 via-yellow-100/60 to-transparent",
  chinese: "from-rose-200/70 via-orange-100/55 to-transparent",
  indian: "from-emerald-200/75 via-amber-100/60 to-transparent",
  rolls: "from-emerald-200/80 via-teal-100/55 to-transparent",
};

const DEFAULT_CATEGORY_GLOW = "from-emerald-200/70 via-teal-100/50 to-transparent";

const enhanceCategoryImage = (url) => {
  if (!url || typeof url !== "string") return "";
  return url.includes("images.unsplash.com") ? url.replace(/([?&])w=\d+/, "$1w=420") : url;
};

const HOME_CACHE_KEY = "foodninja:home:v2";

const readHomeCache = () => {
  try {
    const cached = JSON.parse(localStorage.getItem(HOME_CACHE_KEY) || "null");
    return {
      dishes: Array.isArray(cached?.dishes) ? cached.dishes : [],
      categories: Array.isArray(cached?.categories) ? cached.categories : [],
    };
  } catch {
    return { dishes: [], categories: [] };
  }
};

const HomePage = () => {
  const navigate = useNavigate();
  const { introVisible } = useIntroState();
  const prefersReduced = useSafeReducedMotion();
  const heroReady = !introVisible;

  const [addressQuery, setAddressQuery] = useState("");
  const [initialHomeCache] = useState(readHomeCache);
  const [rawDishes, setRawDishes] = useState(initialHomeCache.dishes);
  const [featuredCategories, setFeaturedCategories] = useState(initialHomeCache.categories);
  const [loading, setLoading] = useState(
    initialHomeCache.dishes.length === 0 && initialHomeCache.categories.length === 0
  );

  // Subtle 3D tilt state for Hero dish showcase
  const rawTiltX = useMotionValue(0);
  const rawTiltY = useMotionValue(0);
  const rotateX = useSpring(rawTiltX, { stiffness: 160, damping: 22 });
  const rotateY = useSpring(rawTiltY, { stiffness: 160, damping: 22 });

  const handleHeroMouseMove = (e) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width - 0.5;
    const relY = (e.clientY - rect.top) / rect.height - 0.5;
    rawTiltY.set(relX * 8);
    rawTiltX.set(-relY * 8);
  };

  const handleHeroMouseLeave = () => {
    rawTiltX.set(0);
    rawTiltY.set(0);
  };

  // Controlled scroll parallax for promotional banner food photo
  const bannerRef = useRef(null);
  const { scrollYProgress: bannerScrollProgress } = useScroll({
    target: bannerRef,
    offset: ["start end", "end start"],
  });
  const bannerImageY = useTransform(bannerScrollProgress, [0, 1], [-12, 12]);

  // Fetch dishes and featured categories from API
  useEffect(() => {
    let isMounted = true;
    const fetchPopular = async () => {
      try {
        const [dishesRes, catRes] = await Promise.all([
          // The homepage only renders four dishes; avoid downloading the whole catalog.
          fetch(`${API_BASE_URL}/recipes?limit=4`).catch(() => null),
          fetch(`${API_BASE_URL}/categories?featured=true`).catch(() => null),
        ]);

        const [dishesJson, catJson] = await Promise.all([
          dishesRes?.ok ? dishesRes.json() : null,
          catRes?.ok ? catRes.json() : null,
        ]);
        const nextDishes = Array.isArray(dishesJson?.recipes) ? dishesJson.recipes.slice(0, 4) : null;
        const nextCategories = Array.isArray(catJson?.categories) ? catJson.categories.slice(0, 6) : null;

        if (isMounted) {
          if (nextDishes) setRawDishes(nextDishes);
          if (nextCategories) setFeaturedCategories(nextCategories);

          if (nextDishes || nextCategories) {
            const current = readHomeCache();
            try {
              localStorage.setItem(HOME_CACHE_KEY, JSON.stringify({
                dishes: nextDishes || current.dishes,
                categories: nextCategories || current.categories,
              }));
            } catch {
              // Storage can be unavailable or full; the page still works without it.
            }
          }
        }
      } catch {
        // Keep the last successful homepage data visible when the API is asleep.
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchPopular();
    return () => {
      isMounted = false;
    };
  }, []);

  const popularDishes = useMemo(() => rawDishes.slice(0, 4), [rawDishes]);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const q = addressQuery.trim();
    if (q) {
      navigate(`/menu?search=${encodeURIComponent(q)}`);
    } else {
      navigate("/menu");
    }
  };

  const handleCategoryClick = (categoryName) => {
    navigate(`/menu?category=${encodeURIComponent(categoryName)}`);
  };

  return (
    <div className="bg-white">
      <section className="relative overflow-hidden bg-white pt-6 pb-12 sm:pt-10 sm:pb-16">
        <div className="mx-auto max-w-7xl px-6 sm:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            
            <div className="lg:col-span-7 space-y-6">
              <h1 className="text-4xl sm:text-5xl lg:text-[58px] font-black text-slate-900 tracking-tight leading-[1.08]">
                <span className="block overflow-hidden">
                  <m.span
                    initial={{ y: "100%", opacity: 0 }}
                    animate={heroReady ? { y: 0, opacity: 1 } : { y: "100%", opacity: 0 }}
                    transition={{ duration: 0.52, delay: 0.04, ease: FN_EASE }}
                    className="block"
                  >
                    Good Food
                  </m.span>
                </span>
                <span className="block overflow-hidden">
                  <m.span
                    initial={{ y: "100%", opacity: 0 }}
                    animate={heroReady ? { y: 0, opacity: 1 } : { y: "100%", opacity: 0 }}
                    transition={{ duration: 0.52, delay: 0.13, ease: FN_EASE }}
                    className="block"
                  >
                    Brings People
                  </m.span>
                </span>
                <span className="block overflow-hidden">
                  <m.span
                    initial={{ y: "100%", opacity: 0 }}
                    animate={heroReady ? { y: 0, opacity: 1 } : { y: "100%", opacity: 0 }}
                    transition={{ duration: 0.54, delay: 0.22, ease: FN_EASE }}
                    className="block text-emerald-600"
                  >
                    Together
                  </m.span>
                </span>
              </h1>

              <m.p
                initial={{ opacity: 0, y: 14 }}
                animate={heroReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
                transition={{ duration: 0.48, delay: 0.28, ease: FN_EASE }}
                className="text-sm sm:text-base text-slate-500 max-w-md leading-relaxed"
              >
                Explore a wide variety of delicious dishes, prepared with fresh ingredients and delivered to your door.
              </m.p>

              <m.form
                onSubmit={handleHeroSearch}
                initial={{ opacity: 0, y: 16, scale: 0.98 }}
                animate={heroReady ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 16, scale: 0.98 }}
                transition={{ duration: 0.48, delay: 0.34, ease: FN_EASE }}
                className="relative flex items-center rounded-full bg-white border border-slate-200 shadow-md p-1.5 max-w-lg focus-within:border-emerald-500 focus-within:ring-4 focus-within:ring-emerald-500/10 focus-within:shadow-lg transition-all duration-300"
              >
                <div className="pl-3.5 text-emerald-600 shrink-0">
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 2a8 8 0 0 0-8 8c0 5.25 8 12 8 12s8-6.75 8-12a8 8 0 0 0-8-8z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                </div>
                <input
                  type="text"
                  placeholder="Enter your delivery address"
                  value={addressQuery}
                  onChange={(e) => setAddressQuery(e.target.value)}
                  className="flex-1 bg-transparent px-3 text-sm text-slate-800 placeholder-slate-400 focus:outline-none"
                />
                <m.button
                  type="submit"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  transition={FN_SPRING}
                  className="rounded-full bg-emerald-700 px-7 py-2.5 text-sm font-bold text-white hover:bg-emerald-800 hover:shadow-md transition-all shadow-xs shrink-0 cursor-pointer"
                >
                  Search
                </m.button>
              </m.form>

              <div className="grid grid-cols-3 gap-2 sm:gap-4 pt-4 max-w-lg text-slate-700">
                {[
                  {
                    title: "Fast Delivery",
                    sub: "Within 30 mins",
                    delay: 0.42,
                    icon: (
                      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="1" y="3" width="15" height="13" />
                        <polygon points="16 8 20 8 23 11 23 16 16 16 8" />
                        <circle cx="5.5" cy="18.5" r="2.5" />
                        <circle cx="18.5" cy="18.5" r="2.5" />
                      </svg>
                    ),
                  },
                  {
                    title: "Fresh Ingredients",
                    sub: "Always",
                    delay: 0.50,
                    icon: (
                      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M12 2a7 7 0 0 1 7 7c0 2.38-1.19 4.47-3 5.74V15a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2v-.26C6.19 13.47 5 11.38 5 9a7 7 0 0 1 7-7z" />
                      </svg>
                    ),
                  },
                  {
                    title: "Secure Payment",
                    sub: "100% Safe",
                    delay: 0.58,
                    icon: (
                      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                      </svg>
                    ),
                  },
                ].map((feature) => (
                  <m.div
                    key={feature.title}
                    initial={{ opacity: 0, y: 14 }}
                    animate={heroReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
                    transition={{ duration: 0.44, delay: feature.delay, ease: FN_EASE }}
                    className="group flex flex-col sm:flex-row items-center sm:items-center text-center sm:text-left gap-1.5 sm:gap-2.5"
                  >
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 shrink-0 group-hover:scale-110 group-hover:-rotate-3 group-hover:bg-emerald-100 transition-all duration-300">
                      {feature.icon}
                    </div>
                    <div className="leading-tight min-w-0">
                      <div className="text-[11px] sm:text-xs font-bold text-slate-900">{feature.title}</div>
                      <div className="text-[10px] sm:text-[11px] text-slate-400">{feature.sub}</div>
                    </div>
                  </m.div>
                ))}
              </div>

            </div>

            <div
              className="lg:col-span-5 relative flex items-center justify-center pt-6 lg:pt-0"
              style={{ perspective: 900 }}
              onMouseMove={handleHeroMouseMove}
              onMouseLeave={handleHeroMouseLeave}
            >
              <m.div
                initial={{ opacity: 0, rotate: -18, y: 8 }}
                animate={heroReady ? { opacity: 1, rotate: -12, y: 0 } : { opacity: 0, rotate: -18, y: 8 }}
                transition={{ duration: 0.55, delay: 0.24, ease: FN_EASE }}
                className="absolute -top-2 left-0 sm:-left-8 z-20 text-emerald-700 font-doodle select-none pointer-events-none"
              >
                <span className="text-3xl sm:text-4xl font-bold leading-none block">
                  Healthy <br />
                  &nbsp;&nbsp;Tasty <br />
                  &nbsp;&nbsp;&nbsp;&nbsp;Fresh
                </span>
                <svg className="w-16 h-8 text-emerald-600 ml-6 mt-1" viewBox="0 0 100 40" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <m.path
                    d="M10 25 Q 50 5 90 20"
                    initial={{ pathLength: 0 }}
                    animate={heroReady ? { pathLength: 1 } : { pathLength: 0 }}
                    transition={{ duration: 0.55, delay: 0.46, ease: FN_EASE }}
                  />
                  <m.path
                    d="M75 12 L 90 20 L 80 32"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={heroReady ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
                    transition={{ duration: 0.35, delay: 0.85, ease: FN_EASE }}
                  />
                </svg>
              </m.div>

              <m.div
                style={prefersReduced ? undefined : { rotateX, rotateY }}
                className="relative flex items-center justify-center"
              >
                {/* Soft radial backdrop halo */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-4 rounded-full bg-emerald-100/45 blur-2xl"
                />

                <m.div
                  initial={{ opacity: 0, scale: 0.86, rotate: -5 }}
                  animate={heroReady ? { opacity: 1, scale: 1, rotate: 0 } : { opacity: 0, scale: 0.86, rotate: -5 }}
                  transition={{ type: "spring", stiffness: 200, damping: 22, delay: 0.14 }}
                  className="fn-float-slow relative h-72 w-72 sm:h-96 sm:w-96 rounded-full overflow-hidden shadow-2xl border-4 border-white"
                >
                  <img
                    src="https://images.unsplash.com/photo-1540420773420-3366772f4999?w=800&auto=format&fit=crop&q=80"
                    alt="Delicious Healthy Bowl"
                    className="h-full w-full object-cover"
                  />
                </m.div>

                {/* Subtle orbiting multi-cuisine dish medallions on desktop */}
                {HERO_ACCENT_DISHES.map((accent) => (
                  <m.div
                    key={accent.label}
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={heroReady ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.6 }}
                    transition={{ type: "spring", stiffness: 280, damping: 20, delay: accent.delay }}
                    className={`hidden lg:block absolute z-20 ${accent.posClass}`}
                  >
                    <Link
                      to={`/menu?category=${encodeURIComponent(accent.label)}`}
                      title={`Explore ${accent.label}`}
                      className={`${accent.floatClass} block h-14 w-14 rounded-full bg-white p-1 shadow-[0_14px_28px_-8px_rgba(15,23,42,0.22)] ring-1 ring-slate-200/70 hover:scale-110 transition-transform duration-300`}
                    >
                      <img
                        src={accent.image}
                        alt={accent.label}
                        className="h-full w-full rounded-full object-cover"
                        loading="lazy"
                      />
                    </Link>
                  </m.div>
                ))}
              </m.div>
            </div>

          </div>
        </div>
      </section>

      <section id="categories" className="py-10 bg-white border-t border-slate-100">
        <div className="mx-auto max-w-7xl px-6 sm:px-10">
          <RevealSection className="flex items-end justify-between mb-8">
            <div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">Browse by Category</h2>
              <p className="text-xs text-slate-400 mt-1">Find your favorite cuisine</p>
            </div>
            <Link
              to="/menu"
              className="group text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 transition"
            >
              <span>View All</span>
              <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
            </Link>
          </RevealSection>

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-5">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div key={idx} className="flex flex-col items-center rounded-2xl border border-gray-100 bg-white px-4 py-5 shadow-2xs">
                  <div className="mb-3.5 h-24 w-24 rounded-full skeleton" />
                  <div className="mb-1.5 h-3.5 w-16 rounded skeleton" />
                  <div className="mb-3 h-2.5 w-12 rounded skeleton" />
                  <div className="h-6 w-20 rounded-full skeleton" />
                </div>
              ))}
            </div>
          ) : featuredCategories.length > 0 ? (
            <StaggerGrid stagger={0.06} className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-5">
              {featuredCategories.slice(0, 6).map((cat) => {
                const catKey = String(cat.name || "").trim().toLowerCase();
                const glowClass = CATEGORY_GLOWS[catKey] || DEFAULT_CATEGORY_GLOW;
                const countText =
                  typeof cat.dishCount === "number"
                    ? `${cat.dishCount} ${cat.dishCount === 1 ? "Dish" : "Dishes"}`
                    : "Explore Menu";

                return (
                  <StaggerItem key={cat._id || cat.name}>
                    <m.button
                      type="button"
                      whileHover={{ y: -6 }}
                      whileTap={{ scale: 0.97 }}
                      transition={FN_SPRING}
                      onClick={() => handleCategoryClick(cat.name)}
                      className="group relative flex w-full h-full flex-col items-center justify-between overflow-hidden rounded-2xl border border-gray-100 bg-white px-4 py-5 text-center shadow-[0_6px_22px_-10px_rgba(15,23,42,0.08)] transition-all duration-300 ease-out hover:border-emerald-500/75 hover:shadow-[0_18px_32px_-12px_rgba(16,185,129,0.22)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 cursor-pointer motion-reduce:transform-none"
                    >
                      {/* Warm/vibrant radial tint framing the dish photo */}
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 h-24 w-24 rounded-full bg-gradient-to-br ${glowClass} blur-lg opacity-75 transition-all duration-300 group-hover:scale-125 group-hover:opacity-100`}
                      />

                      {/* Larger, sharper dish medallion */}
                      <div className="relative z-10 mb-3.5 flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-white p-1.5 shadow-[0_10px_22px_-8px_rgba(15,23,42,0.22)] ring-2 ring-slate-100/90 transition-all duration-300 group-hover:ring-emerald-400/70 group-hover:shadow-[0_14px_26px_-8px_rgba(16,185,129,0.28)]">
                        {cat.img ? (
                          <img
                            src={enhanceCategoryImage(cat.img)}
                            alt={cat.name}
                            className="h-full w-full rounded-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 group-hover:rotate-2 motion-reduce:transform-none"
                            onError={(event) => { event.currentTarget.style.display = "none"; }}
                          />
                        ) : (
                          <span className="flex h-full w-full items-center justify-center rounded-full bg-emerald-50 text-xl font-black text-emerald-700">
                            {cat.name?.charAt(0)}
                          </span>
                        )}
                      </div>

                      {/* Category title & real dish count */}
                      <div className="relative z-10">
                        <span className="block text-sm font-extrabold text-slate-900 tracking-tight group-hover:text-emerald-800 transition-colors">
                          {cat.name}
                        </span>
                        <span className="mt-0.5 block text-[11px] font-medium text-slate-500 tabular-nums group-hover:text-slate-600 transition-colors">
                          {countText}
                        </span>
                      </div>

                      {/* Interactive animated pill arrow */}
                      <span className="relative z-10 mt-3 inline-flex items-center gap-1 rounded-full border border-slate-100 bg-slate-50 px-3 py-1 text-[11px] font-bold text-slate-600 transition-all duration-300 group-hover:border-emerald-200 group-hover:bg-emerald-50 group-hover:text-emerald-700">
                        <span>Explore</span>
                        <span
                          aria-hidden="true"
                          className="inline-block transition-transform duration-300 ease-out group-hover:translate-x-1 motion-reduce:transform-none"
                        >
                          →
                        </span>
                      </span>
                    </m.button>
                  </StaggerItem>
                );
              })}
            </StaggerGrid>
          ) : (
            <p className="py-8 text-center text-xs text-slate-400">No featured categories are available right now.</p>
          )}
        </div>
      </section>

      <section className="py-12 bg-white">
        <div className="mx-auto max-w-7xl px-6 sm:px-10">
          <RevealSection className="flex items-end justify-between mb-8">
            <div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">Popular Dishes</h2>
              <p className="text-xs text-slate-400 mt-1">Our customers' favorites</p>
            </div>
            <Link
              to="/menu"
              className="group text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 transition"
            >
              <span>View All</span>
              <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
            </Link>
          </RevealSection>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="rounded-2xl border border-slate-100 bg-white overflow-hidden shadow-xs">
                  <div className="aspect-[16/10] w-full skeleton" />
                  <div className="p-4 space-y-2.5">
                    <div className="h-4 w-3/4 rounded skeleton" />
                    <div className="h-3 w-5/6 rounded skeleton" />
                    <div className="pt-2.5 flex items-center justify-between border-t border-slate-100/80">
                      <div className="h-5 w-14 rounded skeleton" />
                      <div className="h-8 w-24 rounded-lg skeleton" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : popularDishes.length > 0 ? (
            <StaggerGrid stagger={0.08} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {popularDishes.map((item) => (
                <StaggerItem key={item.id}>
                  <DishCard data={item} />
                </StaggerItem>
              ))}
            </StaggerGrid>
          ) : (
            <p className="py-8 text-center text-xs text-slate-400">No dishes are available right now.</p>
          )}
        </div>
      </section>

      <section className="py-8 pb-16" ref={bannerRef}>
        <div className="mx-auto max-w-7xl px-6 sm:px-10">
          <RevealSection y={26} className="relative overflow-hidden rounded-3xl bg-[#eaf6ee] border border-emerald-100/70 p-8 sm:p-14">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-4">
                <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
                  Better Food <br />
                  Better Mood
                </h3>
                <p className="text-sm text-slate-600">
                  Freshly prepared meals, just for you.
                </p>
                <div className="pt-2">
                  <Link
                    to="/menu"
                    className="group inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 text-xs font-bold text-white shadow-xs hover:bg-emerald-800 hover:shadow-md active:scale-95 transition-all duration-200"
                  >
                    <span>Explore Menu</span>
                    <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5 relative flex items-center justify-end">
                <div className="relative h-44 sm:h-52 w-full max-w-md rounded-2xl overflow-hidden shadow-md">
                  <m.img
                    src="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=1000&auto=format&fit=crop&q=80"
                    alt="Eat Good Feel Good"
                    style={CAN_USE_IN_VIEW && !prefersReduced ? { y: bannerImageY, scale: 1.08 } : undefined}
                    className="h-full w-full object-cover"
                  />
                  <div className="fn-float-gentle absolute top-3 right-3 rounded-xl bg-white/95 backdrop-blur-xs px-3.5 py-1.5 text-center font-doodle rotate-2 shadow-xs">
                    <span className="text-sm font-bold text-emerald-800 block leading-tight">
                      Eat Good <br />
                      Feel Good
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </RevealSection>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
