import { useRequirements } from "@/context/RequirementsContext";

const statusStyle = {
  "To Do":       { color: "#94a3b8", bg: "rgba(148,163,184,0.1)",  border: "rgba(148,163,184,0.2)"  },
  "In Progress": { color: "#a5b4fc", bg: "rgba(99,102,241,0.1)",   border: "rgba(99,102,241,0.25)"  },
  "Testing":     { color: "#c4b5fd", bg: "rgba(167,139,250,0.1)",  border: "rgba(167,139,250,0.25)" },
  "Done":        { color: "#6ee7b7", bg: "rgba(52,211,153,0.1)",   border: "rgba(52,211,153,0.2)"   },
};

export default function TestCasesPage() {
  const { requirements, updateRequirement } = useRequirements();

  // Tester sees In Progress and Testing items
  const testable = requirements.filter((r) => ["In Progress", "Testing", "Done"].includes(r.status));

  const handleStatus = (id, status) => updateRequirement(id, { status });

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      <div>
        <h1 className="text-2xl font-bold text-white">Test Cases</h1>
        <p className="text-slate-400 text-sm mt-1">Review requirements and update their testing status.</p>
      </div>

      {/* Summary pills */}
      <div className="flex gap-3 flex-wrap">
        {["In Progress", "Testing", "Done"].map((s) => {
          const count = requirements.filter((r) => r.status === s).length;
          const ss = statusStyle[s];
          return (
            <div key={s} className="flex items-center gap-2 px-4 py-2 rounded-xl"
              style={{ background: ss.bg, border: `1px solid ${ss.border}` }}>
              <span className="text-sm font-semibold" style={{ color: ss.color }}>{s}</span>
              <span className="text-xs font-bold px-1.5 py-0.5 rounded-full"
                style={{ background: "rgba(255,255,255,0.1)", color: ss.color }}>{count}</span>
            </div>
          );
        })}
      </div>

      {/* Table */}
      <div className="rounded-2xl overflow-hidden"
        style={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="px-6 py-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <h2 className="text-base font-semibold text-white">Test Queue <span className="text-sm font-normal text-slate-400 ml-1">({testable.length})</span></h2>
        </div>

        {testable.length === 0 ? (
          <div className="py-16 text-center text-slate-500">
            <p className="text-4xl mb-3">🧪</p>
            <p>No requirements ready for testing yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                  {["Requirement", "Priority", "Status", "Actions"].map((h) => (
                    <th key={h} className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {testable.map((req, i) => {
                  const ss = statusStyle[req.status] || statusStyle["To Do"];
                  return (
                    <tr key={req.id}
                      style={{ borderBottom: i < testable.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none" }}
                      onMouseEnter={(e) => e.currentTarget.style.background = "rgba(255,255,255,0.02)"}
                      onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}>
                      <td className="px-6 py-4">
                        <p className="font-semibold text-white">{req.title}</p>
                        <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{req.description}</p>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xs font-semibold"
                          style={{ color: req.priority === "High" ? "#f87171" : req.priority === "Medium" ? "#fbbf24" : "#94a3b8" }}>
                          {req.priority}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2.5 py-1 rounded-full text-xs font-semibold border"
                          style={{ background: ss.bg, color: ss.color, borderColor: ss.border }}>
                          {req.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          {req.status !== "Testing" && req.status !== "Done" && (
                            <button onClick={() => handleStatus(req.id, "Testing")}
                              className="text-xs px-3 py-1 rounded-lg font-medium transition-all"
                              style={{ background: "rgba(167,139,250,0.15)", color: "#c4b5fd", border: "none", cursor: "pointer" }}
                              onMouseEnter={(e) => e.currentTarget.style.background = "rgba(167,139,250,0.3)"}
                              onMouseLeave={(e) => e.currentTarget.style.background = "rgba(167,139,250,0.15)"}>
                              Start Testing
                            </button>
                          )}
                          {req.status === "Testing" && (
                            <button onClick={() => handleStatus(req.id, "Done")}
                              className="text-xs px-3 py-1 rounded-lg font-medium transition-all"
                              style={{ background: "rgba(52,211,153,0.15)", color: "#34d399", border: "none", cursor: "pointer" }}
                              onMouseEnter={(e) => e.currentTarget.style.background = "rgba(52,211,153,0.3)"}
                              onMouseLeave={(e) => e.currentTarget.style.background = "rgba(52,211,153,0.15)"}>
                              Pass ✓
                            </button>
                          )}
                          {req.status === "Done" && (
                            <span className="text-xs text-emerald-400 font-semibold">✓ Verified</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
