import { DEFAULT_STORE_SETTINGS } from "../../utils/Constants";

const SettingsLivePreview = ({
  isOpen,
  onClose,
  mode,
  onModeChange,
  settings,
  isPreviewOpen,
  previewDate,
  previewItems,
  previewQuantity,
  previewSubtotal,
  previewDelivery,
  previewPackagingFee,
  previewTax,
  previewPricing,
  previewGrandTotal,
  previewBannerText,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Live POS KOT and bill preview"
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="space-y-2.5 pb-2.5 border-b border-slate-100">
          <div className="flex items-center justify-between gap-2 text-xs font-bold text-slate-800">
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-600 animate-pulse" />
              <span>POS KOT &amp; Bill Preview</span>
            </div>
            <button type="button" onClick={onClose} aria-label="Close bill preview" className="rounded-md px-2 py-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer">
              ✕
            </button>
          </div>
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 text-[10px] font-bold" aria-label="Preview type">
            {[["kot", "KOT"], ["customer", "Bill"]].map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => onModeChange(val)}
                aria-pressed={mode === val}
                className={`rounded-lg px-1.5 py-2 transition cursor-pointer ${mode === val ? "bg-white text-emerald-800 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}
              >
                <span className="block">{label}</span>
                <span className="mt-0.5 block text-[8px] font-medium opacity-70">{val === "kot" ? "Kitchen copy" : "Customer copy"}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-2.5 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-2.5 font-mono text-[10px] leading-tight text-slate-800 space-y-1.5">
          <div className="max-h-[62vh] overflow-y-auto pr-1">
            <div className="border-b border-dashed border-slate-300 pb-1.5 text-center">
              <h3 className="text-sm font-black uppercase tracking-wider text-slate-900">{settings.restaurantName || "FOOD NINJA"}</h3>
              {mode !== "kot" && <p className="mt-0.5 text-[9px] font-bold uppercase tracking-widest text-slate-500">Tax Invoice &amp; Delivery Bill</p>}
              {mode === "customer" && (
                <>
                  <p className="mt-1 text-[9px] font-semibold text-slate-600">FSSAI: {settings.fssaiNumber || DEFAULT_STORE_SETTINGS.fssaiNumber}</p>
                  <p className="text-[9px] font-semibold text-slate-600">GSTIN: {settings.gstinNumber || DEFAULT_STORE_SETTINGS.gstinNumber}</p>
                  {settings.storeAddress && <p className="mt-1 truncate text-[8.5px] text-slate-400">{settings.storeAddress}</p>}
                  {settings.storePhone && <p className="text-[8.5px] text-slate-400">Phone: {settings.storePhone}</p>}
                </>
              )}
            </div>

            <div className="space-y-1 border-b border-dashed border-slate-300 py-1.5 text-[10px]">
              <div className="flex justify-between gap-2">
                <span className="font-bold">{mode === "kot" ? "KOT #PREVIEW" : "ORDER #PREVIEW"}</span>
                <span className="shrink-0 text-slate-400">{previewDate}</span>
              </div>
              <div className="flex justify-between gap-2"><span className="font-bold text-slate-600">TYPE</span><span>Home Delivery</span></div>
              <div><span className="font-bold text-slate-600">CUSTOMER: </span><span className="font-bold">Sample Customer</span></div>
              <div><span className="font-bold text-slate-600">PHONE: </span>+91 98XXX XXXXX</div>
              <div className="break-words"><span className="font-bold text-slate-600">ADDRESS: </span>Flat 402, Sample Tower, Sector 62, Noida</div>
              {mode === "kot" ? (
                <>
                  <div className="flex justify-between gap-2"><span className="font-bold text-slate-600">STATUS</span><span>New order</span></div>
                  <div className="rounded-md bg-amber-50 px-2 py-1"><span className="font-bold">KITCHEN NOTE:</span> No special instructions</div>
                </>
              ) : (
                <>
                  <div className="flex justify-between gap-2"><span className="font-bold text-slate-600">PAYMENT MODE</span><span className="font-bold">Cash on Delivery</span></div>
                  <div className="flex justify-between gap-2"><span className="font-bold text-slate-600">PAYMENT STATUS</span><span className="font-bold text-amber-800">Pending · Collect ₹{previewGrandTotal}</span></div>
                </>
              )}
            </div>

            <table className="w-full border-b border-dashed border-slate-300 text-[9px]">
              <thead>
                <tr className="border-b border-dashed border-slate-200 text-[8px] font-bold text-slate-500">
                  <th className="py-1 text-left">ITEM</th>
                  <th className="w-7 py-1 text-center">QTY</th>
                  {mode !== "kot" && (
                    <>
                      <th className="w-10 py-1 text-right">RATE</th>
                      <th className="w-12 py-1 text-right">TOTAL</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {previewItems.map((item) => (
                  <tr key={item.name}>
                    <td className="py-1.5 pr-1 font-semibold text-slate-800">
                      {item.name}
                      <span className="block text-[8px] font-normal text-slate-500">{item.portionSize}</span>
                    </td>
                    <td className="py-1.5 text-center font-bold">{item.quantity}</td>
                    {mode !== "kot" && (
                      <>
                        <td className="py-1.5 text-right">₹{item.price}</td>
                        <td className="py-1.5 text-right font-bold">₹{item.quantity * item.price}</td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>

            {mode !== "kot" && (
              <div>
                <div className="space-y-1 py-1 text-[10px]">
                  <div className="flex justify-between text-slate-600"><span>Item Subtotal ({previewItems.length} items · {previewQuantity} qty)</span><span>₹{previewSubtotal}</span></div>
                  <div className="flex justify-between text-slate-600"><span>Delivery Fee</span><span>{previewDelivery === 0 ? "FREE" : `₹${previewDelivery}`}</span></div>
                  {mode === "customer" && (
                    <>
                      <div className="flex justify-between text-slate-600"><span>Packaging / Handling</span><span>₹{previewPackagingFee}</span></div>
                      <div className="flex justify-between text-slate-600"><span>GST ({settings.taxRate ?? 5}%)</span><span>₹{previewTax}</span></div>
                      <div className="flex justify-between text-emerald-700"><span>Discount</span><span>−₹{previewPricing.discountAmount}</span></div>
                    </>
                  )}
                  <div className="flex justify-between border-t border-slate-300 pt-1 text-xs font-black text-slate-900">
                    <span>GRAND TOTAL</span><span className="text-emerald-700">₹{previewGrandTotal}</span>
                  </div>
                </div>

                <div className="mt-1 rounded-lg border border-amber-300 bg-amber-50 p-1.5 text-center text-[9px] text-amber-950">
                  <span className="block font-black">CASH TO COLLECT: ₹{previewGrandTotal}</span>
                  <span className="text-[8px] text-slate-600">Rider: collect exact cash on handover</span>
                </div>
                {mode === "customer" && (
                  <>
                    <div className="flex justify-between border-t border-dashed border-slate-300 pt-1.5 text-[8px] text-slate-500"><span>Rider: ______________</span><span>Customer: ______________</span></div>
                    <div className="border-t border-dashed border-slate-300 pt-1.5 text-center text-[8px] text-slate-500">
                      <p className="font-bold">CUSTOMER TAX INVOICE &amp; DELIVERY BILL</p>
                      <p>Thank you for ordering with {settings.restaurantName || "Food Ninja"}!</p>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {!isPreviewOpen ? (
          <div className="mt-3 p-3 rounded-xl bg-rose-50/90 border border-rose-300 text-xs text-rose-950">
            <span className="text-[10px] font-black text-rose-700 uppercase tracking-wider block mb-1">Closed Storefront Banner:</span>
            <p className="text-[11px] font-semibold leading-snug">{previewBannerText}</p>
          </div>
        ) : settings.announcement ? (
          <div className="mt-3 p-3 rounded-xl bg-emerald-50/80 border border-emerald-200/80 text-xs text-emerald-900">
            <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block mb-0.5">Storefront Banner Preview:</span>
            <p className="text-[11px] font-medium leading-snug">{settings.announcement}</p>
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default SettingsLivePreview;
