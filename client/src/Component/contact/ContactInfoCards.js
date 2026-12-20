import { DEFAULT_STORE_SETTINGS } from "../../utils/Constants";
import { FN_EASE, m } from "../MotionPrimitives";
import { SafeLink } from "../SharedUI";

const ContactInfoRow = ({ icon, title, action, children }) => (
  <div className="flex items-start gap-3">
    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-700">
      {icon}
    </span>
    <div className="min-w-0 flex-1">
      {action ? (
        <div className="flex items-center justify-between gap-2">
          <strong className="text-slate-900 font-bold">{title}</strong>
          {action}
        </div>
      ) : (
        <strong className="text-slate-900 font-bold block">{title}</strong>
      )}
      {children}
    </div>
  </div>
);

const CopyButton = ({ copied, label, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={`Copy ${label}`}
    className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-semibold transition cursor-pointer shrink-0 ${
      copied
        ? "border-emerald-300 bg-emerald-50 text-emerald-800"
        : "border-slate-200 bg-white text-slate-500 hover:border-emerald-300 hover:text-emerald-700"
    }`}
  >
    <span>{copied ? "Copied" : "Copy"}</span>
  </button>
);

const ContactInfoCards = ({ brandName, storeSettings, supportPhone, supportEmail, copiedField, onCopy, profile }) => (
  <div className="lg:col-span-5 flex flex-col justify-between gap-5">
    <m.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.12, ease: FN_EASE }}
      className="flex-1 rounded-2xl border border-slate-200/80 bg-[#f8fafc] p-6 shadow-sm shadow-slate-900/[0.02]"
    >
      <div className="flex items-center gap-2.5 mb-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-700 text-white text-xs font-black shadow-2xs">
          FN
        </span>
        <div>
          <h3 className="text-sm font-black text-slate-900">{brandName} Restaurant &amp; Kitchen</h3>
          <p className="text-[11px] text-slate-400">Direct Restaurant Food Delivery</p>
        </div>
      </div>

      <div className="mt-4 space-y-3.5 text-xs text-slate-600 border-t border-slate-200/70 pt-4">
        <ContactInfoRow
          title="Kitchen & Outlet Address"
          icon={
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 1 1 18 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
          }
        >
          <span className="text-slate-500 leading-relaxed">
            {storeSettings.storeAddress || DEFAULT_STORE_SETTINGS.storeAddress}
          </span>
        </ContactInfoRow>

        <ContactInfoRow
          title="Kitchen & Helpline Phone"
          icon={
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
            </svg>
          }
          action={<CopyButton copied={copiedField === "phone"} label="phone number" onClick={() => onCopy("phone", supportPhone, "Helpline Number")} />}
        >
          <a href={`tel:${supportPhone.replace(/\s/g, "")}`} className="text-emerald-700 font-semibold hover:underline inline-block mt-0.5">
            {supportPhone}
          </a>
          <span className="text-[10px] text-slate-400 block mt-0.5">
            Kitchen Hours: Mon–Sun, {storeSettings.operatingHoursText || DEFAULT_STORE_SETTINGS.operatingHoursText}
          </span>
        </ContactInfoRow>

        <ContactInfoRow
          title="Customer Support Email"
          icon={
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="2" y="4" width="20" height="16" rx="2" />
              <path strokeLinecap="round" strokeLinejoin="round" d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
            </svg>
          }
          action={<CopyButton copied={copiedField === "email"} label="support email" onClick={() => onCopy("email", supportEmail, "Support Email")} />}
        >
          <a href={`mailto:${supportEmail}`} className="text-emerald-700 font-semibold hover:underline inline-block mt-0.5 break-all">
            {supportEmail}
          </a>
        </ContactInfoRow>

        <ContactInfoRow
          title="Food Safety & Compliance"
          icon={
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="m9 12 2 2 4-4" />
            </svg>
          }
        >
          <span className="text-slate-500 font-mono text-[11px] leading-relaxed block mt-0.5">
            FSSAI Lic. No. {storeSettings.fssaiNumber || DEFAULT_STORE_SETTINGS.fssaiNumber} • GSTIN: {storeSettings.gstinNumber || DEFAULT_STORE_SETTINGS.gstinNumber}
          </span>
        </ContactInfoRow>
      </div>

      {profile && (
        <div className="mt-5 pt-4 border-t border-slate-200/70 flex items-center gap-3">
          <img src={profile.avatar_url} alt={profile.name || "Mohd Zaid"} className="h-10 w-10 rounded-full object-cover border-2 border-emerald-500 shadow-2xs" />
          <div className="text-xs min-w-0">
            <p className="font-bold text-slate-900 truncate">{profile.name || "Mohd Zaid"}</p>
            <a href={profile.html_url || "https://github.com/zaid154"} target="_blank" rel="noreferrer" className="text-[11px] font-semibold text-emerald-700 hover:underline inline-flex items-center gap-1">
              <span>Engineering Lead • github.com/zaid154</span>
            </a>
          </div>
        </div>
      )}
    </m.div>

    <m.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.18, ease: FN_EASE }}
      className="rounded-2xl border border-slate-200/80 bg-[#f8fafc] p-5 shadow-sm shadow-slate-900/[0.02] space-y-2.5"
    >
      <h4 className="text-xs font-black uppercase tracking-wider text-slate-500 mb-1">Legal &amp; Compliance Documents</h4>
      {[
        { to: "/terms", label: "Terms & Conditions of Service" },
        { to: "/privacy", label: "Privacy & Data Protection Policy" },
      ].map((doc) => (
        <SafeLink
          key={doc.to}
          to={doc.to}
          className="group flex items-center justify-between p-3 rounded-xl bg-white border border-slate-200/80 shadow-2xs hover:border-emerald-400 hover:bg-emerald-50/35 hover:shadow-xs active:scale-[0.99] transition-all duration-200 text-xs font-bold text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
        >
          <span className="flex items-center gap-2.5">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-100 transition-colors duration-200 group-hover:bg-emerald-600 group-hover:text-white group-hover:border-emerald-600">
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
              </svg>
            </span>
            <span className="group-hover:text-emerald-950 transition-colors duration-200">{doc.label}</span>
          </span>
          <svg viewBox="0 0 24 24" className="h-4 w-4 text-emerald-700 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transform-none" fill="none" stroke="currentColor" strokeWidth="2.3" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-6 6 6-6 6" />
          </svg>
        </SafeLink>
      ))}
    </m.div>
  </div>
);

export default ContactInfoCards;
