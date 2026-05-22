import { useState } from "react";
import { Bug, Plus, X } from "lucide-react";

const INITIAL_BUGS = [
  { id: "1", title: "Login button not responding on mobile",       req: "User Authentication",   severity: "High",   status: "Open",   date: "2026-04-07" },
  { id: "2", title: "Priority dropdown resets on page refresh",   req: "Role-based Dashboard",  severity: "Medium", status: "Open",   date: "2026-04-08" },
  { id: "3", title: "Email field accepts invalid format",          req: "User Authentication",   severity: "Low",    status: "Fixed",  date: "2026-04-06" },
];

const severityStyle = {
  High:   { color: "#f87171", bg: "rgba(239,68,68,0.12)",  border: "rgba(239,68,68,0.25)"  },
  Medium: { color: "#fbbf24", bg: "rgba(245,158,11,0.12)", border: "rgba(245,158,11,0.25)" },
  Low:    { color: "#94a3b8", bg: "rgba(148,163,184,0.1)", border: "rgba(148,163,184,0.2)" },
};
const statusStyle = {
  Open:   { color: "#f87171", bg: "rgba(239,68,68,0.1)"  },
  Fixed:  { color: "#34d399", bg: "rgba(52,211,153,0.1)" },
  Closed: { color: "#94a3b8", bg: "rgba(148,163,184,0.1)" },
};

