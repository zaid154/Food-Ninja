import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import DishCard from "./DishCard";
import { API_BASE_URL, getDishFallbackImage } from "../utils/Constants";
import { DishCardSkeletonGrid } from "./SharedUI";
import {
  AnimatePresence,
  CAN_USE_IN_VIEW,
  FN_EASE,
  FN_SPRING,
  RevealSection,
  StaggerGrid,
  StaggerItem,
  m,
  useIntroState,
  useSafeReducedMotion,
  useScroll,
  useTransform,
} from "./MotionPrimitives";

const HERO_SLIDES = [
  { src: "/hero/slide-01.webp", alt: "FoodNinja Gourmet Spread" },
  { src: "/hero/slide-02.webp", alt: "Hyderabadi Chicken Dum Biryani" },
  { src: "/hero/slide-03.webp", alt: "Stone-Baked Artisanal Pizza" },
  { src: "/hero/slide-04.webp", alt: "Charcoal Tandoori Platters" },
  { src: "/hero/slide-05.webp", alt: "Old Delhi Butter Chicken" },
  { src: "/hero/slide-06.webp", alt: "Gourmet Smash Burger" },
  { src: "/hero/slide-07.webp", alt: "Crispy Ghee Masala Dosa" },
  { src: "/hero/slide-08.webp", alt: "Himalayan Steamed Momos" },
  { src: "/hero/slide-09.webp", alt: "Wok-Tossed Hakka Noodles" },
  { src: "/hero/slide-10.webp", alt: "Maharaja Royal Veg Thali" },
  { src: "/hero/slide-11.webp", alt: "Artisanal Italian Pasta" },
  { src: "/hero/slide-12.webp", alt: "Signature Desserts & Mithai" },
];

const CITIES = [
  { name: "Delhi NCR", area: "All Delhi, Gurgaon & Noida" },
  { name: "Connaught Place, New Delhi", area: "Central Delhi" },
  { name: "South Delhi", area: "Hauz Khas, Saket & GK" },
  { name: "Old Delhi (Chandni Chowk)", area: "Jama Masjid & Chawri Bazar" },
  { name: "Gurgaon (Cyber Hub)", area: "DLF Phase 1–5 & Golf Course Rd" },
  { name: "Noida (Sector 18)", area: "Sector 18, 62 & Expressway" },
  { name: "Dwarka, New Delhi", area: "West & South West Delhi" },
  { name: "Rohini, Delhi", area: "North West Delhi" },
];

const TRENDING_SEARCHES = ["Biryani", "Pizza", "Momos", "Tandoori", "Pav Bhaji"];

const QUICK_EXPERIENCES = [
  {
    title: "Order Online",
    subtitle: "Freshly cooked dishes delivered hot in 30 mins",
    image: "/home/exp-order.webp",
    to: "/menu",
  },
  {
    title: "Pure Veg Kitchen",
    subtitle: "100% vegetarian & vegan curated comfort classics",
    image: "/home/exp-veg.webp",
    to: "/menu?diet=veg",
  },
  {
    title: "Tandoor & Kebabs",
    subtitle: "Charcoal-grilled smoky tikkas and clay-oven platters",
    image: "/home/exp-tandoor.webp",
    to: "/menu?category=Tandoor%20%26%20Kebabs",
  },
];

const CURATED_COLLECTIONS = [
  {
    title: "Royal Dum Biryanis",
    places: "Hyderabadi, Awadhi & Kolkata",
    image: "/home/col-biryani.webp",
    to: "/menu?category=Biryani",
  },
  {
    title: "Stone-Baked Pizzas",
    places: "24-hr Sourdough & Real Mozzarella",
    image: "/home/col-pizza.webp",
    to: "/menu?category=Pizza",
  },
  {
    title: "Himalayan Momos",
    places: "Steamed, Tandoori & Jhol Bowls",
    image: "/home/col-momos.webp",
    to: "/menu?category=Momos%20%26%20Dim%20Sum",
  },
  {
    title: "Street Food & Chaat",
    places: "Pav Bhaji, Golgappe & Chole Bhature",
    image: "/home/col-chaat.webp",
    to: "/menu?category=Street%20Food%20%26%20Chaat",
  },
];

