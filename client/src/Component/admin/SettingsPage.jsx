import { useState, useEffect } from "react";
import { useOutletContext } from "react-router-dom";
import { API_BASE_URL, DEFAULT_STORE_SETTINGS } from "../../utils/Constants";
import { authFetch } from "../../utils/authClient";
import { getKitchenHoursClosedNotice, getStoreCurrentMinutes } from "../../utils/storeNotices";
import { calculateOrderPricing } from "../../utils/orderPricing";
import { useAppDialog } from "../AppDialog";
import SettingsLivePreview from "./SettingsLivePreview";

const INPUT_CLASS =
  "w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-emerald-500";

const QUICK_PAUSE_NOTICES = [
  "Heavy Kitchen Rush — Resuming soon",
  "Temporary Kitchen Maintenance",
  "Special Event / Private Catering",
];

// Sample two-item order shown inside the invoice/KOT live preview modal.
const PREVIEW_ITEMS = [
  { name: "Butter Chicken", portionSize: "Full Plate", quantity: 1, price: 850 },
  { name: "Paneer Tikka Masala", portionSize: "Half Plate", quantity: 2, price: 320 },
];

const normalizeSettings = (s = {}) => ({
  restaurantName: String(s.restaurantName ?? DEFAULT_STORE_SETTINGS.restaurantName).trim(),
  fssaiNumber: String(s.fssaiNumber ?? "").trim(),
  gstinNumber: String(s.gstinNumber ?? "").trim(),
  storePhone: String(s.storePhone ?? "").trim(),
  storeEmail: String(s.storeEmail ?? "").trim(),
  storeAddress: String(s.storeAddress ?? "").trim(),
  deliveryFee: Number(s.deliveryFee ?? DEFAULT_STORE_SETTINGS.deliveryFee),
  freeDeliveryThreshold: Number(s.freeDeliveryThreshold ?? DEFAULT_STORE_SETTINGS.freeDeliveryThreshold),
  packagingFee: Number(s.packagingFee ?? DEFAULT_STORE_SETTINGS.packagingFee),
  taxRate: Number(s.taxRate ?? DEFAULT_STORE_SETTINGS.taxRate),
  minOrderValue: Number(s.minOrderValue ?? DEFAULT_STORE_SETTINGS.minOrderValue),
  restaurantOpen: s.restaurantOpen !== false,
  announcement: String(s.announcement ?? "").trim(),
  openingTime: String(s.openingTime || DEFAULT_STORE_SETTINGS.openingTime),
  closingTime: String(s.closingTime || DEFAULT_STORE_SETTINGS.closingTime),
  operatingHoursText: String(s.operatingHoursText || DEFAULT_STORE_SETTINGS.operatingHoursText).trim(),
  closedNoticeMessage: String(s.closedNoticeMessage ?? "").trim(),
  autoScheduleEnabled: s.autoScheduleEnabled !== false,
});

const formatTime12h = (t24) => {
  if (!t24) return "";
  const [rawH, rawM = "00"] = t24.split(":");
  const hour = parseInt(rawH, 10);
  return `${hour % 12 || 12}:${rawM} ${hour >= 12 ? "PM" : "AM"}`;
};

const toMinutes = (time) => {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time || "")) return null;
  return Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
};

// Mirrors the backend daytime/overnight schedule check for live preview.
const isWithinSchedule = (openStr, closeStr) => {
  const open = toMinutes(openStr);
  const close = toMinutes(closeStr);
  if (open === null || close === null || open === close) return true;
  const now = getStoreCurrentMinutes();
  return close > open ? now >= open && now < close : now >= open || now < close;
};

const Field = ({ label, hint, className = "", children }) => (
  <div className={className}>
    <label className="mb-1 block font-bold text-slate-700">{label}</label>
    {children}
    {hint && <span className="mt-0.5 block text-[10px] text-slate-400">{hint}</span>}
  </div>
);

const TimeInput = ({ label, value = "06:00", onChange }) => (
  <label className="block">
    <span className="mb-1 block text-[10px] font-semibold text-slate-500">{label}</span>
    <input
      type="time"
      value={value}
      onChange={(e) => {
        if (e.target.value) onChange(e.target.value);
      }}
      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-800 outline-none focus:border-emerald-500 focus:bg-white"
    />
  </label>
);

