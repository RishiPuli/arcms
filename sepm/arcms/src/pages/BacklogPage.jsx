import { useState } from "react";
import { useRequirements } from "@/context/RequirementsContext";
import RequirementList from "@/components/RequirementList";
import RequirementForm from "@/components/RequirementForm";
import { Plus, X } from "lucide-react";

export default function BacklogPage() {
  const { requirements } = useRequirements();
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState("All");

  const priorities = ["All", "High", "Medium", "Low"];

  const filtered = filter === "All"
    ? requirements
    : requirements.filter((r) => r.priority === filter);

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Product Backlog</h1>
          <p className="text-slate-400 text-sm mt-1">Create, prioritize, and manage requirements.</p>
        </div>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white transition-all"
          style={{ background: showForm ? "rgba(239,68,68,0.15)" : "linear-gradient(135deg,#6366f1,#8b5cf6)", border: "none", cursor: "pointer" }}
        >
          {showForm ? <><X className="w-4 h-4" /> Cancel</> : <><Plus className="w-4 h-4" /> New Requirement</>}
        </button>
      </div>

      {/* New requirement form */}
      {showForm && (
        <div className="rounded-2xl overflow-hidden"
          style={{ background: "#1e293b", border: "1px solid rgba(99,102,241,0.3)" }}>
          <div className="px-6 py-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
            <h2 className="text-base font-semibold text-white">Create Requirement</h2>
          </div>
          <div className="p-6 max-w-xl">
            <RequirementForm onSaved={() => setShowForm(false)} />
          </div>
        </div>
      )}

      {/* Priority filter tabs */}
      <div className="flex gap-2 flex-wrap">
        {priorities.map((p) => (
          <button
            key={p}
            onClick={() => setFilter(p)}
            className="px-4 py-1.5 rounded-full text-sm font-medium transition-all"
            style={{
              background: filter === p ? "rgba(99,102,241,0.2)" : "rgba(255,255,255,0.04)",
              color: filter === p ? "#a5b4fc" : "#94a3b8",
              border: filter === p ? "1px solid rgba(99,102,241,0.4)" : "1px solid rgba(255,255,255,0.08)",
              cursor: "pointer",
            }}
          >
            {p}
            <span className="ml-1.5 text-xs opacity-70">
              ({p === "All" ? requirements.length : requirements.filter((r) => r.priority === p).length})
            </span>
          </button>
        ))}
      </div>

      {/* Backlog table */}
      <div className="rounded-2xl overflow-hidden"
        style={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="px-6 py-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <h2 className="text-base font-semibold text-white">
            {filter === "All" ? "All Requirements" : `${filter} Priority`}
            <span className="ml-2 text-sm font-normal text-slate-400">({filtered.length})</span>
          </h2>
        </div>
        <RequirementList role="Product Owner" filterPriorityOverride={filter !== "All" ? filter : null} />
      </div>
    </div>
  );
}
