const toNum = (val, fallback = 0) => {
  if (val === undefined || val === null || val === "") return fallback;
  const n = Number(val);
  return Number.isFinite(n) ? n : fallback;
};

const sumItems = (items = []) =>
  items.reduce((sum, it) => sum + toNum(it.price ?? it.caloriesPerServing) * toNum(it.quantity ?? 1, 1), 0);

export const calculateOrderPricing = ({ items = [], subtotal: givenSub, settings = {}, discount = 0 } = {}) => {
  const itemCount = items.reduce((n, it) => n + toNum(it.quantity ?? 1, 1), 0);
  const subtotal = givenSub === undefined ? sumItems(items) : toNum(givenSub);
  const hasItems = itemCount > 0 || subtotal > 0;
  const freeAt = toNum(settings.freeDeliveryThreshold, 499);
  const isFreeDelivery = hasItems && subtotal >= freeAt;
  const deliveryFee = hasItems ? (isFreeDelivery ? 0 : toNum(settings.deliveryFee, 30)) : 0;
  const packagingFee = hasItems ? toNum(settings.packagingFee, 15) : 0;
  const taxRate = toNum(settings.taxRate, 5);
  const includeDeliveryInTax = settings.deliveryTaxable !== false;
  const taxableAmount = hasItems ? subtotal + packagingFee + (includeDeliveryInTax ? deliveryFee : 0) : 0;
  const taxes = hasItems ? Number(((taxableAmount * taxRate) / 100).toFixed(2)) : 0;
  const totalBeforeDiscount = hasItems ? subtotal + packagingFee + deliveryFee + taxes : 0;
  const discountAmount = hasItems ? Math.max(0, Math.min(toNum(discount), totalBeforeDiscount)) : 0;
  const grandTotal = Number(Math.max(0, totalBeforeDiscount - discountAmount).toFixed(2));

  return { itemCount, subtotal, taxableAmount, deliveryFee, packagingFee, taxRate, taxes, discountAmount, grandTotal, isFreeDelivery };
};

export const getSavedOrderPricing = (order = {}) => {
  const subtotal = toNum(order.subtotal, sumItems(order.items));
  const deliveryFee = toNum(order.deliveryFee, 30);
  const hasCompleteBreakdown = [order.packagingFee, order.taxes, order.discount].every((v) => v !== undefined && v !== null);
  const packagingFee = toNum(order.packagingFee);
  const taxes = order.taxes == null ? Number((((subtotal + packagingFee + deliveryFee) * 0.05)).toFixed(2)) : toNum(order.taxes);
  const discountAmount = toNum(order.discount);
  const calcTotal = Number(Math.max(0, subtotal + deliveryFee + packagingFee + taxes - discountAmount).toFixed(2));
  const grandTotal = order.total == null ? calcTotal : toNum(order.total, calcTotal);

  return { subtotal, deliveryFee, packagingFee, taxes, discountAmount, grandTotal, hasCompleteBreakdown };
};

export const getPortionOptions = (dish = {}, { fullFirst = false } = {}) => {
  if (!dish?.hasPortions) return [];
  const labels = dish.portionLabels || {};
  const list = [];
  if (Number(dish.quarterPrice) > 0) {
    list.push({ value: "Quarter", label: labels.quarter || "Quarter Plate", price: Number(dish.quarterPrice) });
  }
  if (Number(dish.halfPrice) > 0) {
    list.push({ value: "Half", label: labels.half || "Half Plate", price: Number(dish.halfPrice) });
  }
  list.push({ value: "Full", label: labels.full || "Full Plate", price: Number(dish.price) });
  return fullFirst ? [...list].reverse() : list;
};

export const formatPortionLabel = (portionSize, item = {}) => {
  if (!portionSize) return "";
  if (item?.portionLabel) return item.portionLabel;
  const key = String(portionSize).toLowerCase();
  if (item?.portionLabels?.[key]) return item.portionLabels[key];
  return ["Full", "Half", "Quarter"].includes(portionSize) ? `${portionSize} Plate` : portionSize;
};

export const getNutritionMultiplier = (dish = {}, portionKey = "") => {
  if (!dish?.hasPortions || !portionKey) return 1;
  const halfLabel = dish.portionLabels?.half || "";
  if (halfLabel === "1 Roll (Single)") {
    return portionKey === "Full" ? 2 : 1;
  }
  if (halfLabel === 'Medium (10")') {
    if (portionKey === "Full") return 1.35;
    if (portionKey === "Quarter") return 0.72;
    return 1;
  }
  if (portionKey === "Half") return 0.65;
  if (portionKey === "Quarter") return 0.4;
  return 1;
};