export default function BugReportsPage() {
  const [bugs, setBugs] = useState(() => {
    try { return JSON.parse(localStorage.getItem("arcms_bugs")) || INITIAL_BUGS; }
    catch { return INITIAL_BUGS; }
  });
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", req: "", severity: "Medium" });
  const [filter, setFilter] = useState("All");

  const saveBugs = (updated) => {
    setBugs(updated);
    localStorage.setItem("arcms_bugs", JSON.stringify(updated));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    const newBug = { ...form, id: Date.now().toString(), status: "Open", date: new Date().toISOString().slice(0, 10) };
    saveBugs([newBug, ...bugs]);
    setForm({ title: "", req: "", severity: "Medium" });
    setShowForm(false);
  };

  const updateStatus = (id, status) => saveBugs(bugs.map((b) => b.id === id ? { ...b, status } : b));
  const deleteBug    = (id)          => saveBugs(bugs.filter((b) => b.id !== id));

  const filtered = filter === "All" ? bugs : bugs.filter((b) => b.status === filter);

  const inp = {
    width: "100%", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: "10px", padding: "0.55rem 0.75rem", fontSize: "0.875rem", color: "white",
    outline: "none", boxSizing: "border-box",
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Bug Reports</h1>
          <p className="text-slate-400 text-sm mt-1">Log and track bugs found during testing.</p>
        </div>
        <button onClick={() => setShowForm((v) => !v)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white"
          style={{ background: showForm ? "rgba(239,68,68,0.15)" : "linear-gradient(135deg,#6366f1,#8b5cf6)", border: "none", cursor: "pointer" }}>
          {showForm ? <><X className="w-4 h-4" />Cancel</> : <><Plus className="w-4 h-4" />Report Bug</>}
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div className="rounded-2xl overflow-hidden"
          style={{ background: "#1e293b", border: "1px solid rgba(99,102,241,0.3)" }}>
          <div className="px-6 py-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
            <h2 className="text-base font-semibold text-white">Report a New Bug</h2>
          </div>
          <form onSubmit={handleSubmit} className="p-6 space-y-4 max-w-xl">
            <div>
              <label style={lbl}>Bug Title *</label>
              <input style={inp} placeholder="Describe the bug briefly" required
                value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div>
              <label style={lbl}>Related Requirement</label>
              <input style={inp} placeholder="E.g., User Authentication"
                value={form.req} onChange={(e) => setForm({ ...form, req: e.target.value })} />
            </div>
            <div>
              <label style={lbl}>Severity</label>
              <select style={{ ...inp, cursor: "pointer" }}
                value={form.severity} onChange={(e) => setForm({ ...form, severity: e.target.value })}>
                {["High", "Medium", "Low"].map((s) => (
                  <option key={s} value={s} style={{ background: "#1e293b" }}>{s}</option>
                ))}
              </select>
            </div>
            <button type="submit"
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white"
              style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)", border: "none", cursor: "pointer" }}>
              <Bug className="w-4 h-4" /> Submit Bug
            </button>
          </form>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Open",   value: bugs.filter((b) => b.status === "Open").length,   color: "#f87171" },
          { label: "Fixed",  value: bugs.filter((b) => b.status === "Fixed").length,  color: "#34d399" },
          { label: "Closed", value: bugs.filter((b) => b.status === "Closed").length, color: "#94a3b8" },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl p-4 text-center"
            style={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.06)" }}>
            <p className="text-3xl font-bold" style={{ color: s.color }}>{s.value}</p>
            <p className="text-xs text-slate-400 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="flex gap-2">
        {["All", "Open", "Fixed", "Closed"].map((f) => (
          <button key={f} onClick={() => setFilter(f)}
            className="px-4 py-1.5 rounded-full text-sm font-medium transition-all"
            style={{
              background: filter === f ? "rgba(99,102,241,0.2)" : "rgba(255,255,255,0.04)",
              color: filter === f ? "#a5b4fc" : "#94a3b8",
              border: filter === f ? "1px solid rgba(99,102,241,0.4)" : "1px solid rgba(255,255,255,0.08)",
              cursor: "pointer",
            }}>
            {f}
          </button>
        ))}
      </div>

      {/* Bug list */}
      <div className="rounded-2xl overflow-hidden"
        style={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.06)" }}>
        {filtered.length === 0 ? (
          <div className="py-16 text-center text-slate-500">
            <p className="text-4xl mb-3">🐛</p>
            <p>No bugs found. Great job!</p>
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {filtered.map((bug) => {
              const sv = severityStyle[bug.severity] || severityStyle.Low;
              const st = statusStyle[bug.status]    || statusStyle.Open;
              return (
                <div key={bug.id} className="flex flex-col sm:flex-row sm:items-center gap-3 px-6 py-4 hover:bg-white/[0.02] transition-colors">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <p className="text-sm font-semibold text-white">{bug.title}</p>
                      <span className="text-xs px-2 py-0.5 rounded-full border font-semibold"
                        style={{ background: sv.bg, color: sv.color, borderColor: sv.border }}>
                        {bug.severity}
                      </span>
                    </div>
                    {bug.req && <p className="text-xs text-slate-500">Req: {bug.req}</p>}
                    <p className="text-xs text-slate-600 mt-0.5">{bug.date}</p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="text-xs px-2.5 py-1 rounded-full font-semibold"
                      style={{ background: st.bg, color: st.color }}>
                      {bug.status}
                    </span>
                    {bug.status === "Open" && (
                      <button onClick={() => updateStatus(bug.id, "Fixed")}
                        className="text-xs px-3 py-1 rounded-lg font-medium"
                        style={{ background: "rgba(52,211,153,0.15)", color: "#34d399", border: "none", cursor: "pointer" }}>
                        Mark Fixed
                      </button>
                    )}
                    {bug.status === "Fixed" && (
                      <button onClick={() => updateStatus(bug.id, "Closed")}
                        className="text-xs px-3 py-1 rounded-lg font-medium"
                        style={{ background: "rgba(148,163,184,0.15)", color: "#94a3b8", border: "none", cursor: "pointer" }}>
                        Close
                      </button>
                    )}
                    <button onClick={() => deleteBug(bug.id)}
                      className="text-xs px-2 py-1 rounded-lg text-slate-600 hover:text-red-400 transition-colors"
                      style={{ background: "none", border: "none", cursor: "pointer" }}>
                      ✕
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

const lbl = {
  display: "block", fontSize: "0.7rem", fontWeight: "600",
  textTransform: "uppercase", letterSpacing: "0.05em",
  color: "#94a3b8", marginBottom: "0.35rem",
};
