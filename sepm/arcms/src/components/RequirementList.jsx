import { useState } from "react";
import { useRequirements } from "@/context/RequirementsContext";
import { ChevronUp, ChevronDown, Trash2 } from "lucide-react";

const PRIORITY_ORDER = { High: 0, Medium: 1, Low: 2 };
const STATUS_ORDER   = { "To Do": 0, "In Progress": 1, Testing: 2, Done: 3 };

const priorityStyle = {
  High:   { color: "#f87171", bg: "rgba(239,68,68,0.12)",   border: "rgba(239,68,68,0.3)"   },
  Medium: { color: "#fbbf24", bg: "rgba(245,158,11,0.12)",  border: "rgba(245,158,11,0.3)"  },
  Low:    { color: "#94a3b8", bg: "rgba(148,163,184,0.1)",  border: "rgba(148,163,184,0.2)" },
};
const statusStyle = {
  "To Do":       { color: "#94a3b8", bg: "rgba(148,163,184,0.1)",  border: "rgba(148,163,184,0.2)"  },
  "In Progress": { color: "#a5b4fc", bg: "rgba(99,102,241,0.1)",   border: "rgba(99,102,241,0.25)"  },
  "Testing":     { color: "#c4b5fd", bg: "rgba(167,139,250,0.1)",  border: "rgba(167,139,250,0.25)" },
  "Done":        { color: "#6ee7b7", bg: "rgba(52,211,153,0.1)",   border: "rgba(52,211,153,0.2)"   },
};

/**
 * Props:
 *  role                  – current user role
 *  filterPriorityOverride – when set, skip the built-in priority filter and apply this value
 */
