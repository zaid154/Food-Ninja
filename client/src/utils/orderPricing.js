const toNumber = (value, fallback = 0) => {
  if (value === undefined || value === null || value === "") return fallback;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const roundRupees = (amount) => Number(Math.max(0, amount).toFixed(2));

const calculateItemsSubtotal = (items = []) =>
  items.reduce((sum, item) => {
    const unitPrice = toNumber(item.price ?? item.caloriesPerServing);
    const quantity = toNumber(item.quantity ?? 1, 1);
    return sum + unitPrice * quantity;
  }, 0);

export const getCartCounts = (items = []) => {
  const dishCount = new Set(
    items.map((item) => String(item.id ?? item._id ?? "")).filter(Boolean)
  ).size;
  const itemCount = items.reduce((count, item) => count + toNumber(item.quantity ?? 1, 1), 0);
  const dishLabel = dishCount === 1 ? "Dish" : "Dishes";
  const itemLabel = itemCount === 1 ? "Item" : "Items";
  return {
    dishCount,
    itemCount,
    summaryLabel: `${dishCount} ${dishLabel} · ${itemCount} ${itemLabel}`,
  };
};

export const calculateOrderPricing = ({
  items = [],
  subtotal: customSubtotal,
  settings = {},
  discount = 0,
} = {}) => {
  const { dishCount, itemCount, summaryLabel } = getCartCounts(items);
  const subtotal = customSubtotal === undefined ? calculateItemsSubtotal(items) : toNumber(customSubtotal);
  const taxRate = toNumber(settings.taxRate, 5);

  if (itemCount === 0 && subtotal === 0) {
    return {
      dishCount: 0,
      itemCount: 0,
      summaryLabel: "0 Dishes · 0 Items",
      subtotal: 0,
      taxableAmount: 0,
      deliveryFee: 0,
      packagingFee: 0,
      taxRate,
      taxes: 0,
      discountAmount: 0,
      grandTotal: 0,
      isFreeDelivery: false,
    };
  }

  const freeDeliveryThreshold = toNumber(settings.freeDeliveryThreshold, 499);
  const isFreeDelivery = subtotal >= freeDeliveryThreshold;
  const deliveryFee = isFreeDelivery ? 0 : toNumber(settings.deliveryFee, 30);
  const packagingFee = toNumber(settings.packagingFee, 15);

  const includeDeliveryInTax = settings.deliveryTaxable !== false;
  const taxableAmount = subtotal + packagingFee + (includeDeliveryInTax ? deliveryFee : 0);
  const taxes = roundRupees((taxableAmount * taxRate) / 100);

  const totalBeforeDiscount = subtotal + packagingFee + deliveryFee + taxes;
  const discountAmount = Math.min(Math.max(0, toNumber(discount)), totalBeforeDiscount);
  const grandTotal = roundRupees(totalBeforeDiscount - discountAmount);

  return {
    dishCount,
    itemCount,
    summaryLabel,
    subtotal,
    taxableAmount,
    deliveryFee,
    packagingFee,
    taxRate,
    taxes,
    discountAmount,
    grandTotal,
    isFreeDelivery,
  };
};

export const getSavedOrderPricing = (order = {}) => {
  const subtotal = toNumber(order.subtotal, calculateItemsSubtotal(order.items));
  const deliveryFee = toNumber(order.deliveryFee, 30);
  const packagingFee = toNumber(order.packagingFee);
  const discountAmount = toNumber(order.discount);

  const hasCompleteBreakdown = [order.packagingFee, order.taxes, order.discount].every(
    (field) => field !== undefined && field !== null
  );

  const taxes = order.taxes == null
    ? roundRupees(((subtotal + packagingFee + deliveryFee) * 5) / 100)
    : toNumber(order.taxes);

  const taxableBase = subtotal + packagingFee + deliveryFee;
  const inferredRate = taxableBase > 0 && taxes > 0 ? Math.round((taxes / taxableBase) * 100) : 5;
  const taxRate = order.taxRate != null ? toNumber(order.taxRate, 5) : inferredRate;

  const calculatedTotal = roundRupees(subtotal + deliveryFee + packagingFee + taxes - discountAmount);
  const grandTotal = order.total == null ? calculatedTotal : toNumber(order.total, calculatedTotal);

  return { subtotal, deliveryFee, packagingFee, taxRate, taxes, discountAmount, grandTotal, hasCompleteBreakdown };
};

export const getPortionOptions = (dish = {}, { fullFirst = false } = {}) => {
  if (!dish?.hasPortions) return [];

  const labels = dish.portionLabels || {};
  const options = [];

  if (Number(dish.quarterPrice) > 0) {
    options.push({ value: "Quarter", label: labels.quarter || "Quarter Plate", price: Number(dish.quarterPrice) });
  }
  if (Number(dish.halfPrice) > 0) {
    options.push({ value: "Half", label: labels.half || "Half Plate", price: Number(dish.halfPrice) });
  }
  options.push({ value: "Full", label: labels.full || "Full Plate", price: Number(dish.price) });

  return fullFirst ? [...options].reverse() : options;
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
