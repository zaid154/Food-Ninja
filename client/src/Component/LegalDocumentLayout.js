import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useStoreSettings } from "./SharedUI";

/**
 * Shared legal & policy document chrome used by Terms and Privacy pages.
 */
const LegalDocumentLayout = ({
  title,
  subtitle,
  badgeText,
  introParagraphs = [],
  sections = [],
  grievance,
  footerPrompt,
  renderSectionContent,
}) => {
  const [settings] = useStoreSettings({
    restaurantName: "Food Ninja",
    storeEmail: "support@foodninja.com",
    storeAddress: "Shop 12, Food Street, Sector 62, Delhi NCR",
  });

  useEffect(() => {
    if (typeof window !== "undefined" && window.scrollTo) {
      window.scrollTo(0, 0);
    }
  }, []);

  const email = settings?.storeEmail || "support@foodninja.com";
  const entityName = settings?.restaurantName || "Food Ninja";
  const address = settings?.storeAddress || "Food Ninja Central Kitchen, Delhi NCR, India";

  return (
    <div className="bg-white min-h-[85vh] pt-4 sm:pt-6 pb-16 text-slate-800">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="pb-5 border-b border-slate-100 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">{title}</h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">{subtitle}</p>
          </div>
          <span className="self-start sm:self-auto rounded-full bg-emerald-50 border border-emerald-200/80 px-3.5 py-1 text-xs font-bold text-emerald-800">
            {badgeText}
          </span>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-[#f8fafc] p-5 sm:p-6 mb-8 text-xs sm:text-sm text-slate-600 leading-relaxed space-y-2">
          {introParagraphs.map((para, idx) => (
            <p key={idx} className={para.bold ? "font-semibold text-slate-800" : undefined}>
              {para.text}
            </p>
          ))}
        </div>

        <div className="space-y-6">
          {sections.map((sec) => (
            <article key={sec.num} className="rounded-2xl border border-slate-100 bg-white p-6 sm:p-7 shadow-xs">
              <div className="flex items-center gap-2.5 mb-3">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#f4faee] text-emerald-800 text-xs font-mono font-bold">
                  {sec.num}
                </span>
                <h2 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">{sec.title}</h2>
              </div>
              <div className="text-xs sm:text-sm text-slate-600 space-y-3 leading-relaxed">
                {renderSectionContent(sec, { email })}
              </div>
            </article>
          ))}

          {grievance && (
            <article className="rounded-2xl border border-emerald-200/80 bg-[#f4faee] p-6 sm:p-7 shadow-xs">
              <div className="flex items-center gap-2.5 mb-3">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-700 text-white text-xs font-mono font-bold">
                  {grievance.num}
                </span>
                <h2 className="text-base sm:text-lg font-black text-emerald-950 tracking-tight">{grievance.title}</h2>
              </div>
              <div className="text-xs sm:text-sm text-emerald-900 space-y-2 leading-relaxed">
                <p>{grievance.lead}</p>
                <div className="mt-3 rounded-xl bg-white p-4 border border-emerald-200 text-xs space-y-1 text-slate-700">
                  <p><strong>{grievance.designationLabel}:</strong> {grievance.designationValue}</p>
                  <p><strong>{grievance.entityLabel}:</strong> {entityName}</p>
                  <p>
                    <strong>Official Email:</strong>{" "}
                    <a href={`mailto:${email}`} className="text-emerald-700 font-bold hover:underline">
                      {email}
                    </a>
                  </p>
                  <p><strong>{grievance.addressLabel}:</strong> {address}</p>
                  <p><strong>{grievance.turnaroundLabel}:</strong> {grievance.turnaroundValue}</p>
                </div>
              </div>
            </article>
          )}
        </div>

        <div className="mt-12 pt-6 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs text-slate-500">
            {footerPrompt}{" "}
            <Link to="/contact" className="text-emerald-700 font-bold hover:underline">
              Help Center
            </Link>
            .
          </p>
          <Link to="/menu" className="rounded-full bg-emerald-700 px-7 py-2.5 text-xs font-bold text-white hover:bg-emerald-800 transition shadow-xs">
            Explore Menu →
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LegalDocumentLayout;
