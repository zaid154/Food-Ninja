import { useState, useEffect, useContext } from "react";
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
import CheckoutDeliveryPayment from "./checkout/DeliveryPayment";
import CheckoutOrderSummary from "./checkout/OrderSummary";

const CheckoutPage = () => {
    const cartItems = useSelector((store) => store.cart.item);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();
    const { user, setUser } = useContext(UserContext);

    const buyNowItem = location.state && location.state.buyNowItem;
    const isBuyNow = Boolean(buyNowItem);

    const items = isBuyNow
        ? [{ ...buyNowItem, quantity: 1 }]
        : cartItems;

    const [savedAddresses, setSavedAddresses] = useState(() => {
        if (Array.isArray(user?.savedAddresses) && user.savedAddresses.length > 0) {
            return user.savedAddresses;
        }
        return readArrayStorage("fn_saved_addresses");
    });
    const lastAddr = savedAddresses[savedAddresses.length - 1] || null;
    const [name, setName] = useState(user?.name || lastAddr?.name || "");
    const [phone, setPhone] = useState(user?.phone || lastAddr?.phone || "");
    const [house, setHouse] = useState(lastAddr?.house || "");
    const [street, setStreet] = useState(lastAddr?.street || "");
    const [landmark, setLandmark] = useState(lastAddr?.landmark || "");
    const [city, setCity] = useState(lastAddr?.city || "");
    const [pincode, setPincode] = useState(lastAddr?.pincode || "");
    const [payment, setPayment] = useState("Online Payment");
    const hasSavedAddr = Boolean(lastAddr?.house && lastAddr?.street && lastAddr?.city);
    const [isEditingAddress, setIsEditingAddress] = useState(!hasSavedAddr);
    const [isChangingPayment, setIsChangingPayment] = useState(false);
    const [savingAddress, setSavingAddress] = useState(false);
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (Array.isArray(user?.savedAddresses) && user.savedAddresses.length > 0) {
            setSavedAddresses(user.savedAddresses);
            writeStorage("fn_saved_addresses", user.savedAddresses);
            const latest = user.savedAddresses[user.savedAddresses.length - 1];
            if (!house && latest?.house) {
                setName((prev) => prev || latest.name || user.name || "");
                setPhone((prev) => prev || latest.phone || user.phone || "");
                setHouse(latest.house || "");
                setStreet(latest.street || "");
                setLandmark(latest.landmark || "");
                setCity(latest.city || "");
                setPincode(latest.pincode || "");
                setIsEditingAddress(false);
            }
        }
    }, [user, house]);

    const handleSaveAddress = async () => {
        setError("");
        const cleanPhone = phone.replace(/\D/g, "");
        const cleanPincode = pincode.trim();
        if (!name.trim() || name.trim().length < 3) {
            setError("Please enter a valid full name (minimum 3 letters).");
            return;
        }
        if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
            setError("Please enter a valid 10-digit mobile number (e.g. 9876543210).");
            return;
        }
        if (!house.trim() || house.trim().length < 2) {
            setError("Please enter Flat / House / Building details.");
            return;
        }
        if (!street.trim() || street.trim().length < 4) {
            setError("Please enter Street / Area / Locality.");
            return;
        }
        if (!city.trim() || city.trim().length < 3) {
            setError("Please enter a valid City name.");
            return;
        }
        if (!/^[1-9][0-9]{5}$/.test(cleanPincode)) {
            setError("Please enter a valid 6-digit PIN code.");
            return;
        }

        const payload = {
            name: name.trim(),
            phone: cleanPhone,
            house: house.trim(),
            street: street.trim(),
            landmark: landmark.trim(),
            city: city.trim(),
            pincode: cleanPincode,
        };

        try {
            setSavingAddress(true);
            const res = await authFetch(`${API_BASE_URL}/users/me/address`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                setError(data.message || "Could not save address to your account.");
                return;
            }
            if (data.user) {
                if (typeof setUser === "function") setUser(data.user);
                if (Array.isArray(data.user.savedAddresses)) {
                    setSavedAddresses(data.user.savedAddresses);
                    writeStorage("fn_saved_addresses", data.user.savedAddresses);
                }
            }
            setIsEditingAddress(false);
        } catch {
            setError("Unable to reach server to save address.");
        } finally {
            setSavingAddress(false);
        }
    };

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
        onSaveAddress: handleSaveAddress, savingAddress,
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

        if (!name.trim() || name.trim().length < 3) {
            setError("Please enter a valid full name (minimum 3 letters).");
            return;
        }

        const cleanPhone = phone.replace(/\D/g, "");
        if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
            setError("Please enter a valid 10-digit mobile number (e.g. 9876543210).");
            return;
        }

        if (!house.trim() || house.trim().length < 2) {
            setError("Please enter a valid Flat / House / Building details (e.g. Flat 302, Tower B).");
            return;
        }

        if (!street.trim() || street.trim().length < 4) {
            setError("Please enter a valid Street / Area / Locality (e.g. Sector 62, MG Road).");
            return;
        }

        if (!city.trim() || city.trim().length < 3) {
            setError("Please enter a valid City / Town name (e.g. Delhi NCR, Noida).");
            return;
        }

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
            authFetch(`${API_BASE_URL}/users/me/address`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: name.trim(),
                    phone: cleanPhone,
                    house: house.trim(),
                    street: street.trim(),
                    landmark: landmark.trim(),
                    city: city.trim(),
                    pincode: cleanPincode,
                }),
            })
                .then((res) => (res.ok ? res.json() : null))
                .then((data) => {
                    if (data?.user && typeof setUser === "function") setUser(data.user);
                })
                .catch(() => {});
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

        if (payment === "Cash on Delivery") {
            setSubmitting(true);
            await finalizeOrder(baseOrder);
            return;
        }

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
                <div className="max-w-md rounded-xl border border-slate-200 bg-white p-5 sm:p-8 text-center shadow-sm">
                    <h1 className="text-2xl font-bold text-slate-900">
                        Your Cart is Empty
                    </h1>
                    <p className="mt-2 text-sm text-slate-600">
                        Add some delicious food dishes before checkout.
                    </p>
                    <Link
                        to="/menu"
                        className="mt-4 inline-block rounded-xl bg-[#E23744] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-red-700 transition"
                    >
                        Explore Food Menu
                    </Link>
                </div>
            </section>
        );
    }

    return (
        <section className="bg-slate-50/70 px-4 py-5 sm:py-7 min-h-[85vh]">
            <div className="mx-auto max-w-6xl">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <Link
                            to="/cart"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs transition hover:border-slate-300 hover:text-slate-950"
                        >
                            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                            </svg>
                            <span>Cart</span>
                        </Link>
                        <div>
                            <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-900">
                                Secure Checkout
                            </h1>
                        </div>
                    </div>

                    <div className="hidden sm:flex items-center gap-2 text-[11px] font-semibold text-slate-400">
                        <span className="inline-flex items-center gap-1 text-emerald-700">
                            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-100 text-[10px] font-bold">✓</span>
                            Cart
                        </span>
                        <span className="text-slate-300">→</span>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-0.5 text-[#E23744] font-bold border border-red-200/70">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#E23744]" />
                            Delivery &amp; Payment
                        </span>
                        <span className="text-slate-300">→</span>
                        <span>Confirmed</span>
                    </div>
                </div>

                <form onSubmit={placeOrder} className="grid gap-6 lg:grid-cols-[1.08fr_1fr] items-start">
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
