import { useState, useEffect } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { API_BASE_URL } from "../../utils/Constants";
import { authFetch } from "../../utils/authClient";
import { useAppDialog } from "../AppDialog";
import { readArrayStorage } from "../../utils/storage";

const CustomerInfo = ({ name, email, phone, subject = "Inquiry" }) => {
  const gmailUrl = email
    ? `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}&su=${encodeURIComponent(subject)}`
    : null;

  return (
    <div className="space-y-0.5">
      <p className="font-bold text-slate-900 text-xs">{name || "Customer"}</p>
      <div className="flex items-center gap-1.5 text-[11px] text-slate-500 font-mono flex-wrap">
        {email && (
          <a
            href={gmailUrl}
            target="_blank"
            rel="noreferrer"
            className="truncate max-w-[150px] hover:text-red-700 hover:underline select-all"
            title={`Reply via Gmail (${email})`}
          >
            {email}
          </a>
        )}
        {phone && (
          <>
            {email && <span className="text-slate-300">•</span>}
            <a
              href={`tel:${phone.replace(/\s/g, "")}`}
              className="text-slate-600 hover:text-red-700 select-all whitespace-nowrap"
              title={`Call ${phone}`}
            >
              {phone}
            </a>
          </>
        )}
      </div>
    </div>
  );
};

const OrderTopicCell = ({ inq, liveOrder }) => {
  const isUrgent = (inq.priority === "urgent" || inq.priority === "high") && !inq.isResolved;
  const currentStatus = liveOrder?.status || inq.orderStatus;
  const issueName = inq.issueCategory || inq.subject || "Order Issue";

  return (
    <div className="space-y-0.5">
      <div className="flex items-center gap-1.5 flex-wrap">
        <span className="font-bold text-slate-900 text-xs">{issueName}</span>
        {isUrgent && (
          <span className="inline-flex items-center gap-1 rounded bg-rose-50 border border-rose-200 px-1.5 py-0.2 text-[9px] font-bold text-rose-700 uppercase tracking-wide">
            <span className="h-1.5 w-1.5 rounded-full bg-rose-600" />
            <span>Urgent</span>
          </span>
        )}
      </div>

      <div className="flex items-center gap-1.5 text-[11px] text-slate-500 font-mono flex-wrap">
        {inq.orderId && (
          <Link
            to={`/orders/${inq.orderId}`}
            target="_blank"
            className="text-red-700 hover:text-red-800 font-semibold hover:underline inline-flex items-center gap-0.5"
            title="Open Order in new tab"
          >
            <span>Order #{inq.orderId}</span>
            <span className="text-[9px]">↗</span>
          </Link>
        )}
        {inq.orderId && currentStatus && <span className="text-slate-300 font-sans">•</span>}
        {currentStatus && (
          <span className="text-slate-600 font-sans font-medium text-[11px]">
            {currentStatus}
          </span>
        )}
      </div>
    </div>
  );
};

const ExpandableMessage = ({ text, time, limit = 65 }) => {
  const [expanded, setExpanded] = useState(false);
  const normalized = (text || "").replace(/\s+/g, " ").trim();
  const isLong = Boolean(normalized && normalized.length > limit);

  return (
    <div className="space-y-0.5">
      <p className="text-slate-800 text-xs leading-relaxed break-words font-medium">
        {isLong && !expanded ? `${normalized.slice(0, limit).trim()}... ` : (expanded ? text : normalized)}
        {isLong && (
          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            className="text-[11px] font-bold text-red-700 hover:text-red-800 hover:underline cursor-pointer inline"
          >
            {expanded ? "Show less" : "Read more"}
          </button>
        )}
      </p>
      {time && <p className="text-[10px] text-slate-400 font-mono">Received: {time}</p>}
    </div>
  );
};

