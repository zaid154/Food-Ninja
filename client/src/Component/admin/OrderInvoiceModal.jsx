import { useState, useEffect } from "react";
import { getSavedOrderPricing, formatPortionLabel } from "../../utils/orderPricing";
import { DEFAULT_STORE_SETTINGS } from "../../utils/Constants";
import { fetchStoreSettings } from "../../utils/settingsClient";

const escapeHtml = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const printHtml = (html) => {
  const iframe = document.createElement("iframe");
  iframe.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
  document.body.appendChild(iframe);
  const doc = iframe.contentWindow.document;
  doc.open();
  doc.write(html);
  doc.close();
  iframe.contentWindow.focus();
  setTimeout(() => {
    iframe.contentWindow.print();
    setTimeout(() => document.body.removeChild(iframe), 1000);
  }, 250);
};

const OrderInvoiceModal = ({ order, onClose, initialMode = "kot", customerOnly = false }) => {
  const [settings, setSettings] = useState({
    restaurantName: DEFAULT_STORE_SETTINGS.restaurantName,
    fssaiNumber: DEFAULT_STORE_SETTINGS.fssaiNumber,
    gstinNumber: DEFAULT_STORE_SETTINGS.gstinNumber,
    storeAddress: DEFAULT_STORE_SETTINGS.storeAddress,
    storePhone: DEFAULT_STORE_SETTINGS.storePhone,
  });
  const [printMode, setPrintMode] = useState(customerOnly ? "bill" : initialMode);

  useEffect(() => setPrintMode(customerOnly ? "bill" : initialMode), [initialMode, customerOnly, order?.id]);

  useEffect(() => {
    fetchStoreSettings().then((s) => {
      if (s) setSettings(s);
    });
  }, []);

  if (!order) return null;

  const items = order.items || [];
  const pricing = getSavedOrderPricing(order);
  const { subtotal, deliveryFee, packagingFee, taxRate, taxes, discountAmount, grandTotal } = pricing;
  const itemCount = items.reduce((count, item) => count + Number(item.quantity || 1), 0);

  const isPaidOnline = Boolean(
    order.payment && (
      order.payment.toLowerCase().includes("online") ||
      order.payment.toLowerCase().includes("upi") ||
      order.payment.toLowerCase().includes("card") ||
      order.payment.toLowerCase().includes("netbanking") ||
      order.payment.toLowerCase().includes("prepaid")
    )
  );
  const isCod = !isPaidOnline;
  const isDemoPayment = String(order.paymentMethod || "").toLowerCase().includes("demo")
    || String(order.razorpayPaymentId || "").startsWith("pay_demo_");

  const getPaymentBadgeText = () => {
    if (isCod) return `COD: COLLECT ₹${grandTotal}`;
    if (isDemoPayment) return "DEMO / TEST PAYMENT";
    return "PAID ONLINE (₹0 DUE)";
  };

  const getCollectionBanner = () => {
    if (isCod) return `★ CASH TO COLLECT: ₹${grandTotal} ★`;
    if (isDemoPayment) return `✓ DEMO / TEST PAYMENT — ₹${grandTotal}`;
    return "✓ PAID ONLINE — ₹0 TO COLLECT";
  };

  const paymentBadgeText = getPaymentBadgeText();
  const collectionBannerText = getCollectionBanner();
  const modeBadgeText = printMode === "kot" ? "KITCHEN COPY" : paymentBadgeText;

  const handlePrint = () => {
    const resName = escapeHtml((settings.restaurantName || "FOOD NINJA").toUpperCase());
    const safeOrderId = escapeHtml(order.id);
    const safeOrderDate = escapeHtml(order.date || "Today");
    const safeStatus = escapeHtml(order.status || "Placed");
    const safeCustomer = escapeHtml(order.customerName || "Customer");
    const safePhone = escapeHtml(order.phone || "");
    const safeAddress = escapeHtml(order.address || "");
    const safeNote = escapeHtml(order.specialInstructions || order.notes || "No special instructions");
    const safePaymentStatus = escapeHtml(order.paymentStatus || "Paid");
    const safePaymentMethod = escapeHtml(order.paymentMethod || "Online");
    const safePaymentId = escapeHtml(order.razorpayPaymentId || "Not available");
    const safeStoreAddress = escapeHtml((settings.storeAddress || "AUTHENTIC RESTAURANT & FAST KITCHEN").toUpperCase());
    const safeFssai = escapeHtml(settings.fssaiNumber || DEFAULT_STORE_SETTINGS.fssaiNumber);
    const safeGstin = escapeHtml(settings.gstinNumber || DEFAULT_STORE_SETTINGS.gstinNumber);
    const safeStorePhone = escapeHtml(settings.storePhone || "");

    if (printMode === "kot") {
      const kotItems = items.map((item) => {
        const qty = Number(item.quantity || 1);
        const safeItemName = escapeHtml(item.name || item.title);
        const safePortion = item.portionSize ? escapeHtml(formatPortionLabel(item.portionSize, item)) : "";
        return `<tr><td>${safeItemName}${safePortion ? `<br><small>${safePortion}</small>` : ""}</td><td class="qty">${qty}</td></tr>`;
      }).join("");

      return printHtml(`<!doctype html><html><head><meta charset="utf-8"><title>KOT_${safeOrderId}</title><style>
        @page{size:80mm auto;margin:0}body{width:74mm;margin:0 auto;padding:4mm 2mm;font:12px/1.4 'Courier New',monospace;color:#000}
        h2,p{margin:0}.center{text-align:center}.row{display:flex;justify-content:space-between;margin:4px 0}.line{border-top:1px dashed #000;margin:7px 0}
        table{width:100%;border-collapse:collapse;margin-top:6px}th,td{padding:5px 2px;border-bottom:1px dashed #aaa;text-align:left}th{font-size:10px}.qty{text-align:right;font-size:15px;font-weight:bold;width:30px}small{font-size:10px}
      </style></head><body>
        <div class="center"><h2>${resName}</h2><p><b>KITCHEN ORDER TICKET</b></p></div><div class="line"></div>
        <div class="row"><b>ORDER #${safeOrderId}</b><span>${safeOrderDate}</span></div>
        <div class="row"><b>STATUS</b><span>${safeStatus}</span></div>
        <p><b>TYPE:</b> HOME DELIVERY</p><p><b>CUSTOMER:</b> ${safeCustomer}</p>
        <p><b>PHONE:</b> +91 ${safePhone}</p><p><b>DELIVERY:</b> ${safeAddress}</p>
        <div class="line"></div><table><thead><tr><th>ITEM</th><th class="qty">QTY</th></tr></thead><tbody>${kotItems}</tbody></table>
        <div class="line"></div><p><b>NOTE:</b> ${safeNote}</p>
      </body></html>`);
    }

    const billItems = items.map((it) => {
      const price = Number(it.price ?? it.caloriesPerServing ?? 0);
      const qty = Number(it.quantity || 1);
      const safeItemName = escapeHtml(it.name || it.title);
      const safePortion = it.portionSize ? escapeHtml(it.portionSize) : "";
      return `<tr><td class="text-left font-bold">${safeItemName}${safePortion ? `<br><span style="font-size:9px;font-weight:normal">${safePortion} Plate</span>` : ""}</td><td class="text-center">${qty}</td><td class="text-right">₹${price}</td><td class="text-right font-bold">₹${price * qty}</td></tr>`;
    }).join("");

    const billDate = escapeHtml(order.date || new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }));

    const pageRule = customerOnly
      ? `@page{size:A4 auto;margin:12mm}@media print{html,body{width:auto;margin:0!important;padding:0!important;background:#fff!important;color:#000!important}}
      body{font-family:'Courier New',Courier,monospace;max-width:420px;margin:0 auto;padding:12px;font-size:12px;line-height:1.4;color:#000}`
      : `@page{size:80mm auto;margin:0mm}@media print{html,body{width:80mm;margin:0!important;padding:0!important;background:#fff!important;color:#000!important}}
      body{font-family:'Courier New',Courier,monospace;width:74mm;margin:0 auto;padding:4mm 2mm;font-size:11px;line-height:1.35;color:#000}`;

    printHtml(`<!DOCTYPE html><html><head><meta charset="utf-8"/><title>Bill_${safeOrderId}</title><style>
      ${pageRule}
      .text-center{text-align:center}.text-right{text-align:right}.text-left{text-align:left}.font-bold{font-weight:bold}.divider{border-top:1px dashed #000;margin:6px 0}.double-divider{border-top:2px dashed #000;margin:6px 0}.row{display:flex;justify-content:space-between;flex-wrap:wrap;gap:4px;margin:2px 0}
      table{width:100%;border-collapse:collapse;margin:4px 0}th{border-bottom:1px dashed #000;padding:3px 0;font-size:10px;text-transform:uppercase}td{padding:3px 0;font-size:11px;vertical-align:top}
    </style></head><body>
      <div class="text-center">
        <h2 style="margin:0;font-size:18px;font-weight:900;">${resName}</h2>
        <div style="font-size:9px;margin-top:2px;">${safeStoreAddress}</div>
        <div style="font-size:9px;color:#333;margin-top:2px;">FSSAI: ${safeFssai} • GSTIN: ${safeGstin}</div>
        ${safeStorePhone ? `<div style="font-size:9px;color:#444;margin-top:1px;">PHONE: ${safeStorePhone}</div>` : ""}
        <div class="double-divider"></div><div style="font-size:11px;font-weight:bold;">TAX INVOICE & DELIVERY BILL</div><div class="divider"></div>
      </div>
      <div style="font-size:10.5px;margin:4px 0;">
        <div class="row"><span class="font-bold">ORDER ID: #${safeOrderId}</span><span>${billDate}</span></div>
        <div class="row" style="margin-top:3px;align-items:center;">
          <span>TYPE: HOME DELIVERY</span>
          <span style="border:1.5px solid #000;padding:1px 6px;font-weight:bold;font-size:10px;">${paymentBadgeText}</span>
        </div>
        <div class="divider"></div>
        <div><span class="font-bold">CUSTOMER:</span> ${safeCustomer}</div>
        <div><span class="font-bold">PHONE:</span> +91 ${safePhone}</div>
        <div><span class="font-bold">ADDRESS:</span> ${safeAddress}</div>
        ${isPaidOnline ? `
          <div><span class="font-bold">PAYMENT:</span> ${isDemoPayment ? "PAID (DEMO / TEST)" : safePaymentStatus} (${isDemoPayment ? "Demo" : safePaymentMethod})</div>
          <div style="overflow-wrap:anywhere;"><span class="font-bold">ID:</span> ${safePaymentId}</div>
        ` : ""}
      </div>
      <div class="divider"></div>
      <table><thead><tr><th class="text-left">ITEM</th><th class="text-center" style="width:25px;">QTY</th><th class="text-right" style="width:40px;">PRICE</th><th class="text-right" style="width:45px;">TOTAL</th></tr></thead><tbody>${billItems}</tbody></table>
      <div class="divider"></div>
      <div>
        <div class="row"><span>Item Subtotal (${itemCount} items)</span><span>₹${subtotal}</span></div>
        <div class="row"><span>Delivery Charges</span><span>${deliveryFee === 0 ? "FREE" : "₹" + deliveryFee}</span></div>
        ${pricing.hasCompleteBreakdown ? `
          <div class="row"><span>Packaging</span><span>₹${packagingFee}</span></div>
          <div class="row"><span>GST (${taxRate}%)</span><span>₹${taxes}</span></div>
          ${discountAmount > 0 ? `<div class="row"><span>Discount</span><span>−₹${discountAmount}</span></div>` : ""}
        ` : ""}
        <div class="double-divider"></div>
        <div class="row font-bold" style="font-size:14px;"><span>NET PAYABLE</span><span>₹${grandTotal}</span></div>
        <div class="double-divider"></div>
      </div>
      <div style="border:1.5px solid #000;padding:5px 6px;margin:6px 0;text-align:center;">
        <div style="font-size:12px;font-weight:900;">${collectionBannerText}</div>
        <div style="font-size:8.5px;font-weight:bold;margin-top:2px;">${isCod ? "RIDER: Collect exact cash from customer before food handover" : "RIDER: Order prepaid online. Do NOT collect cash from customer"}</div>
      </div>
      <div class="row" style="font-size:9px;margin-top:6px;padding-top:4px;border-top:1px dashed #000;"><span>Rider: ___________</span><span>Customer: ___________</span></div>
      <div class="divider"></div>
      <div class="text-center" style="font-size:9px;margin-top:6px;">
        <div class="font-bold">*** CUSTOMER TAX INVOICE & DELIVERY BILL ***</div>
        <div>Thank you for ordering with ${resName}!</div>
      </div>
    </body></html>`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-3 sm:p-4 overflow-hidden" onClick={onClose}>
      <div className="relative flex w-full max-w-[380px] flex-col overflow-hidden rounded-xl border border-slate-300 bg-white text-slate-900 shadow-2xl duration-200" style={{ maxHeight: "min(78dvh, 640px)" }} onClick={(e) => e.stopPropagation()}>
        <div className="flex shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 py-2.5 text-xs">
          <span className="font-bold text-slate-700 flex items-center gap-1.5 text-xs">
            <svg className="h-3.5 w-3.5 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
            </svg>
            <span>{customerOnly ? "Order Tax Invoice" : (printMode === "kot" ? "80mm Kitchen Slip" : "80mm Customer Bill")}</span>
          </span>
          <button type="button" onClick={onClose} className="flex h-6 w-6 items-center justify-center rounded-full text-slate-400 hover:bg-slate-200 hover:text-slate-700 transition cursor-pointer" aria-label="Close">
            ✕
          </button>
        </div>

        {!customerOnly && (
          <div className="grid grid-cols-2 gap-1 border-b border-slate-200 bg-slate-50 p-2 text-[10px] font-bold">
            {[["kot", "KOT · Kitchen"], ["bill", "Bill · Customer"]].map(([mode, label]) => (
              <button key={mode} type="button" onClick={() => setPrintMode(mode)} aria-pressed={printMode === mode} className={`rounded-lg px-2 py-2 transition ${printMode === mode ? "bg-white text-red-800 shadow-sm" : "text-slate-500 hover:bg-white"}`}>
                {label}
              </button>
            ))}
          </div>
        )}

        <div id="printable-thermal-slip" className="min-h-0 flex-1 overflow-y-auto bg-white p-3 font-mono text-slate-800 text-[11px] leading-tight">
          <div className="text-center pb-2 border-b border-dashed border-slate-300">
            <h2 className="text-base font-black tracking-wider text-slate-900 uppercase">{settings.restaurantName || "FOOD NINJA"}</h2>
            <p className="text-[9.5px] font-bold text-slate-600 uppercase tracking-widest mt-0.5">{printMode === "kot" ? "Kitchen Order Ticket" : "Tax Invoice & Delivery Bill"}</p>
            {printMode === "bill" && <p className="text-[9px] text-slate-400 mt-0.5 font-mono">FSSAI: {settings.fssaiNumber || DEFAULT_STORE_SETTINGS.fssaiNumber} • GST: {settings.gstinNumber || DEFAULT_STORE_SETTINGS.gstinNumber}</p>}
            {settings.storeAddress && <p className="text-[8.5px] text-slate-400 mt-0.5 truncate">{settings.storeAddress}</p>}
          </div>

          <div className="py-2.5 border-b border-dashed border-slate-300 space-y-1.5 text-[10.5px]">
            <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
              <span className="font-extrabold text-slate-900 text-[11px] whitespace-nowrap">ORDER #{order.id}</span>
              <span className="text-slate-500 text-[9.5px] whitespace-nowrap">{order.date || "Today"}</span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-1.5 text-[10px]">
              <span className="text-slate-500 font-bold whitespace-nowrap">TYPE: HOME DELIVERY</span>
              <span className="rounded-sm bg-white text-black font-black px-2 py-0.5 border border-slate-500 text-[10px] tracking-wide whitespace-nowrap">
                {modeBadgeText}
              </span>
            </div>
            <div className="pt-1.5 border-t border-slate-100 text-[10.5px] leading-snug">
              <div><span className="font-bold text-slate-600">CUSTOMER: </span><span className="font-extrabold text-slate-900">{order.customerName}</span></div>
              <div><span className="font-bold text-slate-600">PHONE: </span><span className="text-slate-800 font-mono">+91 {order.phone}</span></div>
              <div className="text-slate-700 mt-0.5 break-words"><span className="font-bold text-slate-600">DELIVERY: </span>{order.address}</div>
              {printMode === "bill" && isPaidOnline && (
                <div className="mt-1 border-t border-slate-100 pt-1 text-[9px] leading-snug break-all">
                  <div><span className="font-bold text-slate-600">PAYMENT: </span>{isDemoPayment ? "Paid (Demo / Test)" : (order.paymentStatus || "Paid")}</div>
                  <div><span className="font-bold text-slate-600">ID: </span>{order.razorpayPaymentId || "Not available"}</div>
                </div>
              )}
            </div>
          </div>

          <div className="py-2.5 border-b border-dashed border-slate-300">
            <table className="w-full text-[10.5px]">
              <thead>
                <tr className="border-b border-dashed border-slate-200 text-slate-400 text-[9px] uppercase font-bold">
                  <th className="text-left pb-1">ITEM</th>
                  <th className="text-center pb-1 w-8">QTY</th>
                  {printMode === "bill" && <>
                    <th className="text-right pb-1 w-10">RATE</th>
                    <th className="text-right pb-1 w-12">TOTAL</th>
                  </>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {items.map((it, idx) => {
                  const itemPrice = Number(it.price ?? it.caloriesPerServing ?? 0);
                  const itemQty = Number(it.quantity || 1);
                  return (
                    <tr key={idx} className="py-1">
                      <td className="py-1 text-slate-900 pr-1 font-bold leading-tight">
                        {it.name || it.title}
                        {it.portionSize && <span className="block text-[9px] font-medium text-slate-500">{formatPortionLabel(it.portionSize, it)}</span>}
                      </td>
                      <td className="py-1 text-center text-slate-600">{itemQty}</td>
                      {printMode === "bill" && <>
                        <td className="py-1 text-right text-slate-600">₹{itemPrice}</td>
                        <td className="py-1 text-right font-extrabold text-slate-900">₹{itemPrice * itemQty}</td>
                      </>}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {printMode === "bill" && (
            <div className="py-2 space-y-1 text-[10.5px] border-b border-dashed border-slate-300">
              <div className="flex justify-between text-slate-600"><span>Item Subtotal ({itemCount} items)</span><span>₹{subtotal}</span></div>
              <div className="flex justify-between text-slate-600"><span>Delivery Fee</span><span>{deliveryFee === 0 ? "FREE" : `₹${deliveryFee}`}</span></div>
              {pricing.hasCompleteBreakdown && (
                <>
                  <div className="flex justify-between text-slate-600"><span>Packaging</span><span>₹{packagingFee}</span></div>
                  <div className="flex justify-between text-slate-600"><span>GST ({taxRate}%)</span><span>₹{taxes}</span></div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-700"><span>Discount</span><span>−₹{discountAmount}</span></div>
                  )}
                </>
              )}
              <div className="flex justify-between pt-1.5 border-t border-slate-200 text-sm font-black text-slate-900">
                <span>GRAND TOTAL</span>
                <span className="text-black">₹{grandTotal}</span>
              </div>
            </div>
          )}

          {printMode === "bill" && (
            <>
              <div className="mt-2.5 p-2 rounded-lg border-2 text-center border-slate-800 bg-white text-black">
                <p className="text-xs font-black tracking-wide">
                  {collectionBannerText}
                </p>
                <p className="text-[9.5px] font-semibold mt-0.5 text-slate-700">
                  {isCod ? "Rider Note: Collect exact cash from customer upon food handover" : "Rider Note: Order is prepaid online. Do NOT collect any cash"}
                </p>
              </div>

              <div className="mt-2.5 pt-2 border-t border-dashed border-slate-200 flex justify-between text-[9px] text-slate-500 font-semibold">
                <span>Rider: ___________</span>
                <span>Customer Sign: ___________</span>
              </div>

              <div className="mt-2.5 pt-2 border-t border-dashed border-slate-200 text-center text-[9px] text-slate-400">
                <p className="font-bold text-slate-600">*** CUSTOMER TAX INVOICE & DELIVERY BILL ***</p>
                <p className="mt-0.5">Thank you for ordering with {settings.restaurantName || "Food Ninja"}!</p>
              </div>
            </>
          )}
        </div>

        <div className="flex shrink-0 items-center justify-between gap-2 border-t border-slate-200 bg-white p-3">
          <button type="button" onClick={onClose} className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 transition cursor-pointer text-center">
            Close
          </button>
          <button type="button" onClick={handlePrint} className="flex-[1.5] inline-flex items-center justify-center gap-1.5 rounded-xl bg-red-700 px-3 py-2 text-xs font-bold text-white shadow-sm hover:bg-red-800 transition cursor-pointer">
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
            </svg>
            <span>{customerOnly ? "Print / Save PDF" : `Print ${printMode === "kot" ? "KOT" : "Bill"} (80mm)`}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderInvoiceModal;
