import { useState } from "react";
import { useChangeRequests } from "@/context/ChangeRequestsContext";
import { useRequirements } from "@/context/RequirementsContext";
import { useAuth } from "@/context/AuthContext";
import { useNotifications } from "@/context/NotificationsContext";
import { Plus, X, Trash2, GitPullRequest, CheckCircle, XCircle, RotateCcw, Filter } from "lucide-react";

const statusStyle = {
  Pending:  { color: "#fbbf24", bg: "rgba(245,158,11,0.12)",  border: "rgba(245,158,11,0.3)"  },
  Approved: { color: "#34d399", bg: "rgba(52,211,153,0.12)",  border: "rgba(52,211,153,0.3)"  },
  Rejected: { color: "#f87171", bg: "rgba(239,68,68,0.12)",   border: "rgba(239,68,68,0.3)"   },
};
const priorityStyle = {
  High:   { color: "#f87171", bg: "rgba(239,68,68,0.1)",   border: "rgba(239,68,68,0.25)"  },
  Medium: { color: "#fbbf24", bg: "rgba(245,158,11,0.1)",  border: "rgba(245,158,11,0.25)" },
  Low:    { color: "#94a3b8", bg: "rgba(148,163,184,0.1)", border: "rgba(148,163,184,0.2)" },
};

const inp = {
  width: "100%", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
  borderRadius: "10px", padding: "0.6rem 0.85rem", fontSize: "0.875rem",
  color: "white", outline: "none", boxSizing: "border-box", transition: "border-color 0.2s",
};
const lbl = {
  display: "block", fontSize: "0.7rem", fontWeight: "600",
  textTransform: "uppercase", letterSpacing: "0.05em", color: "#94a3b8", marginBottom: "0.35rem",
};
const focus = (e) => (e.target.style.borderColor = "rgba(99,102,241,0.6)");
const blur  = (e) => (e.target.style.borderColor = "rgba(255,255,255,0.1)");

