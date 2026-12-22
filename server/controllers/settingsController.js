const Settings = require("../models/settingsModel");
const { createCache } = require("../utils/cacheManager");
const { sendServerError } = require("../utils/controllerHelpers");

const settingsCache = createCache({ name: "settings", maxEntries: 8, defaultTtlMs: 120_000 });
const CACHE_KEY = "settings:store";
const TZ = "Asia/Kolkata";
const TEXT_KEYS = "restaurantName fssaiNumber gstinNumber storePhone storeEmail storeAddress announcement openingTime closingTime operatingHoursText closedNoticeMessage".split(" ");
const NUM_KEYS = "deliveryFee freeDeliveryThreshold packagingFee taxRate minOrderValue".split(" ");
const BOOL_KEYS = "restaurantOpen autoScheduleEnabled".split(" ");

const currentIstMinutes = (now = new Date()) => {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(now);
  const p = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return Number(p.hour) * 60 + Number(p.minute);
};

const parseTime = (v) => {
  if (typeof v !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(v)) return null;
  const [h, m] = v.split(":").map(Number);
  return h * 60 + m;
};

const isWithinHours = (openStr, closeStr, now = new Date()) => {
  if (!openStr || !closeStr) return true;
  const cur = currentIstMinutes(now);
  const open = parseTime(openStr);
  const close = parseTime(closeStr);
  if (open === null || close === null || open === close) return true;
  return close > open ? cur >= open && cur < close : cur >= open || cur < close;
};

const getStoreStatus = (s, now = new Date()) => {
  const within = isWithinHours(s.openingTime, s.closingTime, now);
  const isEffectiveOpen = s.restaurantOpen !== false && (s.autoScheduleEnabled === false || within);
  const reason = isEffectiveOpen ? "" : (
    s.closedNoticeMessage?.trim()
    || (!within ? `We are currently closed for orders. Kitchen hours: ${s.operatingHoursText || "6:00 AM – 8:00 PM"}. Orders will resume during operating hours!` : "Orders temporarily paused by kitchen. We'll be back shortly!")
  );
  return { isWithinHours: within, isEffectiveOpen, effectiveClosedReason: reason };
};

const withStatus = (doc) => {
  const obj = doc.toObject ? doc.toObject() : { ...doc };
  return { ...obj, ...getStoreStatus(obj) };
};

const getSettings = async (_req, res) => {
  try {
    const settings = await settingsCache.getOrLoad(CACHE_KEY, () => Settings.findOne({ key: "store_settings" }).lean());
    return res.json({ success: true, settings: settings ? withStatus(settings) : null });
  } catch (err) {
    return sendServerError(res, "Failed to fetch settings", err);
  }
};

const updateSettings = async (req, res) => {
  try {
    const body = req.body || {};
    const update = {};

    for (const k of TEXT_KEYS) {
      if (body[k] === undefined) continue;
      if (typeof body[k] !== "string") return res.status(400).json({ success: false, message: `${k} must be a string.` });
      const val = body[k].trim().slice(0, 300);
      if ((k === "openingTime" || k === "closingTime") && val && parseTime(val) === null) {
        return res.status(400).json({ success: false, message: `${k} must be in HH:MM 24-hour format.` });
      }
      update[k] = val;
    }

    for (const k of NUM_KEYS) {
      if (body[k] === undefined) continue;
      const num = Number(body[k]);
      if (!Number.isFinite(num) || num < 0) return res.status(400).json({ success: false, message: `${k} must be a non-negative number.` });
      if (k === "taxRate" && num > 30) return res.status(400).json({ success: false, message: "taxRate cannot exceed 30%." });
      update[k] = num;
    }

    for (const k of BOOL_KEYS) {
      if (body[k] !== undefined) update[k] = Boolean(body[k]);
    }

    const doc = await Settings.findOneAndUpdate({ key: "store_settings" }, { $set: update }, { returnDocument: "after", upsert: true });
    settingsCache.invalidate(CACHE_KEY);
    return res.json({ success: true, message: "Store charges and operational settings updated successfully!", settings: withStatus(doc) });
  } catch (err) {
    return sendServerError(res, "Failed to update settings", err);
  }
};

module.exports = { getSettings, updateSettings, getStoreStatus };
