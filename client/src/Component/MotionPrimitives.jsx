import { createContext, forwardRef, useContext } from "react";
import {
  AnimatePresence,
  LazyMotion,
  MotionConfig,
  domAnimation,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import * as m from "motion/react-m";

export { m, AnimatePresence, useMotionValue, useScroll, useSpring, useTransform };

const TAGS = { div: m.div, section: m.section, footer: m.footer, header: m.header };
const IntroCtx = createContext({ introVisible: false });

export const IntroStateProvider = ({ introVisible, children }) => (
  <IntroCtx.Provider value={{ introVisible }}>{children}</IntroCtx.Provider>
);

export const useIntroState = () => useContext(IntroCtx);

export const FN_EASE = [0.22, 1, 0.36, 1];
export const FN_SPRING = { type: "spring", stiffness: 320, damping: 26, mass: 0.85 };
export const FN_SPRING_BOUNCY = { type: "spring", stiffness: 440, damping: 18 };
const VIEWPORT = { once: true, amount: 0.14 };

export const CAN_USE_IN_VIEW =
  typeof window !== "undefined" && typeof IntersectionObserver !== "undefined";

export const MotionRoot = ({ children }) => (
  <LazyMotion features={domAnimation}>
    <MotionConfig reducedMotion="user">{children}</MotionConfig>
  </LazyMotion>
);

export const useSafeReducedMotion = () => Boolean(useReducedMotion());

export const CollapseSection = forwardRef(({ children, className = "", duration = 0.22, ...props }, ref) => (
  <m.div
    ref={ref}
    initial={{ opacity: 0, height: 0 }}
    animate={{ opacity: 1, height: "auto" }}
    exit={{ opacity: 0, height: 0 }}
    transition={{ duration, ease: FN_EASE }}
    className={`overflow-hidden ${className}`.trim()}
    {...props}
  >
    {children}
  </m.div>
));

export const RevealSection = ({ children, className = "", delay = 0, y = 22, duration = 0.52, as = "div", ...props }) => {
  if (!CAN_USE_IN_VIEW) {
    const Tag = as;
    return <Tag className={className} {...props}>{children}</Tag>;
  }
  const El = TAGS[as] || m.div;
  return (
    <El
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT}
      transition={{ duration, delay, ease: FN_EASE }}
      className={className}
      {...props}
    >
      {children}
    </El>
  );
};

export const StaggerGrid = ({ children, className = "", stagger = 0.065, delayChildren = 0.04, as = "div", immediate = false, ...props }) => {
  if (!CAN_USE_IN_VIEW) {
    const Tag = as;
    return <Tag className={className} {...props}>{children}</Tag>;
  }
  const El = TAGS[as] || m.div;
  const variants = {
    hidden: {},
    visible: { transition: { staggerChildren: stagger, delayChildren } },
  };
  return (
    <El
      variants={variants}
      initial="hidden"
      animate={immediate ? "visible" : undefined}
      whileInView={immediate ? undefined : "visible"}
      viewport={immediate ? undefined : VIEWPORT}
      className={className}
      {...props}
    >
      {children}
    </El>
  );
};

export const StaggerItem = ({ children, className = "", y = 20, scale = 0.98, duration = 0.45, as = "div", ...props }) => {
  if (!CAN_USE_IN_VIEW) {
    const Tag = as;
    return <Tag className={className} {...props}>{children}</Tag>;
  }
  const El = TAGS[as] || m.div;
  const variants = {
    hidden: { opacity: 0, y, scale },
    visible: { opacity: 1, y: 0, scale: 1, transition: { duration, ease: FN_EASE } },
  };
  return (
    <El variants={variants} className={className} {...props}>
      {children}
    </El>
  );
};