const AdminSettingsPage = (props) => {
  const context = useOutletContext() || {};
  const { alert: showDialog } = useAppDialog();
  const showToast = props.showToast || context.showToast || showDialog;

  const [settings, setSettings] = useState({ ...DEFAULT_STORE_SETTINGS });
  const [savedSettings, setSavedSettings] = useState({ ...DEFAULT_STORE_SETTINGS });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [previewMode, setPreviewMode] = useState("customer");
  const [previewOpen, setPreviewOpen] = useState(false);

  const isDirty =
    JSON.stringify(normalizeSettings(settings)) !== JSON.stringify(normalizeSettings(savedSettings));
  const setField = (key, value) => setSettings((prev) => ({ ...prev, [key]: value }));

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const res = await fetch(`${API_BASE_URL}/settings`);
        const data = await res.json();
        if (data.settings) {
          const loaded = normalizeSettings(data.settings);
          setSettings(loaded);
          setSavedSettings(loaded);
        }
      } catch {
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSave = async (e) => {
    e?.preventDefault();
    try {
      setSaving(true);
      const res = await authFetch(`${API_BASE_URL}/settings`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (!res.ok) {
        showDialog(data.message || "Failed to save settings.", {
          title: "Could not save settings",
          variant: "error",
        });
        return;
      }

      showToast("All settings & legal details saved successfully!");
      const saved = normalizeSettings(data.settings || settings);
      setSettings(saved);
      setSavedSettings(saved);
      window.dispatchEvent(new CustomEvent("store_settings_updated", { detail: data.settings }));
    } catch {
      showDialog("Could not connect to the server. Please try again.", {
        title: "Connection error",
        variant: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  const updateHours = (newOpen, newClose) => {
    const open = newOpen ?? settings.openingTime ?? "06:00";
    const close = newClose ?? settings.closingTime ?? "20:00";
    setSettings((prev) => ({
      ...prev,
      openingTime: open,
      closingTime: close,
      operatingHoursText: `${formatTime12h(open)} – ${formatTime12h(close)}`,
    }));
  };

  const sampleQty = PREVIEW_ITEMS.reduce((sum, item) => sum + item.quantity, 0);
  const sampleSubtotal = PREVIEW_ITEMS.reduce((sum, item) => sum + item.quantity * item.price, 0);
  const previewPricing = calculateOrderPricing({ subtotal: sampleSubtotal, settings });
  const previewDate = new Date().toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const withinHours = isWithinSchedule(settings.openingTime, settings.closingTime);
  const isPreviewOpen =
    settings.restaurantOpen !== false && (settings.autoScheduleEnabled === false || withinHours);
  const bannerText =
    settings.closedNoticeMessage?.trim() ||
    (!withinHours
      ? getKitchenHoursClosedNotice(settings.operatingHoursText)
      : "Orders temporarily paused by kitchen. We'll be back shortly!");

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-col justify-between gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-black text-slate-900">Store & Legal Settings</h1>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold transition ${
                isDirty
                  ? "border-amber-200 bg-amber-50 text-amber-700"
                  : "border-emerald-200 bg-emerald-50 text-emerald-700"
              }`}
            >
              {isDirty ? "Unsaved changes" : "All changes saved"}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            Configure dynamic statutory compliance, restaurant branding, taxes, fees, and operational status
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition hover:border-emerald-300 hover:text-emerald-800"
          >
            <svg className="h-3.5 w-3.5 text-emerald-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 3h16v18l-3-2-3 2-3-2-3 2-4-2z" />
              <path d="M8 8h8M8 12h8M8 16h4" />
            </svg>
            Bill Preview
          </button>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${
              isPreviewOpen
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-rose-200 bg-rose-50 text-rose-800"
            }`}
          >
            <span className={`h-2 w-2 rounded-full ${isPreviewOpen ? "bg-emerald-600" : "bg-rose-600"}`} />
            {isPreviewOpen ? "Open for Orders" : "Store Closed"}
          </span>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving || loading || !isDirty}
            className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? (
              <span>Saving...</span>
            ) : (
              <>
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                <span>Save Settings</span>
              </>
            )}
          </button>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-5">
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-sm font-bold text-slate-900">Restaurant Brand & Compliance</h2>
            <p className="mt-0.5 text-xs text-slate-400">Printed live on customer invoices, KOT slips, and website footer</p>
          </div>

          <div className="grid gap-3.5 text-xs sm:grid-cols-2">
            <Field label="Restaurant / Brand Name *">
              <input
                type="text"
                required
                value={settings.restaurantName}
                onChange={(e) => setField("restaurantName", e.target.value)}
                placeholder="e.g. Food Ninja"
                className={`${INPUT_CLASS} font-semibold`}
              />
            </Field>

            <Field label="FSSAI License Number (14 digits) *" hint="Printed on bill slips and footer">
              <input
                type="text"
                maxLength={14}
                value={settings.fssaiNumber}
                onChange={(e) => setField("fssaiNumber", e.target.value)}
                placeholder="e.g. 10020011000123"
                className={`${INPUT_CLASS} font-mono`}
              />
            </Field>

            <Field label="GSTIN Number (15 characters) *" hint="Mandatory for GST compliant tax invoicing">
              <input
                type="text"
                maxLength={15}
                value={settings.gstinNumber}
                onChange={(e) => setField("gstinNumber", e.target.value.toUpperCase())}
                placeholder="e.g. 07AAAAF1234A1Z5"
                className={`${INPUT_CLASS} font-mono uppercase`}
              />
            </Field>

            <Field label="Customer Support Phone">
              <input
                type="text"
                value={settings.storePhone}
                onChange={(e) => setField("storePhone", e.target.value)}
                placeholder="e.g. +91 98765 43210"
                className={INPUT_CLASS}
              />
            </Field>

            <Field label="Support Email Address">
              <input
                type="email"
                value={settings.storeEmail}
                onChange={(e) => setField("storeEmail", e.target.value)}
                placeholder="e.g. support@foodninja.com"
                className={INPUT_CLASS}
              />
            </Field>

            <Field label="Kitchen / Outlet Address" className="sm:col-span-2">
              <textarea
                rows={2}
                value={settings.storeAddress}
                onChange={(e) => setField("storeAddress", e.target.value)}
                placeholder="e.g. Shop 12, Food Street, Sector 62, Delhi NCR"
                className={`${INPUT_CLASS} resize-none`}
              />
            </Field>
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-sm font-bold text-slate-900">Fees, Thresholds & Taxes</h2>
            <p className="mt-0.5 text-xs text-slate-400">Applied automatically during cart checkout calculations</p>
          </div>

          <div className="grid gap-3.5 text-xs sm:grid-cols-2">
            {[
              ["deliveryFee", "Standard Delivery Fee (₹) *", "Default delivery fee charged on orders"],
              ["freeDeliveryThreshold", "Free Delivery Threshold (₹) *", "Orders above this cart value get free delivery (₹0)"],
              ["packagingFee", "Packaging / Handling Fee (₹) *", "Container & spill-proof packaging charge"],
              ["taxRate", "Govt. Tax / GST Rate (%) *", "Standard restaurant service tax (typically 5%)", 28],
            ].map(([key, label, hint, max]) => (
              <Field key={key} label={label} hint={hint}>
                <input
                  type="number"
                  required
                  min="0"
                  max={max}
                  value={settings[key]}
                  onChange={(e) => setField(key, Number(e.target.value))}
                  className={`${INPUT_CLASS} font-mono`}
                />
              </Field>
            ))}
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-sm font-bold text-slate-900">Store Operations & Announcement Banner</h2>
            <p className="mt-0.5 text-xs text-slate-400">Control live order intake, kitchen schedule, and storefront announcements</p>
          </div>

          <div className="grid grid-cols-1 gap-5 text-xs lg:grid-cols-2">
            <div className="space-y-4">
              <div>
                <span className="mb-1.5 block font-bold text-slate-700">Manual Store Status</span>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setField("restaurantOpen", true)}
                    className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 py-2 font-bold transition ${
                      settings.restaurantOpen
                        ? "border-emerald-600 bg-emerald-50 text-emerald-800 ring-2 ring-emerald-500/20"
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <span className="h-2 w-2 rounded-full bg-emerald-600" />
                    <span>Open for Orders</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setField("restaurantOpen", false)}
                    className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 py-2 font-bold transition ${
                      !settings.restaurantOpen
                        ? "border-rose-600 bg-rose-50 text-rose-800 ring-2 ring-rose-500/20"
                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <span className="h-2 w-2 rounded-full bg-rose-600" />
                    <span>Closed (Pause)</span>
                  </button>
                </div>
                <p className="mt-1 text-[10px] text-slate-400">
                  Open clears the manual pause. If auto-close is enabled, orders still stop outside kitchen hours.
                </p>
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between">
                  <span className="font-bold text-slate-700">Kitchen Operating Hours</span>
                  <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                    {settings.operatingHoursText || "6:00 AM – 8:00 PM"}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <TimeInput
                    label="Opening Time"
                    value={settings.openingTime || "06:00"}
                    onChange={(value) => updateHours(value, undefined)}
                  />
                  <TimeInput
                    label="Closing Time"
                    value={settings.closingTime || "20:00"}
                    onChange={(value) => updateHours(undefined, value)}
                  />
                </div>
                <label className="mt-2 flex cursor-pointer select-none items-center gap-2">
                  <input
                    type="checkbox"
                    checked={settings.autoScheduleEnabled !== false}
                    onChange={(e) => setField("autoScheduleEnabled", e.target.checked)}
                    className="h-3.5 w-3.5 cursor-pointer rounded border-slate-300 text-emerald-600 accent-emerald-600"
                  />
                  <span className="text-[11px] font-semibold text-slate-700">
                    Auto-close outside kitchen hours
                  </span>
                </label>
                <span className="mt-0.5 block text-[10px] text-slate-400">
                  When enabled, orders are automatically blocked before opening time and after closing time
                </span>
              </div>

              {!isPreviewOpen && (
                <div className="space-y-2 rounded-xl border border-rose-200 bg-rose-50 p-3">
                  <label className="block text-xs font-bold text-rose-900">
                    Custom Pause / Closed Notice <span className="font-normal text-slate-400">(Optional)</span>
                  </label>
                  <textarea
                    rows={2}
                    value={settings.closedNoticeMessage || ""}
                    onChange={(e) => setField("closedNoticeMessage", e.target.value)}
                    placeholder="Leave empty for default notice, or type a custom reason..."
                    className="w-full resize-none rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs outline-none focus:border-rose-400"
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_PAUSE_NOTICES.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => setField("closedNoticeMessage", chip)}
                        className="cursor-pointer rounded-full border border-rose-200 bg-rose-100 px-2 py-0.5 text-[10px] font-semibold text-rose-700 transition hover:bg-rose-200"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                  <span className="block text-[10px] text-slate-400">
                    Shown on the storefront header, cart, and checkout whenever the store is closed
                  </span>
                </div>
              )}
            </div>

            <div className="space-y-4">
              <Field
                label="Minimum Order Value (₹) *"
                hint="Checkout is blocked if total is below this amount"
              >
                <input
                  type="number"
                  required
                  min="0"
                  value={settings.minOrderValue}
                  onChange={(e) => setField("minOrderValue", Number(e.target.value))}
                  className={`${INPUT_CLASS} font-mono`}
                />
              </Field>

              <Field
                label="Storefront Announcement Banner"
                hint="Broadcasted across customer store top notice bar"
              >
                <textarea
                  rows={2}
                  value={settings.announcement}
                  onChange={(e) => setField("announcement", e.target.value)}
                  placeholder="e.g. Free delivery on orders above ₹499! Enjoy freshly cooked authentic meals."
                  className={`${INPUT_CLASS} resize-none`}
                />
              </Field>

              <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                    Storefront Notice Live Preview
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      isPreviewOpen ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"
                    }`}
                  >
                    {isPreviewOpen ? "Active Banner" : "Closed Notice"}
                  </span>
                </div>
                <div
                  className={`rounded-lg p-2.5 text-xs font-semibold text-white ${
                    isPreviewOpen ? "bg-emerald-700" : "bg-rose-600"
                  }`}
                >
                  <p className="line-clamp-2">
                    {isPreviewOpen ? settings.announcement || "No announcement set" : bannerText}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <button type="submit" className="hidden" aria-hidden="true" tabIndex={-1} />
      </form>

      <SettingsLivePreview
        isOpen={previewOpen}
        onClose={() => setPreviewOpen(false)}
        mode={previewMode}
        onModeChange={setPreviewMode}
        settings={settings}
        isPreviewOpen={isPreviewOpen}
        previewDate={previewDate}
        previewItems={PREVIEW_ITEMS}
        previewQuantity={sampleQty}
        previewSubtotal={sampleSubtotal}
        previewDelivery={previewPricing.deliveryFee}
        previewPackagingFee={previewPricing.packagingFee}
        previewTax={previewPricing.taxes}
        previewPricing={previewPricing}
        previewGrandTotal={previewPricing.grandTotal}
        previewBannerText={bannerText}
      />
    </div>
  );
};

export default AdminSettingsPage;
