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
    href: "https://linkedin.com",
    label: "LinkedIn",
    svg: (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current">
        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
      </svg>
    ),
  },
  {
    href: "https://instagram.com",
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
    href: "https://youtube.com",
    label: "YouTube",
    svg: (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current">
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.5 12 3.5 12 3.5s-7.505 0-9.377.55a3.016 3.016 0 0 0-2.122 2.136C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.55 9.376.55 9.376.55s7.505 0 9.377-.55a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
      </svg>
    ),
  },
  {
    href: "https://facebook.com",
    label: "Facebook",
    svg: (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current">
        <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z" />
      </svg>
    ),
  },
  {
    href: "https://twitter.com",
    label: "X",
    svg: (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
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
      <div className="mx-auto max-w-6xl px-6 sm:px-10">
        {/* Top Brand Row */}
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <Link to="/" className="group inline-flex items-center gap-3">
            <img
              src={LOGO}
              alt={brandName}
              className="h-9 w-9 rounded-full bg-white object-contain ring-2 ring-emerald-400/30 transition-transform duration-500 group-hover:rotate-90 group-hover:scale-105"
            />
            <span className="text-3xl font-black tracking-tight text-white">
              <BrandWordmark name={settings.restaurantName} accentClass="text-emerald-400" />
            </span>
          </Link>

          {settings.storePhone && (
            <p className="text-xs font-medium text-neutral-400">
              Customer Helpline: <span className="font-semibold text-white">{settings.storePhone}</span>
            </p>
          )}
        </div>

        {/* 5-Column Zomato-Style Grid */}
        <StaggerGrid stagger={0.06} className="grid grid-cols-2 gap-8 pb-12 sm:grid-cols-3 lg:grid-cols-5">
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
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-black transition-colors hover:bg-emerald-400"
                >
                  {social.svg}
                </m.a>
              ))}
            </div>

            <div className="mt-5 space-y-2.5">
              <Link
                to="/menu"
                className="flex items-center gap-2.5 rounded-lg border border-neutral-700 bg-neutral-950 px-3.5 py-2 transition hover:border-neutral-500"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-emerald-500/15 text-emerald-400">
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </span>
                <div className="leading-tight">
                  <span className="block text-[10px] uppercase tracking-wider text-neutral-400">Order Fresh</span>
                  <span className="block text-xs font-bold text-white">Explore 250+ Dishes</span>
                </div>
              </Link>

              <Link
                to="/orders"
                className="flex items-center gap-2.5 rounded-lg border border-neutral-700 bg-neutral-950 px-3.5 py-2 transition hover:border-neutral-500"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-emerald-500/15 text-emerald-400">
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                </span>
                <div className="leading-tight">
                  <span className="block text-[10px] uppercase tracking-wider text-neutral-400">Live Status</span>
                  <span className="block text-xs font-bold text-white">Track Your Order</span>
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
            <p className="font-mono text-[11px] text-neutral-500">
              FSSAI Lic. No: {settings.fssaiNumber || DEFAULT_STORE_SETTINGS.fssaiNumber} • GSTIN:{" "}
              {settings.gstinNumber || DEFAULT_STORE_SETTINGS.gstinNumber}
            </p>
          </div>
          {settings.storeAddress && (
            <p className="mt-1 text-[11px] text-neutral-600">{settings.storeAddress}</p>
          )}
        </RevealSection>
      </div>
    </footer>
  );
};

export default Footer;