const CATEGORY_GLOWS = {
  biryani: "from-amber-200/75 via-red-100/60 to-transparent",
  pizza: "from-red-200/75 via-rose-100/50 to-transparent",
  burgers: "from-amber-200/80 via-yellow-100/60 to-transparent",
  chinese: "from-rose-200/70 via-red-100/55 to-transparent",
  "north indian": "from-red-200/75 via-amber-100/60 to-transparent",
  "south indian": "from-red-200/80 via-teal-100/55 to-transparent",
};

const DEFAULT_GLOW = "from-red-200/70 via-teal-100/50 to-transparent";

const hiResImg = (url) =>
  typeof url === "string" && url.includes("images.unsplash.com")
    ? url.replace(/([?&])w=\d+/, "$1w=420")
    : url || "";

const HomePage = () => {
  const navigate = useNavigate();
  const { introVisible } = useIntroState();
  const prefersReduced = useSafeReducedMotion();
  const heroReady = !introVisible;

  const [city, setCity] = useState(CITIES[0].name);
  const [cityMenuOpen, setCityMenuOpen] = useState(false);
  const [heroSlideIdx, setHeroSlideIdx] = useState(0);
  const [query, setQuery] = useState("");
  const cityDropdownRef = useRef(null);

  useEffect(() => {
    if (prefersReduced) return undefined;
    const timer = setInterval(() => {
      setHeroSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [prefersReduced]);

  useEffect(() => {
    const nextSlide = HERO_SLIDES[(heroSlideIdx + 1) % HERO_SLIDES.length];
    if (nextSlide?.src && typeof Image !== "undefined") {
      const preload = new Image();
      preload.src = nextSlide.src;
    }
  }, [heroSlideIdx]);

  useEffect(() => {
    const onOutsideClick = (e) => {
      if (cityDropdownRef.current && !cityDropdownRef.current.contains(e.target)) {
        setCityMenuOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") setCityMenuOpen(false);
    };
    document.addEventListener("mousedown", onOutsideClick);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onOutsideClick);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);
  const [dishes, setDishes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const bannerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: bannerRef,
    offset: ["start end", "end start"],
  });
  const bannerY = useTransform(scrollYProgress, [0, 1], [-12, 12]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const [dishRes, catRes] = await Promise.all([
          fetch(`${API_BASE_URL}/recipes?limit=4`).catch(() => null),
          fetch(`${API_BASE_URL}/categories?featured=true`).catch(() => null),
        ]);
        const [dishData, catData] = await Promise.all([
          dishRes?.ok ? dishRes.json() : null,
          catRes?.ok ? catRes.json() : null,
        ]);

        if (!active) return;
        if (Array.isArray(dishData?.recipes)) setDishes(dishData.recipes.slice(0, 4));
        if (Array.isArray(catData?.categories)) setCategories(catData.categories.slice(0, 6));
      } catch {
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, []);

  const submitSearch = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    navigate(trimmed ? `/menu?search=${encodeURIComponent(trimmed)}` : "/menu");
  };

  return (
    <div className="bg-white">
      {/* Full-Bleed Dynamic Viewport Hero (fluid across 320px–430px+ mobile, tablet & desktop) */}
      <section className="relative flex min-h-[100svh] sm:min-h-[100dvh] items-center justify-center overflow-x-clip bg-slate-950 pt-24 pb-10 sm:pt-28 sm:pb-16">
        <AnimatePresence mode="sync" initial={false}>
          <m.img
            key={HERO_SLIDES[heroSlideIdx].src}
            src={HERO_SLIDES[heroSlideIdx].src}
            alt={HERO_SLIDES[heroSlideIdx].alt}
            initial={{ opacity: 0, scale: prefersReduced ? 1 : 1.02 }}
            animate={{ opacity: 0.88, scale: prefersReduced ? 1 : 1.08 }}
            exit={{ opacity: 0 }}
            transition={{
              opacity: { duration: 1.15, ease: FN_EASE },
              scale: { duration: 5.5, ease: "linear" },
            }}
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
        </AnimatePresence>
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-slate-950/50 via-slate-950/25 to-slate-950/60"
        />

        <div className="relative z-10 mx-auto w-full max-w-4xl px-4 text-center sm:px-8">
          <m.h1
            initial={{ opacity: 0, y: 16 }}
            animate={heroReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
            transition={{ duration: 0.5, delay: 0.05, ease: FN_EASE }}
            className="text-[clamp(1.75rem,7.5vw,2.5rem)] font-black leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-6xl"
          >
            Good Food Brings People <span className="text-red-400">Together</span>
          </m.h1>

          <m.p
            initial={{ opacity: 0, y: 14 }}
            animate={heroReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
            transition={{ duration: 0.48, delay: 0.16, ease: FN_EASE }}
            className="mx-auto mt-2.5 max-w-2xl text-[clamp(0.875rem,3.5vw,1rem)] leading-relaxed text-slate-200 sm:mt-3 sm:text-lg"
          >
            Discover the best biryanis, stone-baked pizzas, kebabs &amp; street chaat in {city}
          </m.p>

          {/* Zomato-style Unified Location + Search Bar */}
          <m.form
            onSubmit={submitSearch}
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={heroReady ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 18, scale: 0.98 }}
            transition={{ duration: 0.48, delay: 0.24, ease: FN_EASE }}
            className="relative z-30 mx-auto mt-5 flex w-full max-w-3xl flex-col gap-2 rounded-2xl bg-white p-2 shadow-2xl sm:mt-7 sm:flex-row sm:items-center sm:gap-0"
          >
            <div ref={cityDropdownRef} className="relative sm:w-56 sm:shrink-0 sm:border-r sm:border-slate-200">
              <button
                type="button"
                onClick={() => setCityMenuOpen((prev) => !prev)}
                aria-label="Select delivery location"
                aria-expanded={cityMenuOpen}
                className="flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left transition hover:bg-slate-50 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
              >
                <span className="flex items-center gap-2 min-w-0">
                  <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-red-600" fill="currentColor" aria-hidden="true">
                    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" />
                  </svg>
                  <span className="truncate text-sm font-semibold text-slate-800">{city}</span>
                </span>
                <svg
                  viewBox="0 0 24 24"
                  className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${cityMenuOpen ? "rotate-180 text-red-600" : ""}`}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  aria-hidden="true"
                >
                  <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>

              <AnimatePresence>
                {cityMenuOpen && (
                  <m.div
                    initial={{ opacity: 0, y: 6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.98 }}
                    transition={{ duration: 0.16, ease: FN_EASE }}
                    role="listbox"
                    aria-label="Delhi NCR delivery locations"
                    className="absolute left-0 top-full z-50 mt-2 max-h-[45vh] w-full overflow-y-auto rounded-2xl border border-slate-200/90 bg-white p-2 text-left shadow-2xl sm:w-[440px]"
                  >
                    <div className="px-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Delhi &amp; NCR Locations
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                      {CITIES.map((loc) => {
                        const active = city === loc.name;
                        return (
                          <button
                            key={loc.name}
                            type="button"
                            role="option"
                            aria-selected={active}
                            onClick={() => {
                              setCity(loc.name);
                              setCityMenuOpen(false);
                            }}
                            className={`flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-left transition cursor-pointer ${
 active ? "bg-red-50 text-red-950" : "text-slate-700 hover:bg-slate-50"
 }`}
                          >
                            <span className="flex items-center gap-2 min-w-0">
                              <svg
                                viewBox="0 0 24 24"
                                className={`h-3.5 w-3.5 shrink-0 ${active ? "text-red-600" : "text-slate-400"}`}
                                fill="currentColor"
                                aria-hidden="true"
                              >
                                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" />
                              </svg>
                              <span className={`text-xs truncate ${active ? "font-bold text-red-900" : "font-medium text-slate-800"}`}>
                                {loc.name}
                              </span>
                            </span>
                            {active && (
                              <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-red-600 text-[9px] font-bold text-white">
                                ✓
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </m.div>
                )}
              </AnimatePresence>
            </div>

            <div className="flex min-w-0 flex-1 items-center gap-2 border-t border-slate-100 px-2.5 pt-2 pb-1 sm:border-t-0 sm:px-3 sm:py-1.5">
              <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-slate-400" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                type="text"
                placeholder="Search biryani, pizza, momos..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="min-w-0 w-full bg-transparent text-sm text-slate-800 placeholder-slate-400 focus:outline-none"
              />
            </div>

            <m.button
              type="submit"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              transition={FN_SPRING}
              className="w-full shrink-0 cursor-pointer rounded-xl bg-red-600 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-red-700 sm:w-auto sm:py-3"
            >
              Search
            </m.button>
          </m.form>

          {/* Trending Quick Searches */}
          <m.div
            initial={{ opacity: 0 }}
            animate={heroReady ? { opacity: 1 } : { opacity: 0 }}
            transition={{ duration: 0.45, delay: 0.34 }}
            className="mt-4 flex flex-wrap items-center justify-center gap-1.5 text-xs text-slate-200 sm:mt-5 sm:gap-2"
          >
            <span className="font-medium text-slate-300">Trending:</span>
            {TRENDING_SEARCHES.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => navigate(`/menu?search=${encodeURIComponent(term)}`)}
                className="cursor-pointer rounded-full border border-white/20 bg-white/10 px-3 py-1 font-medium text-white backdrop-blur-sm transition hover:border-red-400 hover:bg-red-600/80"
              >
                {term}
              </button>
            ))}
          </m.div>
        </div>
      </section>

      {/* Zomato-Style 3 Quick-Access Experience Cards */}
      <section className="bg-white py-8 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <StaggerGrid stagger={0.07} className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            {QUICK_EXPERIENCES.map((item) => (
              <StaggerItem key={item.title}>
                <Link
                  to={item.to}
                  className="group block overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-red-300 hover:shadow-lg"
                >
                  <div className="h-44 w-full overflow-hidden bg-slate-100 sm:h-48">
                    <img
                      src={item.image}
                      alt={item.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="px-5 py-4">
                    <h3 className="text-base font-extrabold text-slate-900 transition-colors group-hover:text-red-700">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">{item.subtitle}</p>
                  </div>
                </Link>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* Zomato-Style Curated Collections */}
      <section className="border-t border-slate-100 bg-slate-50/50 py-10 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <RevealSection className="mb-7 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-black text-slate-900 sm:text-3xl">Collections</h2>
              <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                Explore curated lists of top dishes, moods, and flavors in {city}
              </p>
            </div>
            <Link to="/menu" className="group inline-flex items-center gap-1 text-xs font-bold text-red-700 transition hover:text-red-800 sm:text-sm">
              <span>All dishes in menu</span>
              <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
            </Link>
          </RevealSection>

          <StaggerGrid stagger={0.07} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CURATED_COLLECTIONS.map((col) => (
              <StaggerItem key={col.title}>
                <Link
                  to={col.to}
                  className="group relative block h-72 overflow-hidden rounded-2xl bg-slate-900 shadow-md sm:h-80"
                >
                  <img
                    src={col.image}
                    alt={col.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/25 to-transparent"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                    <h3 className="text-lg font-extrabold leading-snug">{col.title}</h3>
                    <p className="mt-1 flex items-center gap-1 text-xs font-medium text-slate-200">
                      <span>{col.places}</span>
                      <span className="transition-transform duration-200 group-hover:translate-x-1">▸</span>
                    </p>
                  </div>
                </Link>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* Browse by Category */}
      <section id="categories" className="border-t border-slate-100 bg-white py-12">
        <div className="mx-auto max-w-7xl px-6 sm:px-10">
          <RevealSection className="mb-8 flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-black text-slate-900">Browse by Category</h2>
              <p className="mt-1 text-xs text-slate-400">Find your favorite cuisine</p>
            </div>
            <Link to="/menu" className="group flex items-center gap-1 text-xs font-bold text-red-700 transition hover:text-red-800">
              <span>View All</span>
              <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
            </Link>
          </RevealSection>

          {loading ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-6">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div key={idx} className="flex flex-col items-center rounded-2xl border border-gray-100 bg-white px-4 py-5">
                  <div className="skeleton mb-3.5 h-24 w-24 rounded-full" />
                  <div className="skeleton mb-1.5 h-3.5 w-16 rounded" />
                  <div className="skeleton mb-3 h-2.5 w-12 rounded" />
                  <div className="skeleton h-6 w-20 rounded-full" />
                </div>
              ))}
            </div>
          ) : categories.length > 0 ? (
            <StaggerGrid stagger={0.06} className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-6">
              {categories.map((cat) => {
                const glow = CATEGORY_GLOWS[String(cat.name || "").trim().toLowerCase()] || DEFAULT_GLOW;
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
                      onClick={() => navigate(`/menu?category=${encodeURIComponent(cat.name)}`)}
                      className="group relative flex h-full w-full cursor-pointer flex-col items-center justify-between overflow-hidden rounded-2xl border border-gray-100 bg-white px-4 py-5 text-center shadow-[0_6px_22px_-10px_rgba(15,23,42,0.08)] transition-all duration-300 ease-out hover:border-red-500/75 hover:shadow-[0_18px_32px_-12px_rgba(16,185,129,0.22)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 motion-reduce:transform-none"
                    >
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute left-1/2 top-4 h-24 w-24 -translate-x-1/2 rounded-full bg-gradient-to-br opacity-75 blur-lg transition-all duration-300 group-hover:scale-125 group-hover:opacity-100 ${glow}`}
                      />

                      <div className="relative z-10 mb-3.5 flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-white p-1.5 shadow-[0_10px_22px_-8px_rgba(15,23,42,0.22)] ring-2 ring-slate-100/90 transition-all duration-300 group-hover:ring-red-400/70 group-hover:shadow-[0_14px_26px_-8px_rgba(16,185,129,0.28)]">
                        {cat.img ? (
                          <img
                            src={hiResImg(cat.img)}
                            alt={cat.name}
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                            className="h-full w-full rounded-full object-cover transition-transform duration-500 ease-out group-hover:rotate-2 group-hover:scale-105 motion-reduce:transform-none"
                          />
                        ) : (
                          <span className="flex h-full w-full items-center justify-center rounded-full bg-red-50 text-xl font-black text-red-700">
                            {cat.name?.charAt(0)}
                          </span>
                        )}
                      </div>

                      <div className="relative z-10">
                        <span className="block text-sm font-extrabold text-slate-900 transition-colors group-hover:text-red-800">
                          {cat.name}
                        </span>
                        <span className="mt-0.5 block text-[11px] font-medium tabular-nums text-slate-500 transition-colors group-hover:text-slate-600">
                          {countText}
                        </span>
                      </div>

                      <span className="relative z-10 mt-3 inline-flex items-center gap-1 rounded-full border border-slate-100 bg-slate-50 px-3 py-1 text-[11px] font-bold text-slate-600 transition-all duration-300 group-hover:border-red-200 group-hover:bg-red-50 group-hover:text-red-700">
                        <span>Explore</span>
                        <span aria-hidden="true" className="inline-block transition-transform duration-300 ease-out group-hover:translate-x-1 motion-reduce:transform-none">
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

      {/* Popular Dishes */}
      <section className="border-t border-slate-100 bg-white py-10 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <RevealSection className="mb-8 flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-black text-slate-900">Popular Dishes</h2>
              <p className="mt-1 text-xs text-slate-400">Our customers&apos; favorites</p>
            </div>
            <Link to="/menu" className="group flex items-center gap-1 text-xs font-bold text-red-700 transition hover:text-red-800">
              <span>View All</span>
              <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
            </Link>
          </RevealSection>

          {loading ? (
            <DishCardSkeletonGrid count={4} gridClass="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6" />
          ) : dishes.length > 0 ? (
            <StaggerGrid stagger={0.08} className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {dishes.map((item) => (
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

      {/* Bottom Promotional Banner */}
      <section className="py-6 pb-12 sm:py-8 sm:pb-16" ref={bannerRef}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <RevealSection y={26} className="relative overflow-hidden rounded-3xl border border-red-100 bg-gradient-to-br from-[#fff5f6] via-white to-red-50/70 p-5 shadow-sm sm:p-10 lg:p-14">
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-7">
                <h3 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl">
                  Better Food <br />
                  Better Mood
                </h3>
                <p className="text-sm text-slate-600">Freshly prepared meals, just for you.</p>
                <div className="pt-2">
                  <Link
                    to="/menu"
                    className="group inline-flex items-center gap-2 rounded-xl bg-[#E23744] px-6 py-3 text-xs font-bold text-white transition-all duration-200 hover:bg-red-700 hover:shadow-md active:scale-95"
                  >
                    <span>Explore Menu</span>
                    <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
                  </Link>
                </div>
              </div>

              <div className="relative flex items-center justify-end lg:col-span-5">
                <div className="relative h-44 w-full max-w-md overflow-hidden rounded-2xl shadow-md sm:h-52">
                  <m.img
                    src={getDishFallbackImage(1000)}
                    alt="Eat Good Feel Good"
                    style={CAN_USE_IN_VIEW && !prefersReduced ? { y: bannerY, scale: 1.08 } : undefined}
                    className="h-full w-full object-cover"
                  />
                  <div className="fn-float-gentle absolute right-3 top-3 rotate-2 rounded-xl bg-white px-3.5 py-1.5 text-center font-doodle">
                    <span className="block text-sm font-bold leading-tight text-red-800">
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
