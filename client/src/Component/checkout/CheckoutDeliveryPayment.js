import { getClosedStoreNotice } from "../../utils/storeNotices";

const FIELD_LABEL_CLASS = "text-[10px] font-bold uppercase text-slate-600";
const FIELD_INPUT_CLASS = "mt-0.5 w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-xs outline-none focus:border-emerald-500";
const EDIT_ACTION_CLASS = "text-[11px] font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 transition cursor-pointer";
const CHECKOUT_CARD_CLASS = "rounded-xl border border-slate-200/80 bg-white p-3";

const AddressField = ({ label, value, onChange, type = "text", maxLength, inputMode, mono = false, required = true }) => (
    <label className="block">
        <span className={FIELD_LABEL_CLASS}>{label}</span>
        <input
            type={type}
            required={required}
            maxLength={maxLength}
            inputMode={inputMode}
            value={value}
            onChange={onChange}
            className={`${FIELD_INPUT_CLASS}${mono ? " font-mono" : ""}`}
        />
    </label>
);

const PaymentMarks = () => (
    <div className="flex items-center gap-1 shrink-0" aria-label="UPI, Visa, Mastercard and RuPay">
        <span className="font-bold text-[9px] text-slate-800 bg-white border border-slate-200 rounded px-1.5 py-0.5 font-mono">UPI</span>
        <span className="font-extrabold text-[9px] text-blue-700 bg-white border border-slate-200 rounded px-1.5 py-0.5 italic">VISA</span>
        <span className="flex items-center rounded border border-slate-200 bg-white px-1 py-0.5" aria-hidden="true">
            <span className="h-2 w-2 rounded-full bg-red-500" />
            <span className="-ml-0.5 h-2 w-2 rounded-full bg-amber-500 opacity-90" />
        </span>
        <span className="font-bold text-[9px] text-emerald-800 bg-white border border-slate-200 rounded px-1.5 py-0.5">RuPay</span>
    </div>
);

const PaymentOption = ({ method, selected, description, badge, onSelect }) => (
    <button
        type="button"
        onClick={onSelect}
        aria-pressed={selected}
        className={`w-full p-2.5 rounded-xl border flex items-center justify-between gap-2 text-left transition cursor-pointer ${selected ? "border-emerald-500 bg-emerald-50/40" : "border-slate-200 bg-white hover:bg-slate-50"}`}
    >
        <span className="flex items-center gap-2 min-w-0">
            <span className={`flex h-4 w-4 items-center justify-center rounded-full border shrink-0 ${selected ? "border-emerald-600" : "border-slate-300"}`}>
                {selected && <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />}
            </span>
            <span className="min-w-0">
                <span className="block font-bold text-xs text-slate-900">{method}</span>
                <span className="block text-[10px] text-slate-400">{description}</span>
            </span>
        </span>
        {badge ? <span className="text-[10px] font-bold text-slate-500 bg-slate-100 rounded px-2 py-0.5">{badge}</span> : <PaymentMarks />}
    </button>
);

