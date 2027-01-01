import logo from "../assets/logo.png";
import logoBlades from "../assets/logo-blades.png";
import logoStar from "../assets/logo-star.png";

export const LOGO = logo;
export const LOGO_BLADES = logoBlades;
export const LOGO_STAR = logoStar;

const fallbackUrl =
  typeof window !== "undefined" && window.location.hostname === "localhost"
    ? "http://localhost:5005/api"
    : "https://food-ninja-l6b1.onrender.com/api";

const rawApi = process.env.REACT_APP_API_URL || process.env.API_URL || fallbackUrl;
export const API_BASE_URL = rawApi.endsWith("/api") ? rawApi : `${rawApi.replace(/\/$/, "")}/api`;

export const getDishFallbackImage = (w = 300) =>
  `https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=${w}&auto=format&fit=crop&q=80`;

export const optimizeImageUrl = (url, width = 450) => {
  if (typeof url !== "string" || !url) return url || "";
  if (url.includes("images.unsplash.com") || url.includes("images.pexels.com")) {
    return url.replace(/([?&])w=\d+/i, `$1w=${width}`);
  }
  return url;
};

export const DEFAULT_DISH_IMAGE = getDishFallbackImage(300);

export const DEFAULT_STORE_SETTINGS = {
  restaurantName: "Food Ninja",
  fssaiNumber: "10020011000123",
  gstinNumber: "07AAAAF1234A1Z5",
  storePhone: "+91 98765 43210",
  storeEmail: "support@foodninja.com",
  storeAddress: "Shop 12, Food Street, Sector 62, Delhi NCR",
  deliveryFee: 30,
  freeDeliveryThreshold: 499,
  packagingFee: 15,
  taxRate: 5,
  restaurantOpen: true,
  minOrderValue: 99,
  openingTime: "06:00",
  closingTime: "20:00",
  operatingHoursText: "6:00 AM – 8:00 PM",
  announcement: "Free delivery on orders above ₹499.",
  closedNoticeMessage: "",
  autoScheduleEnabled: true,
};
