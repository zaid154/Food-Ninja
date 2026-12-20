import { useContext, useState } from "react";
import { Link } from "react-router-dom";
import UserContext from "./Usercontext";
import OrderIssueForm from "./OrderIssueForm";
import { AnimatePresence, FN_SPRING, m } from "./MotionPrimitives";

const OrderHelpModal = ({ order, isOpen, onClose }) => {
  const { user } = useContext(UserContext);
  const [submittedTicket, setSubmittedTicket] = useState(null);

  const resetAndClose = () => {
    setSubmittedTicket(null);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && order && (
        <m.div
          key="order-help-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto"
          onClick={resetAndClose}
        >
          <m.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={FN_SPRING}
            className="relative w-full max-w-xl rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden my-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/80 px-6 py-4">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">Report Order Issue</h3>
                <p className="text-[11px] text-slate-500">Order #{order.id}</p>
              </div>
              <div className="flex items-center gap-3">
                <Link
                  to={`/orders/${order.id}/resolution`}
                  onClick={resetAndClose}
                  className="text-[11px] font-semibold text-emerald-700 hover:underline"
                >
                  Open full page →
                </Link>
                <button
                  type="button"
                  onClick={resetAndClose}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                  aria-label="Close modal"
                >
                  ×
                </button>
              </div>
            </div>

            <div className="p-6 max-h-[80vh] overflow-y-auto">
              {submittedTicket ? (
                <div className="text-center space-y-4 py-2">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 text-lg font-bold">
                    ✓
                  </div>
                  <div>
                    <h4 className="text-base font-black text-slate-900">Support Request Submitted</h4>
                    <p className="text-xs text-slate-500 mt-1">
                      Your request ({submittedTicket.issueCategory}) for Order #{order.id} has been logged.
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 border border-slate-100 p-3 text-xs space-y-1 text-left">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Priority:</span>
                      <span className="font-bold text-slate-800 uppercase">{submittedTicket.priority}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Email:</span>
                      <span className="text-slate-700">{submittedTicket.email}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={resetAndClose}
                    className="rounded-xl bg-emerald-700 hover:bg-emerald-800 px-6 py-2 text-xs font-bold text-white cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <OrderIssueForm
                  orderId={order.id}
                  order={order}
                  user={user}
                  onSubmitted={(ticket) => setSubmittedTicket(ticket)}
                  onCancel={resetAndClose}
                  submitLabel="Submit Request"
                />
              )}
            </div>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );
};

export default OrderHelpModal;
