import { useEffect, useState } from "react";
import { API_BASE_URL } from "../utils/Constants";

export const ORDER_ISSUE_OPTIONS = [
  { id: "Delivery Delayed", hint: "Tell us how long you've been waiting or what status you see..." },
  { id: "Missing Item", hint: "Which dish or item was missing from your order?" },
  { id: "Food Quality", hint: "Describe the issue (packaging, temperature, taste, spill)..." },
  { id: "Rider Unreachable", hint: "Were you unable to reach your delivery rider?" },
  { id: "Cancel Request", hint: "Please share why you want to cancel this order..." },
  { id: "Other", hint: "Describe your question or issue in detail..." },
];

const OrderIssueForm = ({ orderId, order, user, onSubmitted, submitLabel = "Submit Support Ticket", onCancel }) => {
  const [issueCategory, setIssueCategory] = useState("Delivery Delayed");
  const [name, setName] = useState(order?.customerName || user?.name || "");
  const [email, setEmail] = useState(order?.userEmail || user?.email || "");
  const [phone, setPhone] = useState(order?.phone || user?.phone || "");
  const [priority, setPriority] = useState("urgent");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    setName((prev) => prev || order?.customerName || user?.name || "");
    setEmail((prev) => prev || order?.userEmail || user?.email || "");
    setPhone((prev) => prev || order?.phone || user?.phone || "");
  }, [order, user]);

  const activeHint = ORDER_ISSUE_OPTIONS.find((opt) => opt.id === issueCategory)?.hint || "Describe your issue...";

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setErrorMsg("Please fill in your name, email, and issue description.");
      return;
    }

    setSubmitting(true);
    setErrorMsg("");

    const payload = {
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      subject: `[Order #${orderId}] ${issueCategory}`,
      message: message.trim(),
      orderId: String(orderId),
      type: "order_issue",
      issueCategory,
      orderStatus: order?.status || "Placed",
      orderTotal: Number(order?.total) || 0,
      priority,
    };

    try {
      const res = await fetch(`${API_BASE_URL}/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setMessage("");
        onSubmitted?.(data.inquiry || payload);
      } else {
        setErrorMsg(data.message || "Could not submit your request. Please try again.");
      }
    } catch {
      setErrorMsg("Network error while submitting your request. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 text-xs">
      <div>
        <label className="block font-bold text-slate-700 mb-1.5">Select Issue Type *</label>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {ORDER_ISSUE_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setIssueCategory(opt.id)}
              className={`p-2.5 rounded-xl border text-left transition cursor-pointer text-xs truncate ${
                issueCategory === opt.id
                  ? "bg-emerald-50 border-emerald-500 text-emerald-900 font-bold shadow-2xs"
                  : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
              }`}
            >
              {opt.id}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <label className="block">
          <span className="block font-bold text-slate-700 mb-1">Your Name *</span>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs outline-none focus:border-emerald-500 transition"
          />
        </label>
        <label className="block">
          <span className="block font-bold text-slate-700 mb-1">Email *</span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs outline-none focus:border-emerald-500 transition"
          />
        </label>
        <label className="block">
          <span className="block font-bold text-slate-700 mb-1">Phone</span>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs outline-none focus:border-emerald-500 transition font-mono"
          />
        </label>
      </div>

      <div>
        <span className="block font-bold text-slate-700 mb-1.5">Urgency</span>
        <div className="flex flex-wrap gap-2">
          {[
            { val: "urgent", label: "Urgent (Delay / Missing)" },
            { val: "normal", label: "Normal (Question / Feedback)" },
          ].map((p) => (
            <button
              key={p.val}
              type="button"
              onClick={() => setPriority(p.val)}
              className={`px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer transition ${
                priority === p.val
                  ? p.val === "urgent"
                    ? "bg-rose-50 border-rose-300 text-rose-900"
                    : "bg-slate-100 border-slate-300 text-slate-900"
                  : "bg-white border-slate-200 text-slate-500"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <label className="block">
        <span className="block font-bold text-slate-700 mb-1">Describe Issue *</span>
        <textarea
          required
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={activeHint}
          className="w-full rounded-xl border border-slate-300 p-3 text-xs outline-none focus:border-emerald-500 transition"
        />
      </label>

      {errorMsg && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-2.5 text-xs text-rose-700 font-semibold">
          {errorMsg}
        </div>
      )}

      <div className="flex items-center justify-end gap-2 pt-1">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer transition"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 px-5 py-2 text-xs font-bold text-white shadow-xs cursor-pointer transition"
        >
          {submitting ? "Submitting..." : submitLabel}
        </button>
      </div>
    </form>
  );
};

export default OrderIssueForm;
