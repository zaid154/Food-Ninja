import { useEffect, useRef, useState } from "react";
import { DEFAULT_DISH_IMAGE as FALLBACK_DISH_IMAGE, LOGO_BLADES, LOGO_STAR } from "../utils/Constants";
import { AnimatePresence, FN_EASE, m, useSafeReducedMotion } from "./MotionPrimitives";

// Multi-cuisine visuals sourced directly from FoodNinja's existing catalog
const INTRO_DISHES = [
  {
    id: "burger",
    label: "Burgers",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=300&auto=format&fit=crop&q=80",
    fallback: FALLBACK_DISH_IMAGE,
    posClass: "top-[5%] left-[6%] sm:top-[8%] sm:left-[10%]",
    from: { x: -130, y: -110, rotate: -24 },
    restRotate: -7,
    sizeClass: "h-14 w-14 sm:h-20 sm:w-20 md:h-24 md:w-24",
    depthClass: "shadow-[0_18px_36px_-10px_rgba(15,23,42,0.22)]",
    floatClass: "fn-float-gentle",
    delay: 0.04,
  },
  {
    id: "pizza",
    label: "Pizza",
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=300&auto=format&fit=crop&q=80",
    fallback: FALLBACK_DISH_IMAGE,
    posClass: "top-[2%] left-[44%] -translate-x-1/2 sm:top-[3%] sm:left-[42%]",
    from: { x: -20, y: -130, rotate: 18 },
    restRotate: 5,
    sizeClass: "h-13 w-13 sm:h-18 sm:w-18 md:h-20 md:w-20",
    depthClass: "shadow-[0_14px_28px_-10px_rgba(15,23,42,0.18)] opacity-95",
    floatClass: "fn-float-reverse",
    delay: 0.08,
  },
  {
    id: "biryani",
    label: "Biryani",
    image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=300&auto=format&fit=crop&q=80",
    fallback: FALLBACK_DISH_IMAGE,
    posClass: "top-[5%] right-[6%] sm:top-[8%] sm:right-[10%]",
    from: { x: 130, y: -110, rotate: 24 },
    restRotate: 8,
    sizeClass: "h-14 w-14 sm:h-22 sm:w-22 md:h-24 md:w-24",
    depthClass: "shadow-[0_18px_36px_-10px_rgba(15,23,42,0.22)]",
    floatClass: "fn-float-slow",
    delay: 0.12,
  },
  {
    id: "wings",
    label: "Chicken Wings",
    image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/51/Buffalo_wings-01.jpg/960px-Buffalo_wings-01.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
    fallback: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=300&auto=format&fit=crop&q=80",
    posClass: "top-1/2 -translate-y-1/2 left-[2%] sm:left-[3%]",
    from: { x: -140, y: 12, rotate: -18 },
    restRotate: -5,
    sizeClass: "h-13 w-13 sm:h-18 sm:w-18 md:h-21 md:w-21",
    depthClass: "shadow-[0_14px_30px_-10px_rgba(15,23,42,0.18)]",
    floatClass: "fn-float-reverse",
    delay: 0.16,
  },
  {
    id: "noodles",
    label: "Noodles",
    image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=300&auto=format&fit=crop&q=80",
    fallback: FALLBACK_DISH_IMAGE,
    posClass: "top-1/2 -translate-y-1/2 right-[2%] sm:right-[3%]",
    from: { x: 140, y: -12, rotate: 20 },
    restRotate: 6,
    sizeClass: "h-14 w-14 sm:h-20 sm:w-20 md:h-22 md:w-22",
    depthClass: "shadow-[0_18px_34px_-10px_rgba(15,23,42,0.20)]",
    floatClass: "fn-float-gentle",
    delay: 0.20,
  },
  {
    id: "rolls",
    label: "Rolls",
    image: "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?w=300&auto=format&fit=crop&q=80",
    fallback: FALLBACK_DISH_IMAGE,
    posClass: "bottom-[6%] left-[6%] sm:bottom-[9%] sm:left-[11%]",
    from: { x: -130, y: 110, rotate: -22 },
    restRotate: -6,
    sizeClass: "h-14 w-14 sm:h-20 sm:w-20 md:h-24 md:w-24",
    depthClass: "shadow-[0_18px_36px_-10px_rgba(15,23,42,0.22)]",
    floatClass: "fn-float-slow",
    delay: 0.24,
  },
  {
    id: "fries",
    label: "Fries",
    image: "https://upload.wikimedia.org/wikipedia/commons/8/83/French_Fries.JPG?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
    fallback: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=300&auto=format&fit=crop&q=80",
    posClass: "bottom-[2%] right-[44%] translate-x-1/2 sm:bottom-[3%] sm:right-[41%]",
    from: { x: 24, y: 130, rotate: 16 },
    restRotate: 4,
    sizeClass: "h-13 w-13 sm:h-18 sm:w-18 md:h-20 md:w-20",
    depthClass: "shadow-[0_14px_28px_-10px_rgba(15,23,42,0.18)] opacity-95",
    floatClass: "fn-float-gentle",
    delay: 0.28,
  },
  {
    id: "momos",
    label: "Momos",
    image: "https://images.unsplash.com/photo-1625220194771-7ebdea0b70b9?w=300&auto=format&fit=crop&q=80",
    fallback: FALLBACK_DISH_IMAGE,
    posClass: "bottom-[6%] right-[6%] sm:bottom-[9%] sm:right-[11%]",
    from: { x: 130, y: 110, rotate: 22 },
    restRotate: 7,
    sizeClass: "h-14 w-14 sm:h-20 sm:w-20 md:h-24 md:w-24",
    depthClass: "shadow-[0_18px_36px_-10px_rgba(15,23,42,0.22)]",
    floatClass: "fn-float-reverse",
    delay: 0.32,
  },
];