const ResolutionToggle = ({ isResolved, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold transition cursor-pointer border ${
 isResolved
 ? "bg-red-50 text-red-800 border-red-200 hover:bg-red-100"
 : "bg-amber-50 text-amber-900 border-amber-300 hover:bg-amber-100"
 }`}
    title={`Click to mark as ${isResolved ? "Open" : "Resolved"}`}
  >
    <span className={`h-1.5 w-1.5 rounded-full ${isResolved ? "bg-red-600" : "bg-amber-600"}`} />
    <span>{isResolved ? "Resolved" : "Open"}</span>
  </button>
);

const InquiryActions = ({ id, onDelete }) => (
  <div className="flex items-center justify-end">
    {onDelete && (
      <button
        type="button"
        onClick={() => onDelete(id)}
        className="inline-flex items-center justify-center h-7 w-7 rounded-lg border border-slate-200 bg-white text-slate-400 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50 cursor-pointer transition"
        title="Delete inquiry"
      >
        <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
      </button>
    )}
  </div>
);

const AdminInquiriesPage = (props) => {
  const context = useOutletContext() || {};
  const { alert: showDialog } = useAppDialog();
  const inquiries = props.inquiries || context.inquiries || [];
  const contextOrders = props.orders || context.orders || [];
  const onRefresh = props.onRefresh || context.fetchData;
  const onDeleteInquiry = props.onDeleteInquiry || context.deleteInquiry;
  const showToast = props.showToast || context.showToast || showDialog;

  const [orders, setOrders] = useState(contextOrders);
  useEffect(() => {
    if (contextOrders && contextOrders.length > 0) {
      setOrders(contextOrders);
    } else {
      const local = readArrayStorage("orders");
      if (local.length > 0) setOrders(local);
    }
  }, [contextOrders]);

  const [localInquiries, setLocalInquiries] = useState(inquiries);
  useEffect(() => {
    setLocalInquiries(inquiries);
  }, [inquiries]);

  const [activeTab, setActiveTab] = useState("order_issues");
  const [filterState, setFilterState] = useState("all");

  const orderIssues = localInquiries.filter((inq) => inq.type === "order_issue" || (inq.orderId && String(inq.orderId).trim() !== ""));
  const generalInquiries = localInquiries.filter((inq) => inq.type !== "order_issue" && (!inq.orderId || String(inq.orderId).trim() === ""));
  const openIssues = orderIssues.filter((i) => !i.isResolved).length;
  const openGeneral = generalInquiries.filter((i) => !i.isResolved).length;

  const toggleResolve = async (id, isResolved) => {
    setLocalInquiries((prev) =>
      prev.map((i) => (String(i._id || i.id) === String(id) ? { ...i, isResolved: !isResolved } : i))
    );

    try {
      const res = await authFetch(`${API_BASE_URL}/contact/${id}/resolve`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isResolved: !isResolved }),
      });
      const data = await res.json();
      if (res.ok) {
        showToast(`Ticket marked as ${!isResolved ? "Resolved" : "Open"}`);
        if (onRefresh) onRefresh();
      } else {
        setLocalInquiries(inquiries);
        showDialog(data.message || "Failed to update ticket status.", { title: "Update failed", variant: "error" });
      }
    } catch {
      setLocalInquiries(inquiries);
      showDialog("Could not connect to the server. Please try again.", { title: "Connection error", variant: "error" });
    }
  };

  const handleDelete = (id) => {
    setLocalInquiries((prev) => prev.filter((i) => String(i._id || i.id) !== String(id)));
    if (onDeleteInquiry) onDeleteInquiry(id);
  };

  const currentList = activeTab === "order_issues" ? orderIssues : generalInquiries;
  const filteredList = currentList.filter((inq) => {
    if (filterState === "open") return !inq.isResolved;
    if (filterState === "resolved") return inq.isResolved;
    return true;
  });

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-sm font-bold text-slate-900">Customer Inquiries & Order Resolution Desk</h2>
          <p className="text-xs text-slate-400 mt-0.5">Resolve live order issues directly or reply to general customer messages</p>
        </div>
        {openIssues > 0 ? (
          <div className="inline-flex w-fit self-start sm:self-auto whitespace-nowrap items-center gap-1.5 rounded-full bg-rose-50 border border-rose-200 px-3 py-1 text-[11px] sm:text-xs font-bold text-rose-800">
            <span className="h-2 w-2 shrink-0 rounded-full bg-rose-600" />
            <span>{openIssues} Urgent Order Issue{openIssues > 1 ? "s" : ""} Pending</span>
          </div>
        ) : (
          <div className="inline-flex w-fit self-start sm:self-auto whitespace-nowrap items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] sm:text-xs font-bold text-emerald-800">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" />
            <span>All Order Issues Resolved</span>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="grid w-full grid-cols-2 sm:flex sm:w-auto items-center gap-2">
          {[
            { id: "order_issues", label: "Live Order Issues", openCount: openIssues, totalCount: orderIssues.length, badgeBg: "bg-rose-500" },
            { id: "general", label: "General Inquiries", openCount: openGeneral, totalCount: generalInquiries.length, badgeBg: "bg-red-600" },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center justify-center gap-1.5 sm:gap-2 rounded-xl px-2.5 sm:px-4 py-2 text-[11px] sm:text-xs font-bold whitespace-nowrap transition cursor-pointer ${
 isActive ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
 }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`shrink-0 rounded-full px-1.5 sm:px-2 py-0.5 text-[10px] font-bold ${
                    tab.openCount > 0
                      ? `${tab.badgeBg} text-white`
                      : isActive
                      ? "bg-slate-800 text-slate-300 border border-slate-700"
                      : "bg-slate-200 text-slate-600"
                  }`}
                  title={`${tab.openCount} open of ${tab.totalCount} total`}
                >
                  {tab.openCount}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 text-xs">
          <span className="text-slate-400 font-medium mr-1 text-[11px]">Filter:</span>
          {["all", "open", "resolved"].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilterState(st)}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold capitalize transition cursor-pointer ${
 filterState === st ? "bg-slate-200 text-slate-900 font-bold" : "bg-slate-50 text-slate-500 hover:bg-slate-100"
 }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {filteredList.length === 0 ? (
        <div className="py-12 text-center text-xs text-slate-400 space-y-2">
          <p>{activeTab === "order_issues" ? "No order issues reported. When customers request help on an order, tickets appear here." : "No general customer inquiries found."}</p>
        </div>
      ) : activeTab === "order_issues" ? (
        <>
          <div className="space-y-3 md:hidden">
            {filteredList.map((inq) => {
              const phone = inq.phone?.trim() || "";
              const timeStr = inq.createdAt ? new Date(inq.createdAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) : "";
              const liveOrder = orders.find((o) => String(o.id) === String(inq.orderId));
              return (
                <div key={inq._id || inq.id} className={`rounded-xl border border-slate-200 p-3.5 space-y-2.5 ${inq.isResolved ? "bg-slate-50/70" : "bg-white"}`}>
                  <div className="flex items-start justify-between gap-2">
                    <CustomerInfo
                      name={inq.name}
                      email={inq.email}
                      phone={phone}
                      subject={`[Food Ninja] Regarding Order #${inq.orderId || ""} Issue: ${inq.issueCategory || inq.subject || ""}`}
                    />
                    <ResolutionToggle isResolved={inq.isResolved} onClick={() => toggleResolve(inq._id || inq.id, inq.isResolved)} />
                  </div>
                  <OrderTopicCell inq={inq} liveOrder={liveOrder} />
                  <ExpandableMessage text={inq.message} time={timeStr} />
                  <div className="flex justify-end border-t border-slate-100 pt-2">
                    <InquiryActions id={inq._id || inq.id} onDelete={handleDelete} />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="hidden md:block overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-xs min-w-[750px]">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-bold uppercase text-[10px] tracking-wider">
                <th className="py-2.5 pl-5 pr-3 min-w-[170px]">Customer</th>
                <th className="py-2.5 px-3 min-w-[190px]">Order & Topic</th>
                <th className="py-2.5 px-3 min-w-[270px]">Customer Message</th>
                <th className="py-2.5 px-3 min-w-[110px]">Resolution</th>
                <th className="py-2.5 pl-3 pr-5 text-right w-16">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredList.map((inq) => {
                const phone = inq.phone?.trim() || "";
                const timeStr = inq.createdAt ? new Date(inq.createdAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) : "";
                const liveOrder = orders.find((o) => String(o.id) === String(inq.orderId));

                return (
                  <tr key={inq._id || inq.id} className={`transition ${inq.isResolved ? "bg-slate-50/50 text-slate-500" : "hover:bg-slate-50 text-slate-800"}`}>
                    <td className="py-2.5 pl-5 pr-3 align-top">
                      <CustomerInfo
                        name={inq.name}
                        email={inq.email}
                        phone={phone}
                        subject={`[Food Ninja] Regarding Order #${inq.orderId || ""} Issue: ${inq.issueCategory || inq.subject || ""}`}
                      />
                    </td>

                    <td className="py-2.5 px-3 align-top">
                      <OrderTopicCell inq={inq} liveOrder={liveOrder} />
                    </td>

                    <td className="py-2.5 px-3 align-top max-w-sm">
                      <ExpandableMessage text={inq.message} time={timeStr} />
                    </td>

                    <td className="py-2.5 px-3 align-top whitespace-nowrap">
                      <ResolutionToggle
                        isResolved={inq.isResolved}
                        onClick={() => toggleResolve(inq._id || inq.id, inq.isResolved)}
                      />
                    </td>

                    <td className="py-2.5 pl-3 pr-5 align-top text-right whitespace-nowrap">
                      <InquiryActions
                        id={inq._id || inq.id}
                        onDelete={handleDelete}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        </>
      ) : (
        <>
          <div className="space-y-3 md:hidden">
            {filteredList.map((inq) => {
              const phone = inq.phone?.trim() || "";
              const timeStr = inq.createdAt ? new Date(inq.createdAt).toLocaleDateString("en-IN", { month: "short", day: "numeric" }) : "";
              return (
                <div key={inq._id || inq.id} className={`rounded-xl border border-slate-200 p-3.5 space-y-2.5 ${inq.isResolved ? "bg-slate-50/70" : "bg-white"}`}>
                  <div className="flex items-start justify-between gap-2">
                    <CustomerInfo
                      name={inq.name}
                      email={inq.email}
                      phone={phone}
                      subject={`Re: ${inq.subject || "Your Food Ninja Inquiry"}`}
                    />
                    <ResolutionToggle isResolved={inq.isResolved} onClick={() => toggleResolve(inq._id || inq.id, inq.isResolved)} />
                  </div>
                  <p className="font-bold text-slate-900 text-xs">{inq.subject || "General Inquiry"}</p>
                  <ExpandableMessage text={inq.message} time={timeStr || "Recent"} />
                  <div className="flex justify-end border-t border-slate-100 pt-2">
                    <InquiryActions id={inq._id || inq.id} onDelete={handleDelete} />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="hidden md:block overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-xs min-w-[700px]">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-bold uppercase text-[10px] tracking-wider">
                <th className="py-2.5 pl-5 pr-3 min-w-[170px]">Customer</th>
                <th className="py-2.5 px-3 min-w-[150px]">Subject</th>
                <th className="py-2.5 px-3 min-w-[270px]">Customer Message</th>
                <th className="py-2.5 px-3 min-w-[110px]">Resolution</th>
                <th className="py-2.5 px-3 min-w-[80px]">Date</th>
                <th className="py-2.5 pl-3 pr-5 text-right w-16">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredList.map((inq) => {
                const phone = inq.phone?.trim() || "";
                const timeStr = inq.createdAt ? new Date(inq.createdAt).toLocaleDateString("en-IN", { month: "short", day: "numeric" }) : "";

                return (
                  <tr key={inq._id || inq.id} className={`transition ${inq.isResolved ? "bg-slate-50/50 text-slate-500" : "hover:bg-slate-50 text-slate-700"}`}>
                    <td className="py-2.5 pl-5 pr-3 align-top">
                      <CustomerInfo
                        name={inq.name}
                        email={inq.email}
                        phone={phone}
                        subject={`Re: ${inq.subject || "Your Food Ninja Inquiry"}`}
                      />
                    </td>
                    <td className="py-2.5 px-3 align-top">
                      <span className="font-bold text-slate-900 text-xs">
                        {inq.subject || "General Inquiry"}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 align-top max-w-sm">
                      <ExpandableMessage text={inq.message} />
                    </td>
                    <td className="py-2.5 px-3 align-top whitespace-nowrap">
                      <ResolutionToggle
                        isResolved={inq.isResolved}
                        onClick={() => toggleResolve(inq._id || inq.id, inq.isResolved)}
                      />
                    </td>
                    <td className="py-2.5 px-3 align-top text-[11px] text-slate-400 whitespace-nowrap">
                      {timeStr || "Recent"}
                    </td>
                    <td className="py-2.5 pl-3 pr-5 align-top text-right whitespace-nowrap">
                      <InquiryActions
                        id={inq._id || inq.id}
                        onDelete={handleDelete}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        </>
      )}
    </div>
  );
};

export default AdminInquiriesPage;
