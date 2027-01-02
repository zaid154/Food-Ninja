import { getClosedStoreNotice } from "../../utils/storeNotices";

const FIELD_LABEL_CLASS = "block text-[11px] font-semibold text-slate-600 mb-1";
const FIELD_INPUT_CLASS = "w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-[#E23744] focus:bg-white focus:ring-2 focus:ring-red-500/10";
const EDIT_ACTION_CLASS = "text-xs font-semibold text-[#E23744] hover:text-red-700 flex items-center gap-1 transition cursor-pointer";
const CHECKOUT_SECTION_CLASS = "pb-4 mb-4 border-b border-slate-100";

const AddressField = ({ label, value, onChange, placeholder = "", type = "text", maxLength, inputMode, mono = false, required = true }) => (
    <label className="block">
        <span className={FIELD_LABEL_CLASS}>{label}</span>
        <input
            type={type}
            required={required}
            maxLength={maxLength}
            inputMode={inputMode}
            placeholder={placeholder}
            value={value}
            onChange={onChange}
            className={`${FIELD_INPUT_CLASS}${mono ? " font-mono tracking-wide" : ""}`}
        />
    </label>
);

const PaymentOption = ({ method, selected, description, badge, onSelect }) => (
    <button
        type="button"
        onClick={onSelect}
        aria-pressed={selected}
        className={`w-full p-3 rounded-xl border flex items-center justify-between gap-2.5 text-left transition cursor-pointer ${selected ? "border-[#E23744] bg-red-50/40 ring-1 ring-[#E23744]/20" : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60"}`}
    >
        <span className="flex items-center gap-2.5 min-w-0">
            <span className={`flex h-4 w-4 items-center justify-center rounded-full border shrink-0 ${selected ? "border-[#E23744]" : "border-slate-300"}`}>
                {selected && <span className="h-2 w-2 rounded-full bg-[#E23744]" />}
            </span>
            <span className="min-w-0">
                <span className="block font-bold text-xs text-slate-900">{method}</span>
                <span className="block text-[11px] text-slate-500">{description}</span>
            </span>
        </span>
        {badge && (
            <span className={`shrink-0 rounded-md px-2 py-0.5 text-[10px] font-bold ${selected ? "bg-red-100 text-[#E23744]" : "bg-slate-100 text-slate-600"}`}>
                {badge}
            </span>
        )}
    </button>
);

