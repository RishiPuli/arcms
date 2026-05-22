import { useRequirements } from "@/context/RequirementsContext";

const statusStyle = {
  "To Do":       { color: "#94a3b8", bg: "rgba(148,163,184,0.1)",  border: "rgba(148,163,184,0.2)"  },
  "In Progress": { color: "#a5b4fc", bg: "rgba(99,102,241,0.1)",   border: "rgba(99,102,241,0.25)"  },
  "Done":        { color: "#6ee7b7", bg: "rgba(52,211,153,0.1)",   border: "rgba(52,211,153,0.2)"   },
};
const priorityStyle = {
  High:   { color: "#f87171", bg: "rgba(239,68,68,0.12)",  border: "rgba(239,68,68,0.25)"  },
  Medium: { color: "#fbbf24", bg: "rgba(245,158,11,0.12)", border: "rgba(245,158,11,0.25)" },
  Low:    { color: "#94a3b8", bg: "rgba(148,163,184,0.1)", border: "rgba(148,163,184,0.2)" },
};

export default function MyTasksPage() {
  const { requirements, updateRequirement } = useRequirements();

  // Developer sees everything that isn't Done yet (simulate "assigned")
  const myTasks = requirements.filter((r) => r.status !== "Done");
  const done    = requirements.filter((r) => r.status === "Done");

  const handleStatus = (id, status) => updateRequirement(id, { status });

  const TaskCard = ({ req }) => {
    const ss = statusStyle[req.status] || statusStyle["To Do"];
    const ps = priorityStyle[req.priority] || priorityStyle.Low;
    return (
      <div className="rounded-xl p-5 space-y-3"
        style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-semibold text-white leading-snug">{req.title}</p>
          <span className="text-xs font-semibold px-2 py-0.5 rounded-full border flex-shrink-0"
            style={{ background: ps.bg, color: ps.color, borderColor: ps.border }}>
            {req.priority}
          </span>
        </div>
        <p className="text-xs text-slate-500">{req.description}</p>
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full border"
            style={{ background: ss.bg, color: ss.color, borderColor: ss.border }}>
            {req.status}
          </span>
          <div className="flex gap-2">
            {req.status === "To Do" && (
              <button onClick={() => handleStatus(req.id, "In Progress")}
                className="text-xs px-3 py-1 rounded-lg font-medium transition-all"
                style={{ background: "rgba(99,102,241,0.15)", color: "#a5b4fc", border: "none", cursor: "pointer" }}
                onMouseEnter={(e) => e.currentTarget.style.background = "rgba(99,102,241,0.3)"}
                onMouseLeave={(e) => e.currentTarget.style.background = "rgba(99,102,241,0.15)"}>
                Start
              </button>
            )}
            {req.status === "In Progress" && (
              <button onClick={() => handleStatus(req.id, "Done")}
                className="text-xs px-3 py-1 rounded-lg font-medium transition-all"
                style={{ background: "rgba(52,211,153,0.15)", color: "#34d399", border: "none", cursor: "pointer" }}
                onMouseEnter={(e) => e.currentTarget.style.background = "rgba(52,211,153,0.3)"}
                onMouseLeave={(e) => e.currentTarget.style.background = "rgba(52,211,153,0.15)"}>
                Mark Done
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      <div>
        <h1 className="text-2xl font-bold text-white">My Tasks</h1>
        <p className="text-slate-400 text-sm mt-1">View assigned requirements and update their status.</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "To Do",       value: myTasks.filter(r => r.status === "To Do").length,       color: "#94a3b8" },
          { label: "In Progress", value: myTasks.filter(r => r.status === "In Progress").length, color: "#a5b4fc" },
          { label: "Completed",   value: done.length,                                             color: "#34d399" },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl p-4 text-center"
            style={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.06)" }}>
            <p className="text-3xl font-bold" style={{ color: s.color }}>{s.value}</p>
            <p className="text-xs text-slate-400 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Active tasks */}
      <div className="rounded-2xl overflow-hidden"
        style={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="px-6 py-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <h2 className="text-base font-semibold text-white">Active Tasks <span className="text-sm font-normal text-slate-400 ml-1">({myTasks.length})</span></h2>
        </div>
        <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {myTasks.length === 0
            ? <p className="text-slate-500 text-sm col-span-2 py-8 text-center">All tasks completed! 🎉</p>
            : myTasks.map((req) => <TaskCard key={req.id} req={req} />)}
        </div>
      </div>

      {/* Completed */}
      {done.length > 0 && (
        <div className="rounded-2xl overflow-hidden"
          style={{ background: "#1e293b", border: "1px solid rgba(52,211,153,0.15)" }}>
          <div className="px-6 py-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
            <h2 className="text-base font-semibold text-emerald-400">Completed <span className="text-sm font-normal text-slate-400 ml-1">({done.length})</span></h2>
          </div>
          <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {done.map((req) => <TaskCard key={req.id} req={req} />)}
          </div>
        </div>
      )}
    </div>
  );
}
