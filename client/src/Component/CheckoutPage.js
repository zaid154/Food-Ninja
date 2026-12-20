import { useState, useContext } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { clearCart } from "../utils/cartSlice";
import { addOrder } from "../utils/ordersSlice";
import UserContext from "./Usercontext";
import { API_BASE_URL, DEFAULT_STORE_SETTINGS } from "../utils/Constants";
import { authFetch } from "../utils/authClient";
import { getClosedStoreNotice } from "../utils/storeNotices";
import { calculateOrderPricing } from "../utils/orderPricing";
import { readArrayStorage, writeStorage } from "../utils/storage";
import { useStoreSettings } from "./SharedUI";
import CheckoutDeliveryPayment from "./checkout/CheckoutDeliveryPayment";
import CheckoutOrderSummary from "./checkout/CheckoutOrderSummary";

const CheckoutPage = () => {
    const cartItems = useSelector((store) => store.cart.item);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();
    const { user } = useContext(UserContext);

    // "Buy now" passes a single product via router state, otherwise use the cart
    const buyNowItem = location.state && location.state.buyNowItem;
    const isBuyNow = Boolean(buyNowItem);

    const items = isBuyNow
        ? [{ ...buyNowItem, quantity: 1 }]
        : cartItems;

    // Structured address fields to ensure 100% valid delivery information
    // Auto-fill from last saved address if available
    const [savedAddresses] = useState(() => readArrayStorage("fn_saved_addresses"));
    const lastAddr = savedAddresses[savedAddresses.length - 1] || null;
    const [name, setName] = useState(user?.name || lastAddr?.name || "");
    const [phone, setPhone] = useState(user?.phone || lastAddr?.phone || "");
    const [house, setHouse] = useState(lastAddr?.house || "");
    const [street, setStreet] = useState(lastAddr?.street || "");
    const [landmark, setLandmark] = useState(lastAddr?.landmark || "");
    const [city, setCity] = useState(lastAddr?.city || "");
    const [pincode, setPincode] = useState(lastAddr?.pincode || "");
    const [payment, setPayment] = useState("Online Payment");
    const hasExistingAddress = Boolean(lastAddr?.house && lastAddr?.street && lastAddr?.city);
    const [isEditingAddress, setIsEditingAddress] = useState(!hasExistingAddress);
    const [isChangingPayment, setIsChangingPayment] = useState(false);
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const [settings] = useStoreSettings(
        {
            deliveryFee: DEFAULT_STORE_SETTINGS.deliveryFee,
            freeDeliveryThreshold: DEFAULT_STORE_SETTINGS.freeDeliveryThreshold,
            packagingFee: DEFAULT_STORE_SETTINGS.packagingFee,
            taxRate: DEFAULT_STORE_SETTINGS.taxRate,
            restaurantOpen: DEFAULT_STORE_SETTINGS.restaurantOpen,
            minOrderValue: DEFAULT_STORE_SETTINGS.minOrderValue,
            operatingHoursText: DEFAULT_STORE_SETTINGS.operatingHoursText,
            restaurantName: DEFAULT_STORE_SETTINGS.restaurantName,
            fssaiNumber: DEFAULT_STORE_SETTINGS.fssaiNumber,
            gstinNumber: DEFAULT_STORE_SETTINGS.gstinNumber,
        },
        { pollIntervalMs: 60_000, listenUpdates: false }
    );

    const pricing = calculateOrderPricing({ items, settings });
    const { subtotal } = pricing;
    const addressState = {
        name, setName, phone, setPhone, house, setHouse, street, setStreet,
        landmark, setLandmark, city, setCity, pincode, setPincode,
        isEditingAddress, setIsEditingAddress, savedAddresses,
    };
    const paymentState = { payment, setPayment, isChangingPayment, setIsChangingPayment };

    const placeOrder = async (e) => {
        e.preventDefault();
        setError("");

        if (settings.restaurantOpen === false || settings.isEffectiveOpen === false) {
            setError(getClosedStoreNotice(settings));
            return;
        }

        if (subtotal < (settings.minOrderValue || 0)) {
            setError(`Minimum order value is ₹${settings.minOrderValue}. Please add more dishes to proceed.`);
            return;
        }

        // 1. Validate Name
        if (!name.trim() || name.trim().length < 3) {
            setError("Please enter a valid full name (minimum 3 letters).");
            return;
        }

        // 2. Validate Indian Mobile Number (10 digits starting with 6, 7, 8, or 9)
        const cleanPhone = phone.replace(/\D/g, "");
        if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
            setError("Please enter a valid 10-digit mobile number (e.g. 9876543210).");
            return;
        }

        // 3. Validate House / Flat details
        if (!house.trim() || house.trim().length < 2) {
            setError("Please enter a valid Flat / House / Building details (e.g. Flat 302, Tower B).");
            return;
        }

        // 4. Validate Street / Locality
        if (!street.trim() || street.trim().length < 4) {
            setError("Please enter a valid Street / Area / Locality (e.g. Sector 62, MG Road).");
            return;
        }

        // 5. Validate City
        if (!city.trim() || city.trim().length < 3) {
            setError("Please enter a valid City / Town name (e.g. Delhi NCR, Noida).");
            return;
        }

        // 6. Validate 6-digit PIN code
        const cleanPincode = pincode.trim();
        if (!/^[1-9][0-9]{5}$/.test(cleanPincode)) {
            setError("Please enter a valid 6-digit Indian PIN code (e.g. 110001, 201301).");
            return;
        }

        if (items.length === 0) {
            setError("No items in cart to order.");
            return;
        }

        const fullAddress = `${house.trim()}, ${street.trim()}${landmark.trim() ? `, Near ${landmark.trim()}` : ""}, ${city.trim()} - ${cleanPincode}`;

        const baseOrder = {
            customerName: name.trim(),
            address: fullAddress,
            phone: cleanPhone,
            payment: payment,
            items: items.map((it) => ({
                id: it.id,
                _id: it._id,
                portionSize: it.portionSize || "",
                quantity: Number(it.quantity || 1),
            })),
        };

        const saveAddress = () => {
            const addresses = readArrayStorage("fn_saved_addresses");
            const newAddress = { name: name.trim(), phone: cleanPhone, house: house.trim(), street: street.trim(), landmark: landmark.trim(), city: city.trim(), pincode: cleanPincode, label: `${house.trim()}, ${street.trim()}, ${city.trim()}` };
            const exists = addresses.some((address) => address.house === newAddress.house && address.street === newAddress.street && address.pincode === newAddress.pincode);
            if (!exists) writeStorage("fn_saved_addresses", [...addresses, newAddress].slice(-5));
        };

        const completeOrder = (order) => {
            dispatch(addOrder(order));
            if (!isBuyNow) dispatch(clearCart());
            saveAddress();
            navigate(`/order-confirmation/${order.id}`, {
                replace: true,
                state: { order, supportPhone: settings.supportPhone },
            });
        };

        const finalizeOrder = async (orderToSave) => {
            try {
                // Save to Backend MongoDB Atlas (prices, taxes, and payment verification enforced server-side)
                const response = await authFetch(`${API_BASE_URL}/orders`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(orderToSave),
                });
                const result = await response.json().catch(() => ({}));
                if (!response.ok) {
                    setError(result.message || "Unable to place your order. Please verify your cart and login session.");
                    return;
                }
                if (result.order) {
                    completeOrder(result.order);
                } else {
                    setError("Unexpected response from server while placing order.");
                }
            } catch {
                setError("Unable to reach server to place your order. Please try again.");
            } finally {
                setSubmitting(false);
            }
        };

        // 1. Cash on Delivery Flow
        if (payment === "Cash on Delivery") {
            setSubmitting(true);
            await finalizeOrder(baseOrder);
            return;
        }

        // 2. Online Payment via Razorpay
        try {
            setSubmitting(true);
            const orderRes = await authFetch(`${API_BASE_URL}/payment/create-order`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ items: baseOrder.items, currency: "INR" }),
            });
            const data = await orderRes.json().catch(() => ({}));

            if (!orderRes.ok || !data.success) {
                setError(data.message || "Failed to initialize payment gateway.");
                setSubmitting(false);
                return;
            }

            // If real keys are configured and Razorpay SDK is loaded
            if (!data.isDemo && typeof window.Razorpay !== "undefined") {
                const options = {
                    key: data.key,
                    amount: data.order.amount,
                    currency: data.order.currency || "INR",
                    name: settings.restaurantName || "Food Ninja",
                    description: "Food Ninja Order Payment",
                    order_id: data.order.id,
                    prefill: {
                        name: name.trim(),
                        contact: cleanPhone,
                        email: user?.email || "",
                    },
                    theme: {
                        color: "#0c5936",
                    },
                    handler: async function (response) {
                        try {
                            const verifyRes = await authFetch(`${API_BASE_URL}/payment/verify`, {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ ...response, items: baseOrder.items }),
                            });
                            const verifyData = await verifyRes.json().catch(() => ({}));
                            if (verifyRes.ok && verifyData.success) {
                                await finalizeOrder({
                                    ...baseOrder,
                                    razorpayOrderId: response.razorpay_order_id,
                                    razorpayPaymentId: response.razorpay_payment_id,
                                    razorpaySignature: response.razorpay_signature,
                                });
                            } else {
                                setError(verifyData.message || "Payment signature verification failed.");
                                setSubmitting(false);
                            }
                        } catch {
                            setError("Unable to verify payment with server. Your order was not confirmed.");
                            setSubmitting(false);
                        }
                    },
                    modal: {
                        ondismiss: function () {
                            setSubmitting(false);
                        },
                    },
                };
                const rzp = new window.Razorpay(options);
                rzp.on("payment.failed", function (resp) {
                    setError(`Payment failed: ${resp.error?.description || "Transaction declined"}`);
                    setSubmitting(false);
                });
                rzp.open();
            } else if (data.isDemo) {
                // Local non-production demo mode when gateway keys are absent
                const verifyRes = await authFetch(`${API_BASE_URL}/payment/verify`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ isDemo: true, razorpay_payment_id: `pay_demo_${Date.now()}` }),
                });
                const verifyData = await verifyRes.json().catch(() => ({}));
                if (!verifyRes.ok || !verifyData.success) {
                    setError(verifyData.message || "Demo payment verification failed.");
                    setSubmitting(false);
                    return;
                }
                await finalizeOrder({
                    ...baseOrder,
                    razorpayOrderId: data.order?.id || `order_demo_${Date.now()}`,
                    razorpayPaymentId: verifyData.paymentId || `pay_demo_${Date.now()}`,
                });
            } else {
                setError("Razorpay checkout library failed to load. Please refresh and try again.");
                setSubmitting(false);
            }
        } catch {
            setError("Unable to connect to payment gateway. Please try again or use Cash on Delivery.");
            setSubmitting(false);
        }
    };

    if (items.length === 0) {
        return (
            <section className="flex min-h-[60vh] items-center justify-center px-4 bg-slate-50">
                <div className="max-w-md rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
                    <h1 className="text-2xl font-bold text-slate-900">
                        Your Cart is Empty
                    </h1>
                    <p className="mt-2 text-sm text-slate-600">
                        Add some delicious food dishes before checkout.
                    </p>
                    <Link
                        to="/"
                        className="mt-4 inline-block rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-emerald-700"
                    >
                        Explore Food Menu
                    </Link>
                </div>
            </section>
        );
    }

    return (
        <section className="bg-[#f8fafc] px-4 py-8 sm:py-10 min-h-[85vh]">
            <div className="mx-auto max-w-6xl">
                <form onSubmit={placeOrder} className="grid gap-6 lg:grid-cols-[1.4fr_1fr] items-start">

                    <CheckoutDeliveryPayment
                        settings={settings}
                        error={error}
                        addressState={addressState}
                        paymentState={paymentState}
                    />
                    <CheckoutOrderSummary items={items} pricing={pricing} settings={settings} submitting={submitting} />
                </form>
            </div>
        </section>
    );
};

export default CheckoutPage;