const CheckoutDeliveryPayment = ({ settings, error, addressState, paymentState }) => {
    const {
        name, setName, phone, setPhone, house, setHouse, street, setStreet,
        landmark, setLandmark, city, setCity, pincode, setPincode,
        isEditingAddress, setIsEditingAddress, savedAddresses,
        onSaveAddress, savingAddress,
    } = addressState;
    const { payment, setPayment } = paymentState;
    const isClosed = settings.restaurantOpen === false || settings.isEffectiveOpen === false;

    return (
        <section className="min-w-0 w-full rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-6 shadow-xs lg:order-1">
            <header className="mb-4 flex items-center gap-3 border-b border-slate-100 pb-3.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-50 text-[#E23744]">
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                </span>
                <span>
                    <h2 className="text-sm sm:text-base font-bold leading-tight text-slate-900">Delivery &amp; Payment</h2>
                    <span className="text-xs text-slate-400">Add your address and choose how to pay</span>
                </span>
            </header>

            {isClosed && (
                <div className="mb-4 flex items-start gap-2 rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs text-rose-950">
                    <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-rose-600" />
                    <span>
                        <strong className="block text-rose-900">Kitchen Currently Closed for Orders</strong>
                        <span className="text-[11px] text-rose-800">{getClosedStoreNotice(settings)}</span>
                    </span>
                </div>
            )}

            <section className={CHECKOUT_SECTION_CLASS}>
                <div className="flex items-center justify-between pb-2">
                    <div className="flex items-center gap-2">
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-red-50 text-[11px] font-extrabold text-[#E23744]">1</span>
                        <h3 className="text-xs sm:text-sm font-bold text-slate-900">Delivery Address</h3>
                    </div>
                    <button type="button" onClick={() => setIsEditingAddress(!isEditingAddress)} className={EDIT_ACTION_CLASS}>
                        <span>{isEditingAddress ? "Close" : "Change"}</span>
                    </button>
                </div>

                {!isEditingAddress ? (
                    <div className="pl-7 min-w-0 text-xs text-slate-600">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                            <strong className="text-slate-900">{name}</strong>
                            <span className="text-slate-400">•</span>
                            <span className="font-medium text-slate-600">+91 {phone}</span>
                        </div>
                        <p className="mt-0.5 break-words [overflow-wrap:anywhere] leading-relaxed text-slate-500">
                            {house}, {street}{landmark ? `, Near ${landmark}` : ""}{city ? `, ${city}` : ""} — <span className="font-mono text-[11px] text-slate-500">{pincode}</span>
                        </p>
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
                                        }} className="w-full rounded-md border border-slate-200 bg-white px-2 py-1 text-left text-xs transition hover:border-red-500 hover:bg-red-50/40">
                                            <span className="text-[11px] font-bold text-slate-800">{addr.label || `${addr.house}, ${addr.street}`}</span>
                                            <span className="block text-[10px] text-slate-400">{addr.city} • {addr.pincode}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="grid gap-3 sm:grid-cols-2">
                            <AddressField label="Full Name *" placeholder="Full name" value={name} onChange={(event) => setName(event.target.value)} />
                            <AddressField label="Phone *" placeholder="10-digit mobile number" type="tel" maxLength={10} inputMode="numeric" value={phone} onChange={(event) => setPhone(event.target.value.replace(/\D/g, ""))} />
                        </div>
                        <AddressField label="Flat / House / Building *" placeholder="House / Flat No., Building" value={house} onChange={(event) => setHouse(event.target.value)} />
                        <AddressField label="Street / Area *" placeholder="Street, Sector, or Locality" value={street} onChange={(event) => setStreet(event.target.value)} />
                        <AddressField label="Landmark (optional)" placeholder="Nearby landmark" required={false} value={landmark} onChange={(event) => setLandmark(event.target.value)} />
                        <div className="grid gap-3 sm:grid-cols-2">
                            <AddressField label="City *" placeholder="City" value={city} onChange={(event) => setCity(event.target.value)} />
                            <AddressField label="PIN Code *" placeholder="6-digit PIN" maxLength={6} inputMode="numeric" mono value={pincode} onChange={(event) => setPincode(event.target.value.replace(/\D/g, ""))} />
                        </div>
                        <div className="pt-1">
                            <button
                                type="button"
                                disabled={savingAddress}
                                onClick={onSaveAddress}
                                className="cursor-pointer rounded-xl bg-[#E23744] px-4 py-2 text-xs font-bold text-white shadow-2xs transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {savingAddress ? "Saving..." : "Save Address"}
                            </button>
                        </div>
                    </div>
                )}
            </section>

            <section>
                <div className="flex items-center gap-2 pb-3">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-red-50 text-[11px] font-extrabold text-[#E23744]">2</span>
                    <h3 className="text-xs sm:text-sm font-bold text-slate-900">Payment Method</h3>
                </div>

                <div className="grid gap-2.5 sm:grid-cols-2">
                    <PaymentOption
                        method="Online Payment"
                        description="UPI, Cards, Net Banking"
                        badge="UPI / Card"
                        selected={payment === "Online Payment"}
                        onSelect={() => setPayment("Online Payment")}
                    />
                    <PaymentOption
                        method="Cash on Delivery"
                        description="Pay cash or UPI on arrival"
                        badge="COD"
                        selected={payment === "Cash on Delivery"}
                        onSelect={() => setPayment("Cash on Delivery")}
                    />
                </div>
            </section>

            {error && (
                <div role="alert" className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                    {error}
                </div>
            )}
        </section>
    );
};

export default CheckoutDeliveryPayment;