export default function ChangeRequestsPage() {
  const { changeRequests, addChangeRequest, updateChangeRequest, deleteChangeRequest } = useChangeRequests();
  const { requirements } = useRequirements();
  const { user } = useAuth();
  const { addNotification } = useNotifications();

  const canApprove = ["Product Owner", "Scrum Master"].includes(user?.role);
  const canCreate  = user?.role !== undefined;

  const [showForm, setShowForm] = useState(false);
  const [filterStatus, setFilterStatus] = useState("All");
  const [filterPriority, setFilterPriority] = useState("All");
  const [form, setForm] = useState({
    requirementId: requirements[0]?.id || "",
    requirementTitle: requirements[0]?.title || "",
    description: "",
    reason: "",
    priority: "Medium",
    status: "Pending",
  });

  const handleReqChange = (id) => {
    const req = requirements.find((r) => r.id === id);
    setForm((f) => ({ ...f, requirementId: id, requirementTitle: req?.title || "" }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.description.trim() || !form.requirementId) return;
    addChangeRequest({ ...form, author: user?.name || "Unknown" }, addNotification);
    setForm({
      requirementId: requirements[0]?.id || "",
      requirementTitle: requirements[0]?.title || "",
      description: "", reason: "", priority: "Medium", status: "Pending",
    });
    setShowForm(false);
  };

  const handleStatusUpdate = (id, status) => {
    updateChangeRequest(id, { status }, addNotification);
  };

  // Filter logic
  let filtered = changeRequests;
  if (filterStatus !== "All") filtered = filtered.filter((cr) => cr.status === filterStatus);
  if (filterPriority !== "All") filtered = filtered.filter((cr) => cr.priority === filterPriority);

  const counts = {
    All: changeRequests.length,
    Pending:  changeRequests.filter((c) => c.status === "Pending").length,
    Approved: changeRequests.filter((c) => c.status === "Approved").length,
    Rejected: changeRequests.filter((c) => c.status === "Rejected").length,
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Change Requests</h1>
          <p className="text-slate-400 text-sm mt-1">Track and manage requirement change requests.</p>
        </div>
        {canCreate && (
          <button
            onClick={() => setShowForm((v) => !v)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white"
            style={{
              background: showForm ? "rgba(239,68,68,0.15)" : "linear-gradient(135deg,#6366f1,#8b5cf6)",
              border: "none", cursor: "pointer",
            }}
          >
            {showForm ? <><X className="w-4 h-4" />Cancel</> : <><Plus className="w-4 h-4" />New Change Request</>}
          </button>
        )}
      </div>

      {/* Form */}
      {showForm && (
        <div className="rounded-2xl overflow-hidden"
          style={{ background: "#1e293b", border: "1px solid rgba(99,102,241,0.3)" }}>
          <div className="px-6 py-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
            <h2 className="text-base font-semibold text-white">Create Change Request</h2>
            <p className="text-xs text-slate-400 mt-0.5">Link this change to an existing requirement and describe the change.</p>
          </div>
          <form onSubmit={handleSubmit} className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label style={lbl}>Select Requirement *</label>
              <select
                value={form.requirementId}
                onChange={(e) => handleReqChange(e.target.value)}
                onFocus={focus} onBlur={blur}
                style={{ ...inp, cursor: "pointer" }}
                required
              >
                <option value="" style={{ background: "#1e293b" }}>— Select a requirement —</option>
                {requirements.map((r) => (
                  <option key={r.id} value={r.id} style={{ background: "#1e293b" }}>{r.title}</option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label style={lbl}>Change Description *</label>
              <textarea
                placeholder="Describe the change being requested…"
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                onFocus={focus} onBlur={blur}
                style={{ ...inp, resize: "vertical", lineHeight: "1.5" }}
                required
              />
            </div>
            <div className="sm:col-span-2">
              <label style={lbl}>Reason for Change</label>
              <textarea
                placeholder="Why is this change needed?"
                rows={2}
                value={form.reason}
                onChange={(e) => setForm({ ...form, reason: e.target.value })}
                onFocus={focus} onBlur={blur}
                style={{ ...inp, resize: "vertical", lineHeight: "1.5" }}
              />
            </div>
            <div>
              <label style={lbl}>Priority</label>
              <select value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
                onFocus={focus} onBlur={blur} style={{ ...inp, cursor: "pointer" }}>
                {["High", "Medium", "Low"].map((p) => (
                  <option key={p} value={p} style={{ background: "#1e293b" }}>{p}</option>
                ))}
              </select>
            </div>
            <div>
              <label style={lbl}>Initial Status</label>
              <select value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                onFocus={focus} onBlur={blur} style={{ ...inp, cursor: "pointer" }}>
                {["Pending", "Approved", "Rejected"].map((s) => (
                  <option key={s} value={s} style={{ background: "#1e293b" }}>{s}</option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <button type="submit"
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white"
                style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)", border: "none", cursor: "pointer" }}>
                <GitPullRequest className="w-4 h-4" /> Submit Change Request
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Total",    value: counts.All,      color: "#818cf8" },
          { label: "Pending",  value: counts.Pending,  color: "#fbbf24" },
          { label: "Approved", value: counts.Approved, color: "#34d399" },
          { label: "Rejected", value: counts.Rejected, color: "#f87171" },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl p-4 text-center"
            style={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.06)" }}>
            <p className="text-3xl font-bold" style={{ color: s.color }}>{s.value}</p>
            <p className="text-xs text-slate-400 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="flex items-center gap-1.5 text-xs text-slate-500">
          <Filter className="w-3.5 h-3.5" /> Status:
        </div>
        <div className="flex gap-2 flex-wrap">
          {["All", "Pending", "Approved", "Rejected"].map((f) => {
            const ss = f !== "All" ? statusStyle[f] : null;
            return (
              <button key={f} onClick={() => setFilterStatus(f)}
                className="px-4 py-1.5 rounded-full text-sm font-medium transition-all"
                style={{
                  background: filterStatus === f ? (ss ? ss.bg : "rgba(99,102,241,0.2)") : "rgba(255,255,255,0.04)",
                  color: filterStatus === f ? (ss ? ss.color : "#a5b4fc") : "#94a3b8",
                  border: filterStatus === f ? `1px solid ${ss ? ss.border : "rgba(99,102,241,0.4)"}` : "1px solid rgba(255,255,255,0.08)",
                  cursor: "pointer",
                }}>
                {f} <span className="ml-1 text-xs opacity-70">({counts[f] ?? filtered.length})</span>
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-1.5 text-xs text-slate-500 ml-2">
          Priority:
        </div>
        <div className="flex gap-2 flex-wrap">
          {["All", "High", "Medium", "Low"].map((p) => {
            const ps = p !== "All" ? priorityStyle[p] : null;
            return (
              <button key={p} onClick={() => setFilterPriority(p)}
                className="px-4 py-1.5 rounded-full text-sm font-medium transition-all"
                style={{
                  background: filterPriority === p ? (ps ? ps.bg : "rgba(99,102,241,0.2)") : "rgba(255,255,255,0.04)",
                  color: filterPriority === p ? (ps ? ps.color : "#a5b4fc") : "#94a3b8",
                  border: filterPriority === p ? `1px solid ${ps ? ps.border : "rgba(99,102,241,0.4)"}` : "1px solid rgba(255,255,255,0.08)",
                  cursor: "pointer",
                }}>
                {p}
              </button>
            );
          })}
        </div>
      </div>

      {/* Change request cards */}
      {filtered.length === 0 ? (
        <div className="py-16 text-center text-slate-500 rounded-2xl"
          style={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.06)" }}>
          <p className="text-4xl mb-3">📋</p>
          <p className="font-semibold text-slate-400">No change requests found.</p>
          <p className="text-sm mt-1">Try adjusting the filters or create a new change request.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((cr) => {
            const ss = statusStyle[cr.status]  || statusStyle.Pending;
            const ps = priorityStyle[cr.priority] || priorityStyle.Low;
            return (
              <div key={cr.id} className="rounded-2xl p-5 transition-all"
                style={{
                  background: "#1e293b",
                  border: "1px solid rgba(255,255,255,0.06)",
                  transition: "border-color 0.2s",
                }}
                onMouseEnter={(e) => e.currentTarget.style.borderColor = "rgba(99,102,241,0.2)"}
                onMouseLeave={(e) => e.currentTarget.style.borderColor = "rgba(255,255,255,0.06)"}
              >
                <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                  {/* Left icon */}
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: "rgba(99,102,241,0.12)" }}>
                    <GitPullRequest className="w-5 h-5 text-indigo-400" />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-white">{cr.requirementTitle}</p>
                      <span className="text-xs px-2.5 py-0.5 rounded-full border font-semibold"
                        style={{ background: ps.bg, color: ps.color, borderColor: ps.border }}>
                        {cr.priority}
                      </span>
                      <span className="text-xs px-2.5 py-0.5 rounded-full border font-semibold"
                        style={{ background: ss.bg, color: ss.color, borderColor: ss.border }}>
                        {cr.status}
                      </span>
                    </div>
                    <p className="text-sm text-slate-300">{cr.description}</p>
                    {cr.reason && (
                      <p className="text-xs text-slate-500 italic">💬 {cr.reason}</p>
                    )}
                    <div className="flex flex-wrap gap-3 text-xs text-slate-600">
                      <span>{cr.date}</span>
                      {cr.author && <span>· {cr.author}</span>}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {canApprove && cr.status === "Pending" && (
                      <>
                        <button onClick={() => handleStatusUpdate(cr.id, "Approved")}
                          className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg font-semibold transition-all"
                          style={{ background: "rgba(52,211,153,0.15)", color: "#34d399", border: "none", cursor: "pointer" }}
                          onMouseEnter={(e) => e.currentTarget.style.background = "rgba(52,211,153,0.3)"}
                          onMouseLeave={(e) => e.currentTarget.style.background = "rgba(52,211,153,0.15)"}>
                          <CheckCircle className="w-3.5 h-3.5" /> Approve
                        </button>
                        <button onClick={() => handleStatusUpdate(cr.id, "Rejected")}
                          className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg font-semibold transition-all"
                          style={{ background: "rgba(239,68,68,0.12)", color: "#f87171", border: "none", cursor: "pointer" }}
                          onMouseEnter={(e) => e.currentTarget.style.background = "rgba(239,68,68,0.25)"}
                          onMouseLeave={(e) => e.currentTarget.style.background = "rgba(239,68,68,0.12)"}>
                          <XCircle className="w-3.5 h-3.5" /> Reject
                        </button>
                      </>
                    )}
                    {canApprove && cr.status !== "Pending" && (
                      <button onClick={() => handleStatusUpdate(cr.id, "Pending")}
                        className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg font-semibold transition-all"
                        style={{ background: "rgba(251,191,36,0.12)", color: "#fbbf24", border: "none", cursor: "pointer" }}>
                        <RotateCcw className="w-3.5 h-3.5" /> Reset
                      </button>
                    )}
                    <button onClick={() => deleteChangeRequest(cr.id)}
                      style={{ background: "none", border: "none", cursor: "pointer", color: "#475569", padding: "4px" }}
                      onMouseEnter={(e) => e.currentTarget.style.color = "#f87171"}
                      onMouseLeave={(e) => e.currentTarget.style.color = "#475569"}>
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
