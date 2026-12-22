import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import DishCard from "./DishCard";
import { API_BASE_URL, getDishFallbackImage } from "../utils/Constants";
import { DishCardSkeletonGrid } from "./SharedUI";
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

const HEADLINE_LINES = [
  { text: "Good Food", delay: 0.04, accent: false },
  { text: "Brings People", delay: 0.13, accent: false },
  { text: "Together", delay: 0.22, accent: true },
];

const HERO_FEATURES = [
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
    delay: 0.5,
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
];

const ACCENT_DISHES = [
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

const DEFAULT_GLOW = "from-emerald-200/70 via-teal-100/50 to-transparent";

const hiResImg = (url) =>
  typeof url === "string" && url.includes("images.unsplash.com")
    ? url.replace(/([?&])w=\d+/, "$1w=420")
    : url || "";

const HomePage = () => {
  const navigate = useNavigate();
  const { introVisible } = useIntroState();
  const prefersReduced = useSafeReducedMotion();
  const heroReady = !introVisible;

  const [query, setQuery] = useState("");
  const [dishes, setDishes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const rotateX = useSpring(tiltX, { stiffness: 160, damping: 22 });
  const rotateY = useSpring(tiltY, { stiffness: 160, damping: 22 });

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
          // Only four popular dishes are shown on the home page.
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

  const onHeroMove = (e) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    tiltY.set(((e.clientX - rect.left) / rect.width - 0.5) * 8);
    tiltX.set(-((e.clientY - rect.top) / rect.height - 0.5) * 8);
  };

  const resetHeroTilt = () => {
    tiltX.set(0);
    tiltY.set(0);
  };

  const submitSearch = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    navigate(trimmed ? `/menu?search=${encodeURIComponent(trimmed)}` : "/menu");
  };

  return (
    <div className="bg-white">
      <section className="relative overflow-hidden bg-white pb-12 pt-6 sm:pb-16 sm:pt-10">
        <div className="mx-auto max-w-7xl px-6 sm:px-10">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <h1 className="text-4xl font-black leading-[1.08] text-slate-900 sm:text-5xl lg:text-[58px]">
                {HEADLINE_LINES.map((line) => (
                  <span key={line.text} className="block overflow-hidden">
                    <m.span
                      initial={{ y: "100%", opacity: 0 }}
                      animate={heroReady ? { y: 0, opacity: 1 } : { y: "100%", opacity: 0 }}
                      transition={{ duration: line.accent ? 0.54 : 0.52, delay: line.delay, ease: FN_EASE }}
                      className={line.accent ? "block text-emerald-600" : "block"}
                    >
                      {line.text}
                    </m.span>
                  </span>
                ))}
              </h1>

              <m.p
                initial={{ opacity: 0, y: 14 }}
                animate={heroReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
                transition={{ duration: 0.48, delay: 0.28, ease: FN_EASE }}
                className="max-w-md text-sm leading-relaxed text-slate-500 sm:text-base"
              >
                Explore a wide variety of delicious dishes, prepared with fresh ingredients and delivered to your door.
              </m.p>

              <m.form
                onSubmit={submitSearch}
                initial={{ opacity: 0, y: 16, scale: 0.98 }}
                animate={heroReady ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 16, scale: 0.98 }}
                transition={{ duration: 0.48, delay: 0.34, ease: FN_EASE }}
                className="relative flex max-w-lg items-center rounded-full border border-slate-200 bg-white p-1.5 shadow-md transition-all duration-300 focus-within:border-emerald-500 focus-within:shadow-lg focus-within:ring-4 focus-within:ring-emerald-500/10"
              >
                <div className="shrink-0 pl-3.5 text-emerald-600">
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 2a8 8 0 0 0-8 8c0 5.25 8 12 8 12s8-6.75 8-12a8 8 0 0 0-8-8z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                </div>
                <input
                  type="text"
                  placeholder="Enter your delivery address"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="flex-1 bg-transparent px-3 text-sm text-slate-800 placeholder-slate-400 focus:outline-none"
                />
                <m.button
                  type="submit"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  transition={FN_SPRING}
                  className="shrink-0 cursor-pointer rounded-full bg-emerald-700 px-7 py-2.5 text-sm font-bold text-white transition-all hover:bg-emerald-800 hover:shadow-md"
                >
                  Search
                </m.button>
              </m.form>

              <div className="grid max-w-lg grid-cols-3 gap-2 pt-4 text-slate-700 sm:gap-4">
                {HERO_FEATURES.map((item) => (
                  <m.div
                    key={item.title}
                    initial={{ opacity: 0, y: 14 }}
                    animate={heroReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
                    transition={{ duration: 0.44, delay: item.delay, ease: FN_EASE }}
                    className="group flex flex-col items-center gap-1.5 text-center sm:flex-row sm:gap-2.5 sm:text-left"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 transition-all duration-300 group-hover:-rotate-3 group-hover:scale-110 group-hover:bg-emerald-100">
                      {item.icon}
                    </div>
                    <div className="min-w-0 leading-tight">
                      <div className="text-[11px] font-bold text-slate-900 sm:text-xs">{item.title}</div>
                      <div className="text-[10px] text-slate-400 sm:text-[11px]">{item.sub}</div>
                    </div>
                  </m.div>
                ))}
              </div>
            </div>

            <div
              className="relative flex items-center justify-center pt-6 lg:col-span-5 lg:pt-0"
              style={{ perspective: 900 }}
              onMouseMove={onHeroMove}
              onMouseLeave={resetHeroTilt}
            >
              <m.div
                initial={{ opacity: 0, rotate: -18, y: 8 }}
                animate={heroReady ? { opacity: 1, rotate: -12, y: 0 } : { opacity: 0, rotate: -18, y: 8 }}
                transition={{ duration: 0.55, delay: 0.24, ease: FN_EASE }}
                className="pointer-events-none absolute -top-2 left-0 z-20 select-none font-doodle text-emerald-700 sm:-left-8"
              >
                <span className="block text-3xl font-bold leading-none sm:text-4xl">
                  Healthy <br />
                  &nbsp;&nbsp;Tasty <br />
                  &nbsp;&nbsp;&nbsp;&nbsp;Fresh
                </span>
                <svg className="ml-6 mt-1 h-8 w-16 text-emerald-600" viewBox="0 0 100 40" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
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

              <m.div style={prefersReduced ? undefined : { rotateX, rotateY }} className="relative flex items-center justify-center">
                <span aria-hidden="true" className="pointer-events-none absolute -inset-4 rounded-full bg-emerald-100/45 blur-2xl" />

                <m.div
                  initial={{ opacity: 0, scale: 0.86, rotate: -5 }}
                  animate={heroReady ? { opacity: 1, scale: 1, rotate: 0 } : { opacity: 0, scale: 0.86, rotate: -5 }}
                  transition={{ type: "spring", stiffness: 200, damping: 22, delay: 0.14 }}
                  className="fn-float-slow relative h-72 w-72 overflow-hidden rounded-full border-4 border-white shadow-2xl sm:h-96 sm:w-96"
                >
                  <img
                    src="https://images.unsplash.com/photo-1540420773420-3366772f4999?w=800&auto=format&fit=crop&q=80"
                    alt="Delicious Healthy Bowl"
                    className="h-full w-full object-cover"
                  />
                </m.div>

                {ACCENT_DISHES.map((dish) => (
                  <m.div
                    key={dish.label}
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={heroReady ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.6 }}
                    transition={{ type: "spring", stiffness: 280, damping: 20, delay: dish.delay }}
                    className={`absolute z-20 hidden lg:block ${dish.posClass}`}
                  >
                    <Link
                      to={`/menu?category=${encodeURIComponent(dish.label)}`}
                      title={`Explore ${dish.label}`}
                      className={`${dish.floatClass} block h-14 w-14 rounded-full bg-white p-1 shadow-[0_14px_28px_-8px_rgba(15,23,42,0.22)] ring-1 ring-slate-200/70 transition-transform duration-300 hover:scale-110`}
                    >
                      <img
                        src={dish.image}
                        alt={dish.label}
                        loading="lazy"
                        className="h-full w-full rounded-full object-cover"
                      />
                    </Link>
                  </m.div>
                ))}
              </m.div>
            </div>
          </div>
        </div>
      </section>

      <section id="categories" className="border-t border-slate-100 bg-white py-10">
        <div className="mx-auto max-w-7xl px-6 sm:px-10">
          <RevealSection className="mb-8 flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-black text-slate-900">Browse by Category</h2>
              <p className="mt-1 text-xs text-slate-400">Find your favorite cuisine</p>
            </div>
            <Link to="/menu" className="group flex items-center gap-1 text-xs font-bold text-emerald-700 transition hover:text-emerald-800">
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
                      className="group relative flex h-full w-full cursor-pointer flex-col items-center justify-between overflow-hidden rounded-2xl border border-gray-100 bg-white px-4 py-5 text-center shadow-[0_6px_22px_-10px_rgba(15,23,42,0.08)] transition-all duration-300 ease-out hover:border-emerald-500/75 hover:shadow-[0_18px_32px_-12px_rgba(16,185,129,0.22)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 motion-reduce:transform-none"
                    >
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute left-1/2 top-4 h-24 w-24 -translate-x-1/2 rounded-full bg-gradient-to-br opacity-75 blur-lg transition-all duration-300 group-hover:scale-125 group-hover:opacity-100 ${glow}`}
                      />

                      <div className="relative z-10 mb-3.5 flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-white p-1.5 shadow-[0_10px_22px_-8px_rgba(15,23,42,0.22)] ring-2 ring-slate-100/90 transition-all duration-300 group-hover:ring-emerald-400/70 group-hover:shadow-[0_14px_26px_-8px_rgba(16,185,129,0.28)]">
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
                          <span className="flex h-full w-full items-center justify-center rounded-full bg-emerald-50 text-xl font-black text-emerald-700">
                            {cat.name?.charAt(0)}
                          </span>
                        )}
                      </div>

                      <div className="relative z-10">
                        <span className="block text-sm font-extrabold text-slate-900 transition-colors group-hover:text-emerald-800">
                          {cat.name}
                        </span>
                        <span className="mt-0.5 block text-[11px] font-medium tabular-nums text-slate-500 transition-colors group-hover:text-slate-600">
                          {countText}
                        </span>
                      </div>

                      <span className="relative z-10 mt-3 inline-flex items-center gap-1 rounded-full border border-slate-100 bg-slate-50 px-3 py-1 text-[11px] font-bold text-slate-600 transition-all duration-300 group-hover:border-emerald-200 group-hover:bg-emerald-50 group-hover:text-emerald-700">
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

      <section className="bg-white py-12">
        <div className="mx-auto max-w-7xl px-6 sm:px-10">
          <RevealSection className="mb-8 flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-black text-slate-900">Popular Dishes</h2>
              <p className="mt-1 text-xs text-slate-400">Our customers&apos; favorites</p>
            </div>
            <Link to="/menu" className="group flex items-center gap-1 text-xs font-bold text-emerald-700 transition hover:text-emerald-800">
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

      <section className="py-8 pb-16" ref={bannerRef}>
        <div className="mx-auto max-w-7xl px-6 sm:px-10">
          <RevealSection y={26} className="relative overflow-hidden rounded-3xl border border-emerald-100/70 bg-[#eaf6ee] p-8 sm:p-14">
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
                    className="group inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 text-xs font-bold text-white transition-all duration-200 hover:bg-emerald-800 hover:shadow-md active:scale-95"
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
                    <span className="block text-sm font-bold leading-tight text-emerald-800">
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
