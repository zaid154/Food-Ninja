const round2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;

const PAYMENT_OPTIONS = [
  { payment: "UPI / Online Payment", paymentMethod: "UPI" },
  { payment: "Credit Card", paymentMethod: "Credit Card" },
  { payment: "Cash on Delivery", paymentMethod: "COD" },
];

const buildOrderPricing = (items) => {
  const subtotal = round2(items.reduce((sum, it) => sum + it.price * it.quantity, 0));
  const packagingFee = 15;
  const deliveryFee = subtotal >= 499 ? 0 : 30;
  const taxable = round2(subtotal + packagingFee + deliveryFee);
  const taxes = round2((taxable * 5) / 100);
  const discount = 0;
  const total = round2(taxable + taxes - discount);
  return { subtotal, packagingFee, deliveryFee, taxes, discount, total };
};

const formatOrderDate = (daysAgo) => {
  const d = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
};

/**
 * Generates Delivered orders covering every (userEmail, recipeId) pair in seedReviews,
 * plus a few active/cancelled orders for realistic Admin dashboard testing.
 */
const buildSeedOrders = ({ users, dishes, reviews }) => {
  const userByEmail = new Map(users.map((u) => [u.email.toLowerCase(), u]));
  const dishById = new Map(dishes.map((d) => [Number(d.id), d]));

  // Group unique reviewed recipeIds per customer email
  const dishesByCustomer = new Map();
  for (const rev of reviews) {
    const email = (rev.userEmail || "").toLowerCase();
    if (!email || !userByEmail.has(email) || !dishById.has(Number(rev.recipeId))) continue;
    if (!dishesByCustomer.has(email)) dishesByCustomer.set(email, new Set());
    dishesByCustomer.get(email).add(Number(rev.recipeId));
  }

  const orders = [];
  let nextOrderId = 1001;
  let customerIdx = 0;

  for (const [email, recipeIdSet] of dishesByCustomer.entries()) {
    const user = userByEmail.get(email);
    const recipeIds = [...recipeIdSet];
    customerIdx++;

    // Chunk each customer's reviewed dishes into 2–3 Delivered orders (up to 4 items per order)
    const chunkSize = Math.max(2, Math.ceil(recipeIds.length / 3));
    for (let i = 0; i < recipeIds.length; i += chunkSize) {
      const chunk = recipeIds.slice(i, i + chunkSize);
      const items = chunk.map((rid, idx) => {
        const d = dishById.get(rid);
        return {
          id: d.id,
          name: d.name,
          portionSize: d.hasPortions ? "Full" : undefined,
          price: d.price,
          quantity: (idx + customerIdx) % 3 === 0 ? 2 : 1,
          isVeg: Boolean(d.isVeg),
          image: d.image,
        };
      });

      const pricing = buildOrderPricing(items);
      const pay = PAYMENT_OPTIONS[(nextOrderId + i) % PAYMENT_OPTIONS.length];
      const daysAgo = 2 + ((customerIdx * 3 + i) % 28);

      orders.push({
        id: nextOrderId++,
        userId: user._id,
        userEmail: user.email,
        customerName: user.name,
        phone: user.phone || "9876543210",
        address: user.address || "Connaught Place, New Delhi - 110001",
        payment: pay.payment,
        paymentStatus: "Paid",
        paymentMethod: pay.paymentMethod,
        items,
        ...pricing,
        estDelivery: "Delivered",
        status: "Delivered",
        date: formatOrderDate(daysAgo),
      });
    }
  }

  // Add 8 live pipeline orders (Placed, Preparing, Out for Delivery, Cancelled) for Admin testing
  const customerUsers = users.filter((u) => u.role === "user");
  const liveStatuses = [
    { status: "Placed", estDelivery: "30-35 mins", paymentStatus: "Paid" },
    { status: "Placed", estDelivery: "25-30 mins", paymentStatus: "Pending" },
    { status: "Preparing", estDelivery: "20-25 mins", paymentStatus: "Paid" },
    { status: "Preparing", estDelivery: "20-25 mins", paymentStatus: "Paid" },
    { status: "Out for Delivery", estDelivery: "10-15 mins", paymentStatus: "Paid" },
    { status: "Out for Delivery", estDelivery: "12-18 mins", paymentStatus: "Pending" },
    { status: "Cancelled", estDelivery: "Cancelled", paymentStatus: "Refunded" },
    { status: "Cancelled", estDelivery: "Cancelled", paymentStatus: "Pending" },
  ];

  liveStatuses.forEach((meta, idx) => {
    const user = customerUsers[idx % customerUsers.length];
    const d1 = dishes[(idx * 7) % dishes.length];
    const d2 = dishes[(idx * 13 + 5) % dishes.length];
    const items = [
      { id: d1.id, name: d1.name, portionSize: d1.hasPortions ? "Full" : undefined, price: d1.price, quantity: 1, isVeg: Boolean(d1.isVeg), image: d1.image },
      { id: d2.id, name: d2.name, portionSize: d2.hasPortions ? "Half" : undefined, price: d2.hasPortions && d2.halfPrice ? d2.halfPrice : d2.price, quantity: 1, isVeg: Boolean(d2.isVeg), image: d2.image },
    ];
    const pricing = buildOrderPricing(items);
    const pay = PAYMENT_OPTIONS[idx % PAYMENT_OPTIONS.length];

    orders.push({
      id: nextOrderId++,
      userId: user._id,
      userEmail: user.email,
      customerName: user.name,
      phone: user.phone || "9876543210",
      address: user.address || "Connaught Place, New Delhi - 110001",
      payment: pay.payment,
      paymentStatus: meta.paymentStatus,
      paymentMethod: pay.paymentMethod,
      items,
      ...pricing,
      estDelivery: meta.estDelivery,
      status: meta.status,
      date: formatOrderDate(0),
    });
  });

  return orders;
};

module.exports = { buildSeedOrders };
