const DEFAULT_HOURS = "6:00 AM – 8:00 PM";
const TZ = "Asia/Kolkata";

export const getStoreCurrentMinutes = (now = new Date()) => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: TZ,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const map = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return Number(map.hour) * 60 + Number(map.minute);
};

export const getKitchenHoursClosedNotice = (hours) =>
  `We are currently closed for orders. Kitchen hours: ${hours || DEFAULT_HOURS}. Orders will resume during operating hours!`;

export const getClosedStoreNotice = (settings = {}) =>
  settings.effectiveClosedReason?.trim()
  || settings.closedNoticeMessage?.trim()
  || getKitchenHoursClosedNotice(settings.operatingHoursText);