const CheckoutDeliveryPayment = ({ settings, error, addressState, paymentState }) => {
    const {
        name, setName, phone, setPhone, house, setHouse, street, setStreet,
        landmark, setLandmark, city, setCity, pincode, setPincode,
        isEditingAddress, setIsEditingAddress, savedAddresses,
    } = addressState;
    const { payment, setPayment, isChangingPayment, setIsChangingPayment } = paymentState;
    const isClosed = settings.restaurantOpen === false || settings.isEffectiveOpen === false;

    return (
        <section className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-2xs lg:order-2">
            <header className="mb-3.5 flex items-center gap-2.5 border-b border-slate-100 pb-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                </span>
                <span>
                    <h1 className="text-sm sm:text-base font-bold leading-tight tracking-tight text-slate-900">Delivery &amp; Payment</h1>
                    <span className="text-[11px] text-slate-400">Where &amp; how to deliver</span>
                </span>
            </header>

            {isClosed && (
                <div className="mb-3 flex items-start gap-2 rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs text-rose-950">
                    <span className="mt-1 h-2 w-2 shrink-0 animate-pulse rounded-full bg-rose-600" />
                    <span>
                        <strong className="block text-rose-900">Restaurant Currently Closed for Orders</strong>
                        <span className="text-[11px] text-rose-800">{getClosedStoreNotice(settings)}</span>
                    </span>
                </div>
            )}

            <section className={`${CHECKOUT_CARD_CLASS} mb-3`}>
                <div className="flex items-center justify-between pb-2">
                    <h2 className="text-xs font-bold text-slate-800">Delivery Address</h2>
                    <button type="button" onClick={() => setIsEditingAddress(!isEditingAddress)} className={EDIT_ACTION_CLASS}>
                        <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                        </svg>
                        <span>{isEditingAddress ? "Close" : "Change address"}</span>
                    </button>
                </div>

                {!isEditingAddress ? (
                    <div className="flex items-start justify-between gap-2.5 rounded-lg border border-slate-100 bg-slate-50/70 p-2.5">
                        <div className="flex min-w-0 items-start gap-2.5">
                            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0h6" />
                                </svg>
                            </span>
                            <span className="min-w-0">
                                <span className="flex items-center gap-2">
                                    <strong className="truncate text-xs text-slate-900">{name}</strong>
                                    <span className="shrink-0 text-[11px] font-medium text-slate-500">+91 {phone}</span>
                                </span>
                                <span className="mt-0.5 block break-words text-[11px] leading-snug text-slate-600">
                                    {house}, {street}{landmark ? `, Near ${landmark}` : ""}{city ? `, ${city}` : ""}
                                </span>
                                <span className="mt-0.5 block font-mono text-[10px] text-slate-400">PIN: {pincode}</span>
                            </span>
                        </div>
                        <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full border border-emerald-200/70 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                            <svg className="h-2.5 w-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                            Saved
                        </span>
                    </div>
                ) : (
                    <div className="mt-2.5 space-y-2.5 border-t border-slate-100 pt-2.5">
                        {savedAddresses.length > 0 && (
                            <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-2">
                                <p className="mb-1 text-[10px] font-bold text-slate-600">Pick Saved Address:</p>
                                <div className="space-y-1">
                                    {savedAddresses.map((addr, idx) => (
                                        <button key={`${addr.pincode}-${idx}`} type="button" onClick={() => {
                                            setName(addr.name || name);
                                            setPhone(addr.phone || phone);
                                            setHouse(addr.house || "");
                                            setStreet(addr.street || "");
                                            setLandmark(addr.landmark || "");
                                            setCity(addr.city || "Noida");
                                            setPincode(addr.pincode || "");
                                            setIsEditingAddress(false);
                                        }} className="w-full rounded-md border border-slate-200 bg-white px-2 py-1 text-left text-xs transition hover:border-emerald-500 hover:bg-emerald-50/40">
                                            <span className="text-[11px] font-bold text-slate-800">{addr.label || `${addr.house}, ${addr.street}`}</span>
                                            <span className="block text-[10px] text-slate-400">{addr.city} • {addr.pincode}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="grid gap-2 sm:grid-cols-2">
                            <AddressField label="Full Name *" value={name} onChange={(event) => setName(event.target.value)} />
                            <AddressField label="Phone *" type="tel" maxLength={10} inputMode="numeric" value={phone} onChange={(event) => setPhone(event.target.value.replace(/\D/g, ""))} />
                        </div>
                        <AddressField label="Flat / House / Building *" value={house} onChange={(event) => setHouse(event.target.value)} />
                        <AddressField label="Street / Area *" value={street} onChange={(event) => setStreet(event.target.value)} />
                        <AddressField label="Landmark (optional)" required={false} value={landmark} onChange={(event) => setLandmark(event.target.value)} />
                        <div className="grid gap-2 sm:grid-cols-2">
                            <AddressField label="City *" value={city} onChange={(event) => setCity(event.target.value)} />
                            <AddressField label="PIN Code *" maxLength={6} inputMode="numeric" mono value={pincode} onChange={(event) => setPincode(event.target.value.replace(/\D/g, ""))} />
                        </div>
                        <button type="button" onClick={() => setIsEditingAddress(false)} className="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-emerald-700">
                            Save Address
                        </button>
                    </div>
                )}
            </section>

            <section className={CHECKOUT_CARD_CLASS}>
                <div className="flex items-center justify-between pb-2">
                    <h2 className="text-xs font-bold text-slate-800">Payment Method</h2>
                    <button type="button" onClick={() => setIsChangingPayment(!isChangingPayment)} className={EDIT_ACTION_CLASS}>
                        <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                        </svg>
                        <span>{isChangingPayment ? "Close" : "Change"}</span>
                    </button>
                </div>

                {!isChangingPayment ? (
                    <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50/70 p-2.5">
                        <span className="flex min-w-0 items-center gap-2.5">
                            <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 border-emerald-600"><span className="h-1.5 w-1.5 rounded-full bg-emerald-600" /></span>
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600">
                                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><rect x="2" y="5" width="20" height="14" rx="2" /><line x1="2" y1="10" x2="22" y2="10" /></svg>
                            </span>
                            <span className="min-w-0">
                                <strong className="block truncate text-xs text-slate-900">{payment}</strong>
                                <span className="block truncate text-[10px] text-slate-400">{payment === "Online Payment" ? "UPI, Card, Net Banking" : "Pay cash / UPI on arrival"}</span>
                            </span>
                        </span>
                        {payment === "Online Payment" && <PaymentMarks />}
                    </div>
                ) : (
                    <div className="mt-2.5 space-y-2 border-t border-slate-100 pt-2.5">
                        <PaymentOption method="Online Payment" description="UPI, Credit/Debit Card, Net Banking" selected={payment === "Online Payment"} onSelect={() => { setPayment("Online Payment"); setIsChangingPayment(false); }} />
                        <PaymentOption method="Cash on Delivery" description="Pay cash or scan UPI QR upon arrival" badge="COD" selected={payment === "Cash on Delivery"} onSelect={() => { setPayment("Cash on Delivery"); setIsChangingPayment(false); }} />
                    </div>
                )}
            </section>

            {error && (
                <div role="alert" className="mt-3 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                    <span className="text-sm font-bold">⚠</span><span>{error}</span>
                </div>
            )}
        </section>
    );
};

export default CheckoutDeliveryPayment;
