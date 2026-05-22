import { useRequirements } from "@/context/RequirementsContext";

export default function AnalyticsPage() {
  const { requirements } = useRequirements();

  const total      = requirements.length || 1; // avoid /0
  const done       = requirements.filter((r) => r.status === "Done").length;
  const inProgress = requirements.filter((r) => r.status === "In Progress").length;
  const toDo       = requirements.filter((r) => r.status === "To Do").length;
  const highPri    = requirements.filter((r) => r.priority === "High").length;
  const medPri     = requirements.filter((r) => r.priority === "Medium").length;
  const lowPri     = requirements.filter((r) => r.priority === "Low").length;

  const pct = (n) => Math.round((n / total) * 100);

  const statusBars = [
    { label: "Done",        value: done,       pct: pct(done),       color: "#34d399", bg: "rgba(52,211,153,0.15)"  },
    { label: "In Progress", value: inProgress, pct: pct(inProgress), color: "#818cf8", bg: "rgba(129,140,248,0.15)" },
    { label: "To Do",       value: toDo,       pct: pct(toDo),       color: "#94a3b8", bg: "rgba(148,163,184,0.1)"  },
  ];

  const priorityBars = [
    { label: "High",   value: highPri, pct: pct(highPri), color: "#f87171" },
    { label: "Medium", value: medPri,  pct: pct(medPri),  color: "#fbbf24" },
    { label: "Low",    value: lowPri,  pct: pct(lowPri),  color: "#94a3b8" },
  ];

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      <div>
        <h1 className="text-2xl font-bold text-white">Analytics</h1>
        <p className="text-slate-400 text-sm mt-1">Track completion rates, priority distribution, and sprint health.</p>
      </div>

      {/* Top KPI cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Total",       value: requirements.length, color: "#818cf8" },
          { label: "Done",        value: done,                color: "#34d399" },
          { label: "In Progress", value: inProgress,          color: "#fbbf24" },
          { label: "Completion",  value: `${pct(done)}%`,     color: "#a78bfa" },
        ].map((k) => (
          <div key={k.label} className="rounded-2xl p-5 text-center"
            style={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.06)" }}>
            <p className="text-3xl font-bold" style={{ color: k.color }}>{k.value}</p>
            <p className="text-xs text-slate-400 mt-1">{k.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status distribution */}
        <div className="rounded-2xl p-6"
          style={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.06)" }}>
          <h2 className="text-base font-semibold text-white mb-5">Status Distribution</h2>
          <div className="space-y-5">
            {statusBars.map((b) => (
              <div key={b.label}>
                <div className="flex justify-between text-xs text-slate-400 mb-1.5">
                  <span style={{ color: b.color }}>{b.label}</span>
                  <span className="font-semibold text-white">{b.value} <span className="text-slate-500 font-normal">({b.pct}%)</span></span>
                </div>
                <div className="h-3 rounded-full bg-white/5 overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${b.pct}%`, background: b.color, boxShadow: `0 0 8px ${b.color}60` }} />
                </div>
              </div>
            ))}
          </div>

          {/* Donut visual (CSS-only) */}
          <div className="mt-6 flex items-center justify-center gap-6">
            <div className="relative w-28 h-28 flex-shrink-0">
              <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                <circle cx="18" cy="18" r="15.9155" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="3.5" />
                <circle cx="18" cy="18" r="15.9155" fill="none" stroke="#34d399" strokeWidth="3.5"
                  strokeDasharray={`${pct(done)} ${100 - pct(done)}`} strokeLinecap="round" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xl font-bold text-white">{pct(done)}%</span>
                <span className="text-xs text-slate-400">Done</span>
              </div>
            </div>
            <div className="space-y-2">
              {statusBars.map((b) => (
                <div key={b.label} className="flex items-center gap-2 text-xs">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ background: b.color }} />
                  <span className="text-slate-400">{b.label}</span>
                  <span className="ml-auto font-semibold text-white">{b.pct}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Priority breakdown */}
        <div className="rounded-2xl p-6"
          style={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.06)" }}>
          <h2 className="text-base font-semibold text-white mb-5">Priority Breakdown</h2>
          <div className="space-y-5">
            {priorityBars.map((b) => (
              <div key={b.label}>
                <div className="flex justify-between text-xs text-slate-400 mb-1.5">
                  <span style={{ color: b.color }}>{b.label} Priority</span>
                  <span className="font-semibold text-white">{b.value} <span className="text-slate-500 font-normal">({b.pct}%)</span></span>
                </div>
                <div className="h-3 rounded-full bg-white/5 overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${b.pct}%`, background: b.color }} />
                </div>
              </div>
            ))}
          </div>

          {/* Visual bar chart */}
          <div className="mt-6 flex items-end justify-center gap-4 h-24">
            {priorityBars.map((b) => (
              <div key={b.label} className="flex flex-col items-center gap-2 flex-1">
                <span className="text-xs font-bold text-white">{b.value}</span>
                <div className="w-full rounded-t-lg transition-all duration-700"
                  style={{ height: `${Math.max(b.pct, 4)}%`, background: b.color, opacity: 0.8, minHeight: "4px" }} />
                <span className="text-xs text-slate-500">{b.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent requirements table */}
      <div className="rounded-2xl overflow-hidden"
        style={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="px-6 py-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <h2 className="text-base font-semibold text-white">All Requirements</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                {["Title", "Priority", "Status"].map((h) => (
                  <th key={h} className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {requirements.map((req, i) => (
                <tr key={req.id}
                  style={{ borderBottom: i < requirements.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none" }}
                  onMouseEnter={(e) => e.currentTarget.style.background = "rgba(255,255,255,0.02)"}
                  onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}>
                  <td className="px-6 py-3 font-medium text-white">{req.title}</td>
                  <td className="px-6 py-3">
                    <span className="text-xs font-semibold"
                      style={{ color: req.priority === "High" ? "#f87171" : req.priority === "Medium" ? "#fbbf24" : "#94a3b8" }}>
                      {req.priority}
                    </span>
                  </td>
                  <td className="px-6 py-3">
                    <span className="text-xs font-semibold"
                      style={{ color: req.status === "Done" ? "#34d399" : req.status === "In Progress" ? "#818cf8" : "#94a3b8" }}>
                      {req.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