export default function RequirementList({ role, filterPriorityOverride }) {
  const { requirements, updateRequirement, deleteRequirement } = useRequirements();
  const [sortField,     setSortField]     = useState("priority");
  const [sortDir,       setSortDir]       = useState("asc");
  const [filterStatus,   setFilterStatus]   = useState("All");
  const [filterPriority, setFilterPriority] = useState("All");

  const canEditStatus   = ["Developer", "Tester", "Scrum Master"].includes(role);
  const canEditPriority = role === "Product Owner";
  const canDelete       = role === "Product Owner";

  const activePriority = filterPriorityOverride ?? filterPriority;

  const handleSort = (field) => {
    if (sortField === field) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortField(field); setSortDir("asc"); }
  };

  const displayed = requirements
    .filter((r) => filterStatus  === "All" || r.status   === filterStatus)
    .filter((r) => activePriority === "All" || r.priority === activePriority)
    .sort((a, b) => {
      let cmp = 0;
      if (sortField === "priority") cmp = PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
      else if (sortField === "status") cmp = STATUS_ORDER[a.status]   - STATUS_ORDER[b.status];
      else cmp = a.title.localeCompare(b.title);
      return sortDir === "asc" ? cmp : -cmp;
    });

  const SortIcon = ({ field }) =>
    sortField !== field
      ? <ChevronUp className="w-3.5 h-3.5 opacity-25" />
      : sortDir === "asc"
        ? <ChevronUp   className="w-3.5 h-3.5 text-indigo-400" />
        : <ChevronDown className="w-3.5 h-3.5 text-indigo-400" />;

  const sel = {
    fontSize: "0.75rem",
    background: "rgba(255,255,255,0.06)",
    border: "1px solid rgba(255,255,255,0.1)",
    color: "#94a3b8",
    borderRadius: "8px",
    padding: "0.3rem 0.6rem",
    outline: "none",
    cursor: "pointer",
  };

  return (
    <div>
      {/* Filters – only show when there is no external override */}
      {!filterPriorityOverride && (
        <div className="flex flex-wrap gap-3 px-6 py-3"
          style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} style={sel}>
            {["All", "To Do", "In Progress", "Testing", "Done"].map((s) => (
              <option key={s} value={s} style={{ background: "#1e293b" }}>{s}</option>
            ))}
          </select>
          <select value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)} style={sel}>
            {["All", "High", "Medium", "Low"].map((p) => (
              <option key={p} value={p} style={{ background: "#1e293b" }}>{p}</option>
            ))}
          </select>
          <span className="ml-auto text-xs text-slate-500 self-center">
            {displayed.length}/{requirements.length} shown
          </span>
        </div>
      )}

      {/* Table */}
      {displayed.length === 0 ? (
        <div className="py-16 text-center text-slate-500">
          <p className="text-4xl mb-3">🗂️</p>
          <p className="font-medium">No requirements match your filters.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                {[
                  { label: "Title",    field: "title"    },
                  { label: "Priority", field: "priority" },
                  { label: "Status",   field: "status"   },
                  { label: "Actions",  field: null       },
                ].map(({ label, field }) => (
                  <th
                    key={label}
                    onClick={() => field && handleSort(field)}
                    className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 select-none"
                    style={{ cursor: field ? "pointer" : "default" }}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      {label}
                      {field && <SortIcon field={field} />}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {displayed.map((req, idx) => {
                const ps = priorityStyle[req.priority] || priorityStyle.Low;
                const ss = statusStyle[req.status]     || statusStyle["To Do"];
                return (
                  <tr
                    key={req.id}
                    style={{ borderBottom: idx < displayed.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none", transition: "background 0.12s" }}
                    onMouseEnter={(e) => e.currentTarget.style.background = "rgba(255,255,255,0.025)"}
                    onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                  >
                    {/* Title */}
                    <td className="px-6 py-4 max-w-[260px]">
                      <p className="font-semibold text-white truncate">{req.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{req.description}</p>
                    </td>

                    {/* Priority */}
                    <td className="px-6 py-4">
                      {canEditPriority ? (
                        <select
                          value={req.priority}
                          onChange={(e) => updateRequirement(req.id, { priority: e.target.value })}
                          className="text-xs rounded-full px-3 py-1 font-semibold border outline-none cursor-pointer"
                          style={{ background: ps.bg, color: ps.color, borderColor: ps.border }}
                        >
                          {["High", "Medium", "Low"].map((p) => (
                            <option key={p} value={p} style={{ background: "#1e293b" }}>{p}</option>
                          ))}
                        </select>
                      ) : (
                        <span className="px-3 py-1 rounded-full text-xs font-semibold border"
                          style={{ background: ps.bg, color: ps.color, borderColor: ps.border }}>
                          {req.priority}
                        </span>
                      )}
                    </td>

                    {/* Status */}
                    <td className="px-6 py-4">
                      {canEditStatus ? (
                        <select
                          value={req.status}
                          onChange={(e) => updateRequirement(req.id, { status: e.target.value })}
                          className="text-xs rounded-full px-3 py-1 font-semibold border outline-none cursor-pointer"
                          style={{ background: ss.bg, color: ss.color, borderColor: ss.border }}
                        >
                          {["To Do", "In Progress", ...(role === "Tester" ? ["Testing"] : []), "Done"].map((s) => (
                            <option key={s} value={s} style={{ background: "#1e293b" }}>{s}</option>
                          ))}
                        </select>
                      ) : (
                        <span className="px-3 py-1 rounded-full text-xs font-semibold border"
                          style={{ background: ss.bg, color: ss.color, borderColor: ss.border }}>
                          {req.status}
                        </span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4">
                      {canDelete && (
                        <button
                          onClick={() => deleteRequirement(req.id)}
                          title="Delete"
                          className="w-8 h-8 rounded-lg flex items-center justify-center transition-all"
                          style={{ background: "none", border: "none", cursor: "pointer", color: "#64748b" }}
                          onMouseEnter={(e) => { e.currentTarget.style.color = "#f87171"; e.currentTarget.style.background = "rgba(239,68,68,0.1)"; }}
                          onMouseLeave={(e) => { e.currentTarget.style.color = "#64748b"; e.currentTarget.style.background = "none"; }}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
