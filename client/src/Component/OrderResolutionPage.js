import { useState, useEffect, useContext } from "react";
import { useParams, Link } from "react-router-dom";
import { useSelector } from "react-redux";
import UserContext from "./Usercontext";
import OrderIssueForm from "./OrderIssueForm";
import { API_BASE_URL, DEFAULT_STORE_SETTINGS } from "../utils/Constants";
import { authFetch } from "../utils/authClient";
import { readArrayStorage } from "../utils/storage";

const OrderResolutionPage = () => {
  const { id } = useParams();
  const { user } = useContext(UserContext);
  const localOrders = useSelector((s) => s.orders.list);

  const [order, setOrder] = useState(() => {
    const match = localOrders.find((o) => String(o.id) === String(id));
    if (match) return match;
    return readArrayStorage("orders").find((o) => String(o.id) === String(id)) || null;
  });

  const [loading, setLoading] = useState(!order);
  const [ticket, setTicket] = useState(null);

  useEffect(() => {
    let active = true;
    authFetch(`${API_BASE_URL}/orders/${id}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (active && d?.order) setOrder(d.order);
      })
      .catch(() => {})
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-slate-50">
        <div className="h-7 w-7 animate-spin rounded-full border-2 border-emerald-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <section className="bg-slate-50 min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-5">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <Link to={`/orders/${id}`} className="font-semibold text-slate-700 hover:text-emerald-700 transition flex items-center gap-1.5">
            <span aria-hidden="true">←</span>
            <span>Back to Order #{id}</span>
          </Link>
          <span className="font-mono text-[11px] text-slate-400">Order Support</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-7 shadow-xs space-y-5">
            <div>
              <h1 className="text-xl font-black text-slate-900">Report an Order Issue</h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Order #{id} • ₹{order?.total || 0} • {order?.status || "Placed"}
              </p>
            </div>

            <OrderIssueForm
              orderId={id}
              order={order}
              user={user}
              onSubmitted={(saved) => setTicket(saved)}
              submitLabel="Submit Ticket"
            />

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
              <Link to="/contact" className="text-slate-400 hover:text-emerald-700">Full Contact Page →</Link>
              <Link to={`/orders/${id}`} className="text-slate-600 hover:text-slate-900 font-semibold">Back to order</Link>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h2 className="text-sm font-bold text-slate-900">Order Summary</h2>
                  <p className="text-[11px] font-mono text-slate-400">#{order?.id || id}</p>
                </div>
                <span className="rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-bold">
                  {order?.status || "Placed"}
                </span>
              </div>

              <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                {(order?.items || []).map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {item.image && (
                        <img src={item.image} alt={item.name} className="h-10 w-10 rounded-lg object-cover border border-slate-100 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-800 truncate">{item.name}</p>
                        <p className="text-[10px] text-slate-400">
                          Qty: {item.quantity || 1} {item.portionSize && `• ${item.portionSize}`}
                        </p>
                      </div>
                    </div>
                    <span className="font-bold text-slate-900 shrink-0">₹{(item.price || 0) * (item.quantity || 1)}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-slate-100 pt-3 text-xs space-y-1.5 text-slate-600">
                <div className="flex justify-between"><span>Subtotal</span><span>₹{order?.subtotal || order?.total || 0}</span></div>
                {order?.deliveryFee !== undefined && (
                  <div className="flex justify-between"><span>Delivery Fee</span><span>{order.deliveryFee === 0 ? "FREE" : `₹${order.deliveryFee}`}</span></div>
                )}
                <div className="flex justify-between font-bold text-slate-900 text-sm pt-1 border-t border-dashed border-slate-200">
                  <span>Grand Total</span>
                  <span className="text-emerald-700">₹{order?.total || 0}</span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4 text-xs text-emerald-900 space-y-1.5">
              <p className="font-bold text-emerald-800">Support Helpline</p>
              <p className="text-[11px] text-emerald-700 leading-relaxed">
                For urgent issues during kitchen hours ({DEFAULT_STORE_SETTINGS.operatingHoursText}), call us directly.
              </p>
              <p className="text-[11px] font-mono font-bold text-slate-700">{DEFAULT_STORE_SETTINGS.storePhone}</p>
            </div>
          </div>
        </div>

        {ticket && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
            <div className="relative w-full max-w-md rounded-2xl border border-emerald-200 bg-white p-6 sm:p-7 text-center shadow-2xl space-y-4">
              <button
                type="button"
                onClick={() => setTicket(null)}
                className="absolute top-3.5 right-3.5 text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition cursor-pointer"
                aria-label="Close modal"
              >
                ×
              </button>
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 text-lg font-bold">
                ✓
              </div>
              <div>
                <h2 className="text-xl font-black text-slate-900">Ticket Submitted!</h2>
                <p className="text-xs text-slate-500 mt-1">Your support request for Order #{id} has been logged.</p>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-100 p-3.5 text-xs space-y-1.5 text-left">
                <div className="flex justify-between"><span className="text-slate-400">Category:</span><strong className="text-slate-800">{ticket.issueCategory}</strong></div>
                <div className="flex justify-between"><span className="text-slate-400">Email:</span><span className="text-slate-700">{ticket.email}</span></div>
                <div className="flex justify-between"><span className="text-slate-400">Priority:</span><span className="font-bold text-rose-700 uppercase">{ticket.priority}</span></div>
              </div>
              <div className="flex justify-center gap-2.5 pt-1">
                <Link to={`/orders/${id}`} className="flex-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2.5 transition text-center">
                  Back to Order #{id}
                </Link>
                <Link to="/orders" className="flex-1 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs py-2.5 transition text-center">
                  All Orders
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default OrderResolutionPage;
