import { calculateOrderPricing, getSavedOrderPricing } from "./orderPricing";

describe("calculateOrderPricing", () => {
  test("includes configured GST and packaging with free delivery and no automatic discount", () => {
    const result = calculateOrderPricing({
      items: [{ price: 400, quantity: 2 }, { price: 200, quantity: 1 }],
      settings: { freeDeliveryThreshold: 499, deliveryFee: 60, packagingFee: 15, taxRate: 5 },
    });

    expect(result).toMatchObject({
      itemCount: 3,
      subtotal: 1000,
      taxableAmount: 1015,
      deliveryFee: 0,
      packagingFee: 15,
      taxes: 50.75,
      discountAmount: 0,
      grandTotal: 1065.75,
      isFreeDelivery: true,
    });
  });

  test("charges delivery below the free-delivery threshold and includes it in taxable supply", () => {
    const result = calculateOrderPricing({
      items: [{ price: 160, quantity: 1 }],
      settings: { freeDeliveryThreshold: 499, deliveryFee: 30, packagingFee: 15, taxRate: 5 },
    });

    expect(result).toMatchObject({
      subtotal: 160,
      taxableAmount: 205,
      deliveryFee: 30,
      packagingFee: 15,
      taxes: 10.25,
      discountAmount: 0,
      grandTotal: 215.25,
      isFreeDelivery: false,
    });
  });

  test("calculates 5% GST on items total plus packaging fee with exact paise", () => {
    const result = calculateOrderPricing({
      items: [{ price: 2960, quantity: 1 }],
      settings: { freeDeliveryThreshold: 499, deliveryFee: 30, packagingFee: 15, taxRate: 5 },
    });

    expect(result).toMatchObject({
      subtotal: 2960,
      taxableAmount: 2975,
      deliveryFee: 0,
      packagingFee: 15,
      taxes: 148.75,
      grandTotal: 3123.75,
    });
  });

  test("returns zero charges for an empty order", () => {
    expect(calculateOrderPricing()).toMatchObject({
      subtotal: 0,
      deliveryFee: 0,
      packagingFee: 0,
      taxes: 0,
      discountAmount: 0,
      grandTotal: 0,
    });
  });
});

describe("getSavedOrderPricing", () => {
  test("keeps older recorded totals authoritative when their fee breakdown was not saved", () => {
    expect(getSavedOrderPricing({ subtotal: 500, deliveryFee: 30, taxes: 25, total: 505 }))
      .toMatchObject({ grandTotal: 505, hasCompleteBreakdown: false });
  });

  test("uses saved fee fields for orders with a complete breakdown", () => {
    expect(getSavedOrderPricing({
      subtotal: 500,
      deliveryFee: 0,
      packagingFee: 15,
      taxes: 25,
      discount: 0,
      total: 540,
    })).toMatchObject({ grandTotal: 540, hasCompleteBreakdown: true });
  });
});
