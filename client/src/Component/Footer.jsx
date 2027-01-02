import { Link } from "react-router-dom";
import { DEFAULT_STORE_SETTINGS, LOGO } from "../utils/Constants";
import { BrandWordmark, normalizeBrandName } from "../utils/brand";
import { FN_SPRING_BOUNCY, RevealSection, StaggerGrid, StaggerItem, m } from "./MotionPrimitives";
import { useStoreSettings } from "./SharedUI";

const COMPANY_LINKS = [
  { to: "/", label: "Home" },
  { to: "/menu", label: "Explore Menu" },
  { to: "/about", label: "About Us" },
  { to: "/contact", label: "Contact Us" },
];

const CUISINE_LINKS = [
  { to: "/menu?category=Biryani", label: "Biryani" },
  { to: "/menu?category=Pizza", label: "Pizza" },
  { to: "/menu?category=Tandoor%20%26%20Kebabs", label: "Tandoor & Kebabs" },
  { to: "/menu?category=Momos%20%26%20Dim%20Sum", label: "Momos & Dim Sum" },
  { to: "/menu?category=Desserts%20%26%20Mithai", label: "Desserts & Mithai" },
];

const CUSTOMER_LINKS = [
  { to: "/orders", label: "Track Orders" },
  { to: "/wishlist", label: "My Wishlist" },
  { to: "/cart", label: "Shopping Cart" },
  { to: "/menu?diet=veg", label: "Pure Veg Menu" },
];

const LEARN_MORE_LINKS = [
  { to: "/privacy", label: "Privacy Policy" },
  { to: "/terms", label: "Terms & Conditions" },
  { to: "/contact", label: "Help & Support" },
];

const SOCIAL_LINKS = [
  {
    href: "https://github.com/zaid154",
    label: "GitHub",
    svg: (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current">
        <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.69-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.23-1.28-5.23-5.68 0-1.25.45-2.28 1.19-3.08-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.08 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14 0 1.55-.01 2.8-.01 3.18 0 .31.21.68.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
      </svg>
    ),
  },
  {
    href: "https://www.linkedin.com/in/mohd-zaid-794090231/",
    label: "LinkedIn",
    svg: (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current">
        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
      </svg>
    ),
  },
  {
    href: "https://www.instagram.com/zaidsiddiqui299/",
    label: "Instagram",
    svg: (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.2">
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
      </svg>
    ),
  },
  {
    href: "https://www.threads.com/@zaidsiddiqui299",
    label: "Threads",
    svg: (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M19 12c0-4.4-3-7-6.8-7C7.9 5 5 8.1 5 12s2.9 7 7.2 7c2.3 0 4.3-.8 5.6-2.2" />
        <path d="M14.5 11.6c0-1.8-1.2-3-2.9-3-1.6 0-2.8 1.1-2.8 2.6 0 1.4 1.1 2.4 2.7 2.4 1.8 0 3.1-1 3.1-2.8 0-1.9-1.1-3.1-2.9-3.1" />
        <path d="M14.6 10.8c2.6.5 4.4 2 4.4 4.2 0 1.8-1.2 3-2.8 3-1.1 0-1.9-.6-2.1-1.6" />
      </svg>
    ),
  },
  {
    href: "mailto:zaidm1323@gmail.com",
    label: "Email",
    svg: (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="4" width="20" height="16" rx="2" />
        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
      </svg>
    ),
  },
];