const IntroPreloader = ({ isVisible, isAppReady = true, onComplete }) => {
  const prefersReduced = useSafeReducedMotion();
  const [minElapsed, setMinElapsed] = useState(false);
  const [maxElapsed, setMaxElapsed] = useState(false);
  const completedRef = useRef(false);

  useEffect(() => {
    if (!isVisible) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const minDelay = prefersReduced ? 350 : 1750;
    const maxDelay = prefersReduced ? 450 : 2250;

    const minTimer = setTimeout(() => setMinElapsed(true), minDelay);
    const maxTimer = setTimeout(() => setMaxElapsed(true), maxDelay);

    return () => {
      document.body.style.overflow = prevOverflow;
      clearTimeout(minTimer);
      clearTimeout(maxTimer);
    };
  }, [isVisible, prefersReduced]);

  useEffect(() => {
    if (!isVisible || completedRef.current) return;
    if ((minElapsed && isAppReady) || maxElapsed) {
      completedRef.current = true;
      onComplete?.();
    }
  }, [isVisible, minElapsed, maxElapsed, isAppReady, onComplete]);

  const handleSkip = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    onComplete?.();
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <m.div
          key="foodninja-intro-preloader"
          role="dialog"
          aria-modal="true"
          aria-label="FoodNinja loading screen"
          initial={{ opacity: 1, y: 0 }}
          exit={
            prefersReduced
              ? { opacity: 0, transition: { duration: 0.25 } }
              : {
                  y: "-100%",
                  opacity: 0.96,
                  transition: { duration: 0.58, ease: FN_EASE },
                }
          }
          className="fixed inset-0 z-[120] flex flex-col items-center justify-center overflow-hidden bg-white px-4 select-none"
        >
          {/* Soft ambient radial sage aura */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at center, rgba(16,185,129,0.08) 0%, rgba(255,255,255,0) 62%)",
            }}
          />

          {/* Orbital stage */}
          <div className="relative flex h-[450px] w-full max-w-[780px] items-center justify-center sm:h-[550px]">
            {/* Subtle rotating dashed orbit guides */}
            <m.div
              aria-hidden="true"
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, ease: FN_EASE }}
              className="pointer-events-none absolute h-[270px] w-[270px] rounded-full border border-dashed border-emerald-500/20 sm:h-[390px] sm:w-[390px] fn-orbit-slow"
            />
            <m.div
              aria-hidden="true"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.85, ease: FN_EASE }}
              className="pointer-events-none absolute h-[340px] w-[340px] rounded-full border border-slate-900/[0.05] sm:h-[500px] sm:w-[500px] fn-orbit-reverse"
            />

            {/* Orbiting Multi-Cuisine Dishes */}
            {INTRO_DISHES.map((dish) => (
              <m.div
                key={dish.id}
                aria-hidden="true"
                initial={
                  prefersReduced
                    ? { opacity: 0, scale: 0.95 }
                    : {
                        opacity: 0,
                        x: dish.from.x,
                        y: dish.from.y,
                        rotate: dish.from.rotate,
                        scale: 0.62,
                      }
                }
                animate={
                  prefersReduced
                    ? { opacity: 1, scale: 1 }
                    : {
                        opacity: 1,
                        x: 0,
                        y: 0,
                        rotate: dish.restRotate,
                        scale: 1,
                      }
                }
                exit={
                  prefersReduced
                    ? { opacity: 0 }
                    : {
                        opacity: 0,
                        scale: 1.12,
                        x: dish.from.x * 0.35,
                        y: dish.from.y * 0.35,
                        transition: { duration: 0.35, ease: FN_EASE },
                      }
                }
                transition={{
                  type: "spring",
                  stiffness: 210,
                  damping: 20,
                  delay: prefersReduced ? 0 : dish.delay,
                }}
                className={`pointer-events-none absolute z-10 ${dish.posClass}`}
              >
                <div
                  className={`${dish.sizeClass} ${dish.floatClass} overflow-hidden rounded-full bg-slate-50 p-1 sm:p-1.5 ring-1 ring-slate-200/70 ${dish.depthClass}`}
                >
                  <img
                    src={dish.image}
                    alt={dish.label}
                    loading="eager"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="h-full w-full rounded-full object-cover"
                    onError={(e) => {
                      if (e.currentTarget.src !== dish.fallback) {
                        e.currentTarget.src = dish.fallback;
                      }
                    }}
                  />
                </div>
              </m.div>
            ))}

            {/* Centered FoodNinja Logo Core */}
            <m.div
              initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.78, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={
                prefersReduced
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.92, transition: { duration: 0.3, ease: FN_EASE } }
              }
              transition={{ type: "spring", stiffness: 230, damping: 20 }}
              className="relative z-20 flex flex-col items-center text-center"
            >
              <div className="relative flex h-28 w-28 sm:h-36 sm:w-36 items-center justify-center rounded-full bg-white border border-emerald-500/20 ring-4 ring-emerald-500/10 p-2.5 sm:p-3 shadow-[0_18px_40px_-12px_rgba(15,23,42,0.14),0_8px_22px_-8px_rgba(16,185,129,0.22)]">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-2.5 rounded-full border border-dashed border-emerald-500/25 fn-orbit-slow"
                />
                {/* Spinning 4-leaf shuriken blades inside circle */}
                <img
                  src={LOGO_BLADES}
                  alt="FoodNinja"
                  className={`relative h-full w-full object-contain ${
                    prefersReduced ? "" : "fn-shuriken-spin"
                  }`}
                />
                {/* Stationary/pulsing golden center spark */}
                <img
                  src={LOGO_STAR}
                  alt=""
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-2.5 sm:inset-3 h-[calc(100%-1.25rem)] w-[calc(100%-1.25rem)] sm:h-[calc(100%-1.5rem)] sm:w-[calc(100%-1.5rem)] object-contain ${
                    prefersReduced ? "" : "fn-star-pulse"
                  }`}
                />
              </div>

              <m.p
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.16, duration: 0.4, ease: FN_EASE }}
                className="mt-2.5 text-2xl sm:text-3xl font-extrabold tracking-tight leading-none"
              >
                <span className="text-slate-900">Food</span>
                <span className="text-emerald-600">Ninja</span>
              </m.p>

              <m.p
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25, duration: 0.4, ease: FN_EASE }}
                className="mt-1.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.22em] text-slate-500"
              >
                Multi-Cuisine Kitchen
              </m.p>

              {/* Hairline progress bar */}
              <div
                aria-hidden="true"
                className="mt-3 h-[2.5px] w-28 sm:w-36 overflow-hidden rounded-full bg-slate-100"
              >
                <m.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{
                    duration: prefersReduced ? 0.35 : 1.75,
                    ease: FN_EASE,
                  }}
                  style={{ transformOrigin: "left" }}
                  className="h-full w-full rounded-full bg-gradient-to-r from-slate-900 via-emerald-600 to-emerald-500"
                />
              </div>
            </m.div>
          </div>

          <m.button
            type="button"
            onClick={handleSkip}
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.85 }}
            whileHover={{ opacity: 1, scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            transition={{ delay: 0.35, duration: 0.3 }}
            className="fixed bottom-5 right-5 z-30 rounded-full border border-slate-200 bg-white/90 px-3.5 py-1.5 text-[11px] font-bold text-slate-600 shadow-xs backdrop-blur-xs hover:border-emerald-500 hover:text-emerald-700 transition cursor-pointer"
          >
            Skip →
          </m.button>
        </m.div>
      )}
    </AnimatePresence>
  );
};

export default IntroPreloader;
