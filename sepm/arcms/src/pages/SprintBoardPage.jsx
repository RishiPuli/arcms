import { useRequirements } from "@/context/RequirementsContext";

const STATUSES = ["To Do", "In Progress", "Testing", "Done"];

const statusStyle = {
  "To Do":       { bg: "rgba(148,163,184,0.1)", border: "rgba(148,163,184,0.2)", dot: "#94a3b8", label: "#94a3b8" },
  "In Progress": { bg: "rgba(99,102,241,0.1)",  border: "rgba(99,102,241,0.25)", dot: "#818cf8", label: "#a5b4fc" },
  "Testing":     { bg: "rgba(167,139,250,0.1)", border: "rgba(167,139,250,0.25)",dot: "#a78bfa", label: "#c4b5fd" },
  "Done":        { bg: "rgba(52,211,153,0.1)",  border: "rgba(52,211,153,0.2)",  dot: "#34d399", label: "#6ee7b7" },
};

const priorityBadge = {
  High:   { color: "#f87171", bg: "rgba(239,68,68,0.12)",   border: "rgba(239,68,68,0.25)"   },
  Medium: { color: "#fbbf24", bg: "rgba(245,158,11,0.12)",  border: "rgba(245,158,11,0.25)"  },
  Low:    { color: "#94a3b8", bg: "rgba(148,163,184,0.1)",  border: "rgba(148,163,184,0.2)"  },
};

export default function SprintBoardPage() {
  const { requirements, updateRequirement } = useRequirements();

  const getColumn = (status) => requirements.filter((r) => r.status === status);

  return (
    <div className="space-y-6 max-w-full pb-12">
      <div>
        <h1 className="text-2xl font-bold text-white">Sprint Board</h1>
        <p className="text-slate-400 text-sm mt-1">Track progress across all sprint columns. Drag or use the move button to update status.</p>
      </div>

      {/* Kanban columns */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
        {STATUSES.map((status) => {
          const st = statusStyle[status];
          const cards = getColumn(status);
          return (
            <div key={status} className="rounded-2xl flex flex-col overflow-hidden"
              style={{ background: "#1e293b", border: `1px solid ${st.border}` }}>
              {/* Column header */}
              <div className="flex items-center justify-between px-4 py-3"
                style={{ borderBottom: `1px solid ${st.border}`, background: st.bg }}>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ background: st.dot }} />
                  <span className="text-sm font-semibold" style={{ color: st.label }}>{status}</span>
                </div>
                <span className="text-xs font-bold px-2 py-0.5 rounded-full"
                  style={{ background: "rgba(255,255,255,0.07)", color: "#94a3b8" }}>
                  {cards.length}
                </span>
              </div>

              {/* Cards */}
              <div className="p-3 space-y-3 min-h-24">
                {cards.length === 0 && (
                  <div className="text-center py-6 text-slate-600 text-xs">No items</div>
                )}
                {cards.map((req) => {
                  const pb = priorityBadge[req.priority] || priorityBadge.Low;
                  const nextStatus = STATUSES[STATUSES.indexOf(status) + 1];
                  return (
                    <div key={req.id} className="rounded-xl p-4 space-y-3"
                      style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)" }}>
                      <p className="text-sm font-semibold text-white leading-snug">{req.title}</p>
                      <p className="text-xs text-slate-500 line-clamp-2">{req.description}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-full border"
                          style={{ background: pb.bg, color: pb.color, borderColor: pb.border }}>
                          {req.priority}
                        </span>
                        {nextStatus && (
                          <button
                            onClick={() => updateRequirement(req.id, { status: nextStatus })}
                            className="text-xs font-medium px-2 py-1 rounded-lg transition-all"
                            style={{ background: "rgba(99,102,241,0.15)", color: "#a5b4fc", border: "none", cursor: "pointer" }}
                            onMouseEnter={(e) => e.currentTarget.style.background = "rgba(99,102,241,0.3)"}
                            onMouseLeave={(e) => e.currentTarget.style.background = "rgba(99,102,241,0.15)"}
                          >
                            → {nextStatus}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Summary stats */}
      <div className="rounded-2xl p-6"
        style={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.06)" }}>
        <h2 className="text-base font-semibold text-white mb-4">Sprint Summary</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {STATUSES.map((s) => {
            const count = getColumn(s).length;
            const pct = requirements.length > 0 ? Math.round((count / requirements.length) * 100) : 0;
            const st = statusStyle[s];
            return (
              <div key={s} className="space-y-2">
                <div className="flex justify-between text-xs text-slate-400">
                  <span style={{ color: st.label }}>{s}</span>
                  <span>{pct}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${pct}%`, background: st.dot }} />
                </div>
                <p className="text-2xl font-bold text-white">{count}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