const Footer = () => {
  const [settings] = useStoreSettings({
    restaurantName: DEFAULT_STORE_SETTINGS.restaurantName,
    fssaiNumber: DEFAULT_STORE_SETTINGS.fssaiNumber,
    gstinNumber: DEFAULT_STORE_SETTINGS.gstinNumber,
    storeAddress: DEFAULT_STORE_SETTINGS.storeAddress,
    storePhone: DEFAULT_STORE_SETTINGS.storePhone,
  });

  const brandName = normalizeBrandName(settings.restaurantName);

  const renderLinksColumn = (title, links) => (
    <StaggerItem>
      <h4 className="mb-4 text-[15px] font-semibold tracking-wide text-white">{title}</h4>
      <ul className="space-y-2.5 text-[14px] text-neutral-400">
        {links.map((item) => (
          <li key={item.to + item.label}>
            <Link to={item.to} className="inline-block transition-colors duration-200 hover:text-white">
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </StaggerItem>
  );

  return (
    <footer className="mt-10 overflow-hidden bg-black pb-10 pt-14 text-neutral-300 sm:mt-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-10">
        {/* Top Brand Row */}
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <Link to="/" className="group inline-flex items-center gap-3">
            <img
              src={LOGO}
              alt={brandName}
              className="h-9 w-9 rounded-full bg-white object-contain ring-2 ring-red-400/30 transition-transform duration-500 group-hover:rotate-90 group-hover:scale-105"
            />
            <span className="text-3xl font-black tracking-tight text-white">
              <BrandWordmark name={settings.restaurantName} accentClass="text-red-400" />
            </span>
          </Link>

          {settings.storePhone && (
            <p className="text-xs font-medium text-neutral-400">
              Customer Helpline: <span className="font-semibold text-white">{settings.storePhone}</span>
            </p>
          )}
        </div>

        {/* 5-Column Zomato-Style Grid */}
        <StaggerGrid stagger={0.06} className="grid grid-cols-2 gap-6 pb-10 sm:gap-8 sm:pb-12 sm:grid-cols-3 lg:grid-cols-5">
          {renderLinksColumn("FoodNinja", COMPANY_LINKS)}
          {renderLinksColumn("Top Categories", CUISINE_LINKS)}
          {renderLinksColumn("For Customers", CUSTOMER_LINKS)}
          {renderLinksColumn("Learn More", LEARN_MORE_LINKS)}

          <StaggerItem className="col-span-2 sm:col-span-1">
            <h4 className="mb-4 text-[15px] font-semibold tracking-wide text-white">Social Links</h4>
            <div className="flex flex-wrap items-center gap-2.5">
              {SOCIAL_LINKS.map((social) => (
                <m.a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  whileHover={{ y: -2, scale: 1.08 }}
                  whileTap={{ scale: 0.94 }}
                  transition={FN_SPRING_BOUNCY}
                  aria-label={social.label}
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-black transition-colors hover:bg-red-400"
                >
                  {social.svg}
                </m.a>
              ))}
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-1">
              <Link
                to="/menu"
                className="flex items-center gap-2 rounded-lg border border-neutral-700 bg-neutral-950 px-2.5 sm:px-3.5 py-2 transition hover:border-neutral-500"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-red-500/15 text-red-400">
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </span>
                <div className="min-w-0 leading-tight">
                  <span className="block text-[9px] sm:text-[10px] uppercase tracking-wider text-neutral-400">Order Fresh</span>
                  <span className="block truncate text-[11px] sm:text-xs font-bold text-white">300+ Dishes</span>
                </div>
              </Link>

              <Link
                to="/orders"
                className="flex items-center gap-2 rounded-lg border border-neutral-700 bg-neutral-950 px-2.5 sm:px-3.5 py-2 transition hover:border-neutral-500"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-red-500/15 text-red-400">
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                </span>
                <div className="min-w-0 leading-tight">
                  <span className="block text-[9px] sm:text-[10px] uppercase tracking-wider text-neutral-400">Live Status</span>
                  <span className="block truncate text-[11px] sm:text-xs font-bold text-white">Track Order</span>
                </div>
              </Link>
            </div>
          </StaggerItem>
        </StaggerGrid>

        {/* Bottom Legal & Copyright */}
        <RevealSection
          y={12}
          delay={0.06}
          className="border-t border-neutral-800 pt-6 text-xs leading-relaxed text-neutral-500"
        >
          <p>
            By continuing past this page, you agree to our{" "}
            <Link to="/terms" className="text-neutral-400 underline-offset-2 hover:text-white hover:underline">
              Terms of Service
            </Link>
            ,{" "}
            <Link to="/privacy" className="text-neutral-400 underline-offset-2 hover:text-white hover:underline">
              Privacy Policy
            </Link>{" "}
            and Food Safety Standards. All freshly prepared dishes are crafted daily in FSSAI-certified kitchens.
          </p>
          <div className="mt-3 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <p>© {new Date().getFullYear()} {brandName}. All rights reserved.</p>
            <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[11px] text-neutral-500">
              <span className="whitespace-nowrap">FSSAI Lic. No: {settings.fssaiNumber || DEFAULT_STORE_SETTINGS.fssaiNumber}</span>
              <span className="hidden sm:inline" aria-hidden="true">•</span>
              <span className="whitespace-nowrap">GSTIN: {settings.gstinNumber || DEFAULT_STORE_SETTINGS.gstinNumber}</span>
            </p>
          </div>
          {settings.storeAddress && (
            <p className="mt-1.5 text-[11px] text-neutral-600">{settings.storeAddress}</p>
          )}
          <p className="mt-3 inline-flex items-center gap-2 rounded-xl sm:rounded-full border border-neutral-800 bg-neutral-900/80 px-3 py-1.5 text-[11px] font-medium text-neutral-400">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-red-500" />
            <span>Demo Project · Built for portfolio showcase — sample menu, pricing &amp; orders</span>
          </p>
        </RevealSection>
      </div>
    </footer>
  );
};

export default Footer;
