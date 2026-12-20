import { Link } from "react-router-dom";
import { DEFAULT_STORE_SETTINGS, LOGO } from "../utils/Constants";
import { BrandWordmark, normalizeBrandName } from "../utils/brand";
import { FN_SPRING_BOUNCY, RevealSection, StaggerGrid, StaggerItem, m } from "./MotionPrimitives";
import { useStoreSettings } from "./SharedUI";

const QUICK_LINKS = [
  { to: "/", label: "Home" },
  { to: "/menu", label: "Menu" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

const SUPPORT_LINKS = [
  { to: "/contact", label: "Help Center & Support" },
  { to: "/terms", label: "Terms & Conditions" },
  { to: "/privacy", label: "Privacy Policy" },
];

const SOCIAL_LINKS = [
  {
    href: "https://facebook.com",
    label: "Facebook",
    svg: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current">
        <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z" />
      </svg>
    ),
  },
  {
    href: "https://instagram.com",
    label: "Instagram",
    svg: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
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
      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current">
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.5 12 3.5 12 3.5s-7.505 0-9.377.55a3.016 3.016 0 0 0-2.122 2.136C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.55 9.376.55 9.376.55s7.505 0 9.377-.55a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
      </svg>
    ),
  },
  {
    href: "https://twitter.com",
    label: "X",
    svg: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current">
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

  const renderLinksColumn = (title, links) => (
    <StaggerItem>
      <h4 className="text-sm font-semibold text-white mb-4">{title}</h4>
      <ul className="space-y-2.5 text-xs text-slate-400">
        {links.map((item) => (
          <li key={item.to + item.label}>
            <Link to={item.to} className="inline-block hover:text-emerald-400 hover:translate-x-1 transition-all duration-200">
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </StaggerItem>
  );

  return (
    <footer className="bg-[#111928] text-slate-300 mt-10 sm:mt-12 pt-10 sm:pt-12 pb-8 overflow-hidden">
      <div className="mx-auto max-w-7xl px-6">
        <StaggerGrid stagger={0.08} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-slate-800">
          <StaggerItem>
            <Link to="/" className="inline-flex items-center gap-2.5 group">
              <img src={LOGO} alt={normalizeBrandName(settings.restaurantName)} className="h-10 w-10 rounded-full object-contain bg-white ring-2 ring-emerald-400/30 shadow-xs group-hover:scale-105 group-hover:rotate-90 transition-transform duration-500" />
              <span className="font-black text-xl tracking-tight text-white">
                <BrandWordmark name={settings.restaurantName} accentClass="text-emerald-400" />
              </span>
            </Link>
            <p className="mt-4 text-xs text-slate-400 leading-relaxed max-w-xs">
              Delicious meals crafted with fresh ingredients, delivered hot and fresh directly to your doorstep.
            </p>
            {settings.storePhone && (
              <p className="mt-3 text-xs text-emerald-400 font-semibold">
                Helpline: {settings.storePhone}
              </p>
            )}
          </StaggerItem>

          {renderLinksColumn("Quick Links", QUICK_LINKS)}
          {renderLinksColumn("Support & Legal", SUPPORT_LINKS)}

          <StaggerItem>
            <h4 className="text-sm font-semibold text-white mb-4">Follow Us</h4>
            <div className="flex items-center gap-3 text-slate-400">
              {SOCIAL_LINKS.map((social) => (
                <m.a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  whileHover={{ y: -3, scale: 1.1 }}
                  whileTap={{ scale: 0.92 }}
                  transition={FN_SPRING_BOUNCY}
                  aria-label={social.label}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-800 hover:bg-emerald-700 hover:text-white transition-colors"
                >
                  {social.svg}
                </m.a>
              ))}
            </div>
          </StaggerItem>
        </StaggerGrid>

        <RevealSection y={14} delay={0.08} className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 text-[11px] text-slate-500">
          <div>
            <p>© {new Date().getFullYear()} {normalizeBrandName(settings.restaurantName)}. All rights reserved.</p>
            <p className="text-[10px] text-slate-400 mt-1 font-mono">
              FSSAI Lic. No: {settings.fssaiNumber || DEFAULT_STORE_SETTINGS.fssaiNumber} • GSTIN: {settings.gstinNumber || DEFAULT_STORE_SETTINGS.gstinNumber}
            </p>
          </div>
          <div className="text-center sm:text-right">
            <p className="font-medium text-slate-400">Good Food • Happy People</p>
            {settings.storeAddress && (
              <p className="text-[10px] text-slate-500 mt-0.5">{settings.storeAddress}</p>
            )}
          </div>
        </RevealSection>
      </div>
    </footer>
  );
};

export default Footer;
