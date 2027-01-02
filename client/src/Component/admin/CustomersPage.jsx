import { useState, useEffect } from "react";
import { useOutletContext } from "react-router-dom";
import { API_BASE_URL } from "../../utils/Constants";
import { authFetch } from "../../utils/authClient";
import { useAppDialog } from "../AppDialog";

const AdminCustomersPage = (props) => {
  const context = useOutletContext() || {};
  const { confirm, alert: showDialog } = useAppDialog();
  const showToast = props.showToast || context.showToast || showDialog;
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [updatingUserId, setUpdatingUserId] = useState(null);
  const pageSize = 10;

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await authFetch(`${API_BASE_URL}/users`);
      const data = await res.json();
      if (data.users) {
        setUsers(data.users);
      }
    } catch {
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const toggleBlock = async (user) => {
    if (!user?._id || user.role === "admin") return;

    const isBlocked = !user.isBlocked;
    const action = isBlocked ? "block" : "unblock";
    const confirmed = await confirm(
      `${isBlocked ? "Block" : "Unblock"} ${user.name || "this customer"}? ${isBlocked ? "They will not be able to sign in or place new orders." : "They will be able to sign in and place orders again."}`,
      {
        title: `${isBlocked ? "Block" : "Unblock"} customer?`,
        variant: isBlocked ? "danger" : "warning",
        confirmLabel: isBlocked ? "Block Customer" : "Unblock Customer",
      }
    );
    if (!confirmed) return;

    setUpdatingUserId(user._id);
    try {
      const response = await authFetch(`${API_BASE_URL}/users/${encodeURIComponent(user._id)}/block`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isBlocked }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || `Failed to ${action} customer.`);

      setUsers((current) => current.map((item) =>
        item._id === user._id ? { ...item, isBlocked: data.user?.isBlocked ?? isBlocked } : item
      ));
      showToast(data.message || `Customer ${action}ed successfully.`);
    } catch (error) {
      showToast(error.message || `Failed to ${action} customer.`);
    } finally {
      setUpdatingUserId(null);
    }
  };

  const filteredUsers = users.filter((u) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      (u.name && u.name.toLowerCase().includes(q)) ||
      (u.email && u.email.toLowerCase().includes(q)) ||
      (u.phone && u.phone.includes(q))
    );
  });
  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const visibleUsers = filteredUsers.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const fromIdx = filteredUsers.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const toIdx = Math.min(currentPage * pageSize, filteredUsers.length);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="min-w-0">
          <div className="flex items-center justify-between sm:justify-start gap-2">
            <h2 className="text-sm font-bold text-slate-900 truncate">Registered Customers</h2>
            {!loading && (
              <span className="shrink-0 whitespace-nowrap rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                {filteredUsers.length}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            View registered user profiles, contact information, and account types
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search name, email, phone..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-8 pr-3 text-xs outline-none focus:border-red-500 focus:bg-white transition"
          />
          <svg className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
      </div>

      {loading ? (
        <>
          <div className="flex flex-wrap items-center gap-2 sm:gap-3" aria-hidden="true">
            <div className="h-7 w-24 rounded-lg skeleton" />
            <div className="h-7 w-24 rounded-lg skeleton" />
            <div className="h-7 w-28 rounded-lg skeleton" />
            <div className="h-7 w-20 rounded-lg skeleton" />
          </div>
          <div className="space-y-3" aria-busy="true" aria-label="Loading customers">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="h-11 w-full rounded-xl skeleton" />
            ))}
          </div>
        </>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-3 text-xs">
            <span className="rounded-lg bg-slate-100 border border-slate-200 px-3 py-1.5 sm:py-1 font-semibold text-slate-700 text-center sm:text-left whitespace-nowrap">
              Total Users: <strong className="text-slate-900">{users.length}</strong>
            </span>
            <span className="rounded-lg bg-red-50 border border-red-200 px-3 py-1.5 sm:py-1 font-semibold text-red-800 text-center sm:text-left whitespace-nowrap">
              Customers: <strong className="text-red-950">{users.filter((u) => u.role !== "admin").length}</strong>
            </span>
            <span className="rounded-lg bg-slate-900 px-3 py-1.5 sm:py-1 font-semibold text-white text-center sm:text-left whitespace-nowrap">
              Store Admins: <strong>{users.filter((u) => u.role === "admin").length}</strong>
            </span>
            <span className="rounded-lg bg-rose-50 border border-rose-200/80 px-3 py-1.5 sm:py-1 font-semibold text-rose-800 text-center sm:text-left whitespace-nowrap">
              Blocked: <strong className="text-rose-950">{users.filter((u) => u.isBlocked).length}</strong>
            </span>
          </div>

          {filteredUsers.length === 0 ? (
        <div className="py-12 text-center text-xs text-slate-400">
          No registered customer accounts found.
        </div>
      ) : (
        <>
          <div className="space-y-3 md:hidden">
            {visibleUsers.map((u) => {
              const isAdmin = u.role === "admin";
              const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(u.email)}`;
              return (
                <div key={u._id || u.email} className="rounded-xl border border-slate-200 bg-slate-50/40 p-3.5 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-700 font-bold text-xs uppercase border border-slate-200 shrink-0">
                        {u.name ? u.name[0] : "U"}
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-xs text-slate-900 truncate">{u.name || "Customer"}</p>
                        <p className="font-mono text-[11px] text-slate-500 truncate">{u.email}</p>
                      </div>
                    </div>
                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold border ${u.isBlocked ? "bg-rose-50 text-rose-700 border-rose-200" : "bg-emerald-50 text-emerald-700 border-emerald-200"}`}>
                      {u.isBlocked ? "Blocked" : "Active"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 border-t border-slate-100 pt-2">
                    <span className="font-mono truncate">{u.phone || "No phone"}</span>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${isAdmin ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700 border border-slate-200"}`}>
                        {u.role || "user"}
                      </span>
                      <a
                        href={gmailUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700"
                      >
                        Mail
                      </a>
                      {!isAdmin && (
                        <button
                          type="button"
                          onClick={() => toggleBlock(u)}
                          disabled={updatingUserId === u._id}
                          className={`rounded-lg border px-2 py-1 text-[11px] font-semibold transition disabled:opacity-60 ${u.isBlocked ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-rose-200 bg-rose-50 text-rose-700"}`}
                        >
                          {updatingUserId === u._id ? "Saving..." : (u.isBlocked ? "Unblock" : "Block")}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[850px]">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 font-bold uppercase text-[10px]">
                <th className="pb-3 min-w-[180px]">Customer Name</th>
                <th className="pb-3 min-w-[200px]">Email Address</th>
                <th className="pb-3 min-w-[130px]">Phone Number</th>
                <th className="pb-3 min-w-[90px]">Role</th>
                <th className="pb-3 min-w-[100px]">Account Status</th>
                <th className="pb-3 min-w-[110px]">Joined Date</th>
                <th className="pb-3 text-right pr-2 min-w-[190px]">Quick Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visibleUsers.map((u) => {
                const isAdmin = u.role === "admin";
                const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(u.email)}`;

                return (
                  <tr key={u._id || u.email} className="text-slate-700 hover:bg-slate-50/50 transition">
                    <td className="py-3.5 font-bold text-slate-900 flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-700 font-bold text-xs uppercase border border-slate-200 shrink-0">
                        {u.name ? u.name[0] : "U"}
                      </div>
                      <span>{u.name || "Customer"}</span>
                    </td>
                    <td className="py-3.5 font-mono text-[11px] text-slate-600">{u.email}</td>
                    <td className="py-3.5 font-mono text-[11px] text-slate-600">
                      {u.phone || <span className="text-slate-400 italic">Not provided</span>}
                    </td>
                    <td className="py-3.5">
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
 isAdmin
 ? "bg-slate-900 text-white"
 : "bg-slate-100 text-slate-700 border border-slate-200"
 }`}
                      >
                        {u.role || "user"}
                      </span>
                    </td>
                    <td className="py-3.5">
                      <span className={`rounded-full px-2 py-1 text-[10px] font-bold border ${u.isBlocked ? "bg-rose-50 text-rose-700 border-rose-200" : "bg-emerald-50 text-emerald-700 border-emerald-200"}`}>
                        {u.isBlocked ? "Blocked" : "Active"}
                      </span>
                    </td>
                    <td className="py-3.5 text-slate-500 text-[11px]">
                      {u.createdAt
                        ? new Date(u.createdAt).toLocaleDateString("en-IN", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })
                        : "Recent"}
                    </td>
                    <td className="py-3.5 text-right pr-2">
                      <div className="flex items-center justify-end gap-1.5">
                      <a
                        href={gmailUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 transition"
                        title="Send email to customer"
                      >
                        <svg className="h-3 w-3 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                        <span>Mail</span>
                      </a>
                      {isAdmin ? (
                        <span className="rounded-lg bg-slate-100 border border-slate-200 px-2.5 py-1 text-[10px] font-semibold text-slate-600">Protected</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => toggleBlock(u)}
                          disabled={updatingUserId === u._id}
                          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition disabled:cursor-wait disabled:opacity-60 ${u.isBlocked ? "border-red-200 bg-red-50 text-red-700 hover:bg-red-100" : "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"}`}
                        >
                          {updatingUserId === u._id ? "Saving..." : (u.isBlocked ? "Unblock" : "Block")}
                        </button>
                      )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        </>
      )}

      {filteredUsers.length > 0 && !loading && (
        <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[11px] font-medium text-slate-500">
            Showing <span className="font-bold text-slate-700">{fromIdx}–{toIdx}</span> of {filteredUsers.length} customers
          </p>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>
            <span className="min-w-[76px] rounded-lg bg-slate-50 px-2.5 py-1.5 text-center text-[11px] font-bold text-slate-600">
              Page {currentPage} of {totalPages}
            </span>
            <button
              type="button"
              onClick={() => setPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
          )}
        </>
      )}
    </div>
  );
};

export default AdminCustomersPage;
