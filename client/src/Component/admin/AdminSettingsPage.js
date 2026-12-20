import { useState, useEffect } from "react";
import { useOutletContext } from "react-router-dom";
import { API_BASE_URL, DEFAULT_STORE_SETTINGS } from "../../utils/Constants";
import { authFetch } from "../../utils/authClient";
import { getKitchenHoursClosedNotice, getStoreCurrentMinutes } from "../../utils/storeNotices";
import { calculateOrderPricing } from "../../utils/orderPricing";
import { useAppDialog } from "../AppDialog";
import SettingsLivePreview from "./SettingsLivePreview";

const initialSettings = { ...DEFAULT_STORE_SETTINGS };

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

const OperatingTimePicker = ({ label, value = "06:00", onChange }) => (
  <label className="block">
    <span className="block text-[10px] text-slate-500 font-semibold mb-1">{label}</span>
    <input
      type="time"
      value={value}
      onChange={(e) => {
        if (e.target.value) onChange(e.target.value);
      }}
      className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 font-mono text-xs text-slate-800 outline-none focus:bg-white focus:border-emerald-500"
    />
  </label>
);

const AdminSettingsPage = (props) => {
  const context = useOutletContext() || {};
  const { alert: showDialog } = useAppDialog();
  const showToast = props.showToast || context.showToast || showDialog;

  const [settings, setSettings] = useState(initialSettings);
  const [savedSettings, setSavedSettings] = useState(initialSettings);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [billPreviewMode, setBillPreviewMode] = useState("customer");
  const [isBillPreviewOpen, setIsBillPreviewOpen] = useState(false);

  const hasUnsavedChanges = JSON.stringify(normalizeSettings(settings)) !== JSON.stringify(normalizeSettings(savedSettings));

  const fetchSettings = async () => {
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
      // Keep default settings if fetch fails
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSave = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    try {
      setSaving(true);
      const res = await authFetch(`${API_BASE_URL}/settings`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (res.ok) {
        showToast("All settings & legal details saved successfully!");
        const saved = normalizeSettings(data.settings || settings);
        setSettings(saved);
        setSavedSettings(saved);
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("store_settings_updated", { detail: data.settings }));
        }
      } else {
        showDialog(data.message || "Failed to save settings.", { title: "Could not save settings", variant: "error" });
      }
    } catch {
      showDialog("Could not connect to the server. Please try again.", { title: "Connection error", variant: "error" });
    } finally {
      setSaving(false);
    }
  };

  const formatTime12h = (t24) => {
    if (!t24) return "";
    const parts = t24.split(":");
    const h = parseInt(parts[0], 10);
    const m = parts[1] || "00";
    const ampm = h >= 12 ? "PM" : "AM";
    const h12 = h % 12 || 12;
    return `${h12}:${m} ${ampm}`;
  };

  const updateHours = (newOpen, newClose) => {
    const o = newOpen !== undefined ? newOpen : (settings.openingTime || "06:00");
    const c = newClose !== undefined ? newClose : (settings.closingTime || "20:00");
    const text = `${formatTime12h(o)} – ${formatTime12h(c)}`;
    setSettings((prev) => ({
      ...prev,
      openingTime: o,
      closingTime: c,
      operatingHoursText: text,
    }));
  };

  // Sample bill used to preview how the saved settings print on a two-item order.
  const previewItems = [
    { name: "Butter Chicken", portionSize: "Full Plate", quantity: 1, price: 850 },
    { name: "Paneer Tikka Masala", portionSize: "Half Plate", quantity: 2, price: 320 },
  ];
  const previewQuantity = previewItems.reduce((sum, item) => sum + item.quantity, 0);
  const previewDate = new Date().toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
  const previewSubtotal = previewItems.reduce((sum, item) => sum + item.quantity * item.price, 0);
  const previewPricing = calculateOrderPricing({ subtotal: previewSubtotal, settings });
  const { taxes: previewTax, packagingFee: previewPackagingFee, deliveryFee: previewDelivery, grandTotal: previewGrandTotal } = previewPricing;

  // Mirror the server's daytime and overnight schedule calculation for a live preview.
  const openingMinutes = /^([01]\d|2[0-3]):[0-5]\d$/.test(settings.openingTime || "")
    ? Number(settings.openingTime.slice(0, 2)) * 60 + Number(settings.openingTime.slice(3)) : null;
  const closingMinutes = /^([01]\d|2[0-3]):[0-5]\d$/.test(settings.closingTime || "")
    ? Number(settings.closingTime.slice(0, 2)) * 60 + Number(settings.closingTime.slice(3)) : null;
  const currentMinutes = getStoreCurrentMinutes();
  const isWithinHours = openingMinutes === null || closingMinutes === null || openingMinutes === closingMinutes
    ? true
    : closingMinutes > openingMinutes
      ? currentMinutes >= openingMinutes && currentMinutes < closingMinutes
      : currentMinutes >= openingMinutes || currentMinutes < closingMinutes;
  const isPreviewOpen = settings.restaurantOpen !== false && (settings.autoScheduleEnabled === false || isWithinHours);
  const showClosedNoticeEditor = !isPreviewOpen;
  const previewBannerText = settings.closedNoticeMessage?.trim()
    || (!isWithinHours
      ? getKitchenHoursClosedNotice(settings.operatingHoursText)
      : "Orders temporarily paused by kitchen. We'll be back shortly!");

  return (
    <div className="space-y-6 w-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-xl font-black tracking-tight text-slate-900">
              Store & Legal Settings
            </h1>
            <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold border transition ${
              hasUnsavedChanges
                ? "border-amber-200 bg-amber-50 text-amber-700"
                : "border-emerald-200 bg-emerald-50 text-emerald-700"
            }`}>
              {hasUnsavedChanges ? "Unsaved changes" : "All changes saved"}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Configure dynamic statutory compliance, restaurant branding, taxes, fees, and operational status
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto flex-wrap">
          <button
            type="button"
            onClick={() => setIsBillPreviewOpen(true)}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 shadow-xs transition hover:border-emerald-300 hover:text-emerald-800"
          >
            <svg className="h-3.5 w-3.5 text-emerald-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 3h16v18l-3-2-3 2-3-2-3 2-4-2z" /><path d="M8 8h8M8 12h8M8 16h4" /></svg>
            Bill Preview
          </button>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold border ${
              isPreviewOpen
                ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                : "bg-rose-50 text-rose-800 border-rose-200"
            }`}
          >
            <span className={`h-2 w-2 rounded-full ${isPreviewOpen ? "bg-emerald-600 animate-pulse" : "bg-rose-600"}`} />
            {isPreviewOpen ? "Open for Orders" : "Store Closed"}
          </span>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving || loading || !hasUnsavedChanges}
            className="flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-2 text-xs font-bold text-white shadow-xs transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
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

      <div className="space-y-6">
        <form onSubmit={handleSave} className="space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-2xs space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h2 className="font-bold text-slate-900 text-sm">Restaurant Brand & Compliance</h2>
              <p className="text-xs text-slate-400 mt-0.5">Printed live on customer invoices, KOT slips, and website footer</p>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Restaurant / Brand Name *</label>
                <input
                  type="text"
                  required
                  value={settings.restaurantName}
                  onChange={(e) => setSettings({ ...settings, restaurantName: e.target.value })}
                  placeholder="e.g. Food Ninja"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-emerald-500 font-semibold"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">FSSAI License Number (14 digits) *</label>
                <input
                  type="text"
                  maxLength={14}
                  value={settings.fssaiNumber}
                  onChange={(e) => setSettings({ ...settings, fssaiNumber: e.target.value })}
                  placeholder="e.g. 10020011000123"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-emerald-500 font-mono"
                />
                <span className="text-[10px] text-slate-400">Printed on bill slips and footer</span>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">GSTIN Number (15 characters) *</label>
                <input
                  type="text"
                  maxLength={15}
                  value={settings.gstinNumber}
                  onChange={(e) => setSettings({ ...settings, gstinNumber: e.target.value.toUpperCase() })}
                  placeholder="e.g. 07AAAAF1234A1Z5"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-emerald-500 font-mono uppercase"
                />
                <span className="text-[10px] text-slate-400">Mandatory for GST compliant tax invoicing</span>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Customer Support Phone</label>
                <input
                  type="text"
                  value={settings.storePhone}
                  onChange={(e) => setSettings({ ...settings, storePhone: e.target.value })}
                  placeholder="e.g. +91 98765 43210"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Support Email Address</label>
                <input
                  type="email"
                  value={settings.storeEmail}
                  onChange={(e) => setSettings({ ...settings, storeEmail: e.target.value })}
                  placeholder="e.g. support@foodninja.com"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-emerald-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-bold text-slate-700 mb-1">Kitchen / Outlet Address</label>
                <textarea
                  rows={2}
                  value={settings.storeAddress}
                  onChange={(e) => setSettings({ ...settings, storeAddress: e.target.value })}
                  placeholder="e.g. Shop 12, Food Street, Sector 62, Delhi NCR"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-emerald-500 resize-none"
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-2xs space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h2 className="font-bold text-slate-900 text-sm">Fees, Thresholds & Taxes</h2>
              <p className="text-xs text-slate-400 mt-0.5">Applied automatically during cart checkout calculations</p>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Standard Delivery Fee (₹) *</label>
                <input
                  type="number"
                  required
                  min="0"
                  value={settings.deliveryFee}
                  onChange={(e) => setSettings({ ...settings, deliveryFee: Number(e.target.value) })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-emerald-500 font-mono"
                />
                <span className="text-[10px] text-slate-400">Default delivery fee charged on orders</span>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Free Delivery Threshold (₹) *</label>
                <input
                  type="number"
                  required
                  min="0"
                  value={settings.freeDeliveryThreshold}
                  onChange={(e) => setSettings({ ...settings, freeDeliveryThreshold: Number(e.target.value) })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-emerald-500 font-mono"
                />
                <span className="text-[10px] text-slate-400">Orders above this cart value get free delivery (₹0)</span>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Packaging / Handling Fee (₹) *</label>
                <input
                  type="number"
                  required
                  min="0"
                  value={settings.packagingFee}
                  onChange={(e) => setSettings({ ...settings, packagingFee: Number(e.target.value) })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-emerald-500 font-mono"
                />
                <span className="text-[10px] text-slate-400">Container & spill-proof packaging charge</span>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Govt. Tax / GST Rate (%) *</label>
                <input
                  type="number"
                  required
                  min="0"
                  max="28"
                  value={settings.taxRate}
                  onChange={(e) => setSettings({ ...settings, taxRate: Number(e.target.value) })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-emerald-500 font-mono"
                />
                <span className="text-[10px] text-slate-400">Standard restaurant service tax (typically 5%)</span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-2xs space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h2 className="font-bold text-slate-900 text-sm">Store Operations & Announcement Banner</h2>
              <p className="text-xs text-slate-400 mt-0.5">Control live order intake, kitchen schedule, and storefront announcements</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 text-xs">
              {/* Left Column: Store Status & Operating Schedule */}
              <div className="space-y-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1.5">Manual Store Status</label>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setSettings({ ...settings, restaurantOpen: true })}
                      className={`rounded-xl border py-2 px-3 font-bold transition flex items-center justify-center gap-2 cursor-pointer ${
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
                      onClick={() => setSettings({ ...settings, restaurantOpen: false })}
                      className={`rounded-xl border py-2 px-3 font-bold transition flex items-center justify-center gap-2 cursor-pointer ${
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
                  <div className="flex items-center justify-between mb-1">
                    <label className="block font-bold text-slate-700">Kitchen Operating Hours</label>
                    <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                      {settings.operatingHoursText || "6:00 AM – 8:00 PM"}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <OperatingTimePicker
                      label="Opening Time"
                      value={settings.openingTime || "06:00"}
                      onChange={(value) => updateHours(value, undefined)}
                    />
                    <OperatingTimePicker
                      label="Closing Time"
                      value={settings.closingTime || "20:00"}
                      onChange={(value) => updateHours(undefined, value)}
                    />
                  </div>
                  <label className="flex items-center gap-2 mt-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={settings.autoScheduleEnabled !== false}
                      onChange={(e) => setSettings({ ...settings, autoScheduleEnabled: e.target.checked })}
                      className="h-3.5 w-3.5 rounded border-slate-300 text-emerald-600 accent-emerald-600 cursor-pointer"
                    />
                    <span className="text-[11px] font-semibold text-slate-700">
                      Auto-close outside kitchen hours
                    </span>
                  </label>
                  <span className="text-[10px] text-slate-400 block mt-0.5">
                    When enabled, orders are automatically blocked before opening time and after closing time
                  </span>
                </div>

                {showClosedNoticeEditor && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50/40 p-3 space-y-2">
                    <label className="block font-bold text-rose-900 text-xs">Custom Pause / Closed Notice <span className="text-slate-400 font-normal">(Optional)</span></label>
                    <textarea
                      rows={2}
                      value={settings.closedNoticeMessage || ""}
                      onChange={(e) => setSettings({ ...settings, closedNoticeMessage: e.target.value })}
                      placeholder="Leave empty for default notice, or type a custom reason..."
                      className="w-full rounded-xl border border-rose-200 px-3 py-2 outline-none focus:border-rose-400 resize-none bg-white text-xs"
                    />
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        "Heavy Kitchen Rush — Resuming soon",
                        "Temporary Kitchen Maintenance",
                        "Special Event / Private Catering",
                      ].map((chip) => (
                        <button
                          key={chip}
                          type="button"
                          onClick={() => setSettings({ ...settings, closedNoticeMessage: chip })}
                          className="text-[10px] font-semibold text-rose-700 bg-rose-100 hover:bg-rose-200 border border-rose-200 rounded-full px-2 py-0.5 transition cursor-pointer"
                        >
                          {chip}
                        </button>
                      ))}
                    </div>
                    <span className="text-[10px] text-slate-400 block">Shown on the storefront header, cart, and checkout whenever the store is closed</span>
                  </div>
                )}
              </div>

              {/* Right Column: Minimum Order Value & Announcement Banner */}
              <div className="space-y-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Minimum Order Value (₹) *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={settings.minOrderValue}
                    onChange={(e) => setSettings({ ...settings, minOrderValue: Number(e.target.value) })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-emerald-500 font-mono"
                  />
                  <span className="text-[10px] text-slate-400">Checkout is blocked if total is below this amount</span>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Storefront Announcement Banner</label>
                  <textarea
                    rows={2}
                    value={settings.announcement}
                    onChange={(e) => setSettings({ ...settings, announcement: e.target.value })}
                    placeholder="e.g. Free delivery on orders above ₹499! Enjoy freshly cooked authentic meals."
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-emerald-500 resize-none"
                  />
                  <span className="text-[10px] text-slate-400">Broadcasted across customer store top notice bar</span>
                </div>

                {/* Live Customer Notice Preview Card */}
                <div className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Storefront Notice Live Preview</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      isPreviewOpen ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"
                    }`}>
                      {isPreviewOpen ? "Active Banner" : "Closed Notice"}
                    </span>
                  </div>
                  <div className={`p-2.5 rounded-lg text-xs font-semibold ${
                    isPreviewOpen
                      ? "bg-emerald-700 text-white shadow-2xs"
                      : "bg-rose-600 text-white shadow-2xs"
                  }`}>
                    <p className="line-clamp-2">{isPreviewOpen ? (settings.announcement || "No announcement set") : previewBannerText}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <button type="submit" className="hidden" aria-hidden="true" tabIndex={-1} />
        </form>

        <SettingsLivePreview
          isOpen={isBillPreviewOpen}
          onClose={() => setIsBillPreviewOpen(false)}
          mode={billPreviewMode}
          onModeChange={setBillPreviewMode}
          settings={settings}
          isPreviewOpen={isPreviewOpen}
          previewDate={previewDate}
          previewItems={previewItems}
          previewQuantity={previewQuantity}
          previewSubtotal={previewSubtotal}
          previewDelivery={previewDelivery}
          previewPackagingFee={previewPackagingFee}
          previewTax={previewTax}
          previewPricing={previewPricing}
          previewGrandTotal={previewGrandTotal}
          previewBannerText={previewBannerText}
        />
      </div>
    </div>
  );
};

export default AdminSettingsPage;
