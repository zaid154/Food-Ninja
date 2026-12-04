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

export {
  m,
  AnimatePresence,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
};

const MOTION_ELEMENTS = {
  div: m.div,
  section: m.section,
  footer: m.footer,
  header: m.header,
};

const IntroStateContext = createContext({ introVisible: false });

export const IntroStateProvider = ({ introVisible, children }) => (
  <IntroStateContext.Provider value={{ introVisible }}>
    {children}
  </IntroStateContext.Provider>
);

export const useIntroState = () => useContext(IntroStateContext);

export const FN_EASE = [0.22, 1, 0.36, 1];

export const FN_SPRING = {
  type: "spring",
  stiffness: 320,
  damping: 26,
  mass: 0.85,
};

export const FN_SPRING_BOUNCY = {
  type: "spring",
  stiffness: 440,
  damping: 18,
};

/**
 * Animated height expand/collapse container for drawers, banners, and FAQs.
 */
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

const FN_VIEWPORT = {
  once: true,
  amount: 0.14,
};

export const CAN_USE_IN_VIEW =
  typeof window !== "undefined" && typeof IntersectionObserver !== "undefined";

/**
 * Provides shared Motion lazy features and OS-level reduced-motion support.
 */
export const MotionRoot = ({ children }) => (
  <LazyMotion features={domAnimation}>
    <MotionConfig reducedMotion="user">{children}</MotionConfig>
  </LazyMotion>
);

/**
 * Safely detects reduced motion preference across browser and JSDOM environments.
 */
export const useSafeReducedMotion = () => {
  const prefersReduced = useReducedMotion();
  return Boolean(prefersReduced);
};

/**
 * Scroll-triggered upward reveal container that degrades cleanly in JSDOM.
 */
export const RevealSection = ({
  children,
  className = "",
  delay = 0,
  y = 22,
  duration = 0.52,
  as = "div",
  ...props
}) => {
  const Component = MOTION_ELEMENTS[as] || m.div;

  if (!CAN_USE_IN_VIEW) {
    const Tag = as;
    return (
      <Tag className={className} {...props}>
        {children}
      </Tag>
    );
  }

  return (
    <Component
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={FN_VIEWPORT}
      transition={{ duration, delay, ease: FN_EASE }}
      className={className}
      {...props}
    >
      {children}
    </Component>
  );
};

/**
 * Scroll-triggered container orchestrating staggered child entrances.
 */
export const StaggerGrid = ({
  children,
  className = "",
  stagger = 0.065,
  delayChildren = 0.04,
  as = "div",
  immediate = false,
  ...props
}) => {
  const Component = MOTION_ELEMENTS[as] || m.div;

  if (!CAN_USE_IN_VIEW) {
    const Tag = as;
    return (
      <Tag className={className} {...props}>
        {children}
      </Tag>
    );
  }

  const variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: stagger,
        delayChildren,
      },
    },
  };

  return (
    <Component
      variants={variants}
      initial="hidden"
      animate={immediate ? "visible" : undefined}
      whileInView={immediate ? undefined : "visible"}
      viewport={immediate ? undefined : FN_VIEWPORT}
      className={className}
      {...props}
    >
      {children}
    </Component>
  );
};

/**
 * Child item paired with StaggerGrid for staggered entrance motion.
 */
export const StaggerItem = ({
  children,
  className = "",
  y = 20,
  scale = 0.98,
  duration = 0.45,
  as = "div",
  ...props
}) => {
  const Component = MOTION_ELEMENTS[as] || m.div;

  if (!CAN_USE_IN_VIEW) {
    const Tag = as;
    return (
      <Tag className={className} {...props}>
        {children}
      </Tag>
    );
  }

  const variants = {
    hidden: { opacity: 0, y, scale },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { duration, ease: FN_EASE },
    },
  };

  return (
    <Component variants={variants} className={className} {...props}>
      {children}
    </Component>
  );
};
