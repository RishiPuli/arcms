import { useState } from "react";
import { useRequirements } from "@/context/RequirementsContext";
import { useChangeRequests } from "@/context/ChangeRequestsContext";
import { Activity, AlertTriangle, GitPullRequest, Link2 } from "lucide-react";

// Mock relationships: requirementId → array of related requirementIds
const RELATIONSHIPS = {
  "1": ["2", "3"],
  "2": ["1", "4"],
  "3": ["1", "2"],
  "4": ["2"],
};

// Mock system components affected per requirement
const COMPONENTS = {
  "1": [
    { name: "Authentication Service", impact: "High",   type: "Backend"  },
    { name: "Login UI",              impact: "High",   type: "Frontend" },
    { name: "User Database",         impact: "Medium", type: "Database" },
    { name: "Session Manager",       impact: "Medium", type: "Backend"  },
  ],
  "2": [
    { name: "Dashboard Component",   impact: "High",   type: "Frontend" },
    { name: "Role Access Control",   impact: "High",   type: "Backend"  },
    { name: "Navigation System",     impact: "Medium", type: "Frontend" },
    { name: "API Gateway",           impact: "Low",    type: "Backend"  },
  ],
  "3": [
    { name: "Notification Service",  impact: "High",   type: "Backend"  },
    { name: "Email Templates",       impact: "Medium", type: "Frontend" },
    { name: "Message Queue",         impact: "High",   type: "Backend"  },
  ],
  "4": [
    { name: "Theme Engine",          impact: "Medium", type: "Frontend" },
    { name: "User Preferences Store",impact: "Low",    type: "Database" },
    { name: "CSS Variables",         impact: "Low",    type: "Frontend" },
  ],
};

const impactColor = {
  High:   { color: "#f87171", bg: "rgba(239,68,68,0.12)",   border: "rgba(239,68,68,0.3)"   },
  Medium: { color: "#fbbf24", bg: "rgba(245,158,11,0.12)",  border: "rgba(245,158,11,0.3)"  },
  Low:    { color: "#34d399", bg: "rgba(52,211,153,0.12)",  border: "rgba(52,211,153,0.3)"  },
};
const statusStyle = {
  Pending:  { color: "#fbbf24", bg: "rgba(245,158,11,0.1)"  },
  Approved: { color: "#34d399", bg: "rgba(52,211,153,0.1)"  },
  Rejected: { color: "#f87171", bg: "rgba(239,68,68,0.1)"   },
};

function getOverallImpact(reqId, requirements) {
  const related   = (RELATIONSHIPS[reqId] || []).length;
  const components = (COMPONENTS[reqId] || []);
  const highComps  = components.filter((c) => c.impact === "High").length;
  if (related >= 2 || highComps >= 2) return "High";
  if (related === 1 || highComps === 1) return "Medium";
  return "Low";
}

export default function ImpactAnalysisPage() {
  const { requirements } = useRequirements();
  const { changeRequests } = useChangeRequests();
  const [selectedReqId, setSelectedReqId] = useState("");

  const selectedReq     = requirements.find((r) => r.id === selectedReqId);
  const relatedIds      = RELATIONSHIPS[selectedReqId] || [];
  const relatedReqs     = requirements.filter((r) => relatedIds.includes(r.id));
  const linkedCRs       = changeRequests.filter((cr) => cr.requirementId === selectedReqId);
  const components      = COMPONENTS[selectedReqId] || [];
  const overallImpact   = selectedReqId ? getOverallImpact(selectedReqId, requirements) : null;
  const ic              = overallImpact ? impactColor[overallImpact] : null;

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Impact Analysis</h1>
        <p className="text-slate-400 text-sm mt-1">
          Select a requirement to see its relationships, linked change requests, and affected system components.
        </p>
      </div>

      {/* Requirement selector */}
      <div className="rounded-2xl p-6"
        style={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.06)" }}>
        <label style={{ display: "block", fontSize: "0.75rem", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.05em", color: "#94a3b8", marginBottom: "0.5rem" }}>
          Select Requirement to Analyse
        </label>
        <select
          value={selectedReqId}
          onChange={(e) => setSelectedReqId(e.target.value)}
          style={{
            width: "100%", maxWidth: "480px",
            background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: "10px", padding: "0.65rem 0.85rem", fontSize: "0.9rem",
            color: "white", outline: "none", cursor: "pointer",
          }}
        >
          <option value="" style={{ background: "#1e293b" }}>— Choose a requirement —</option>
          {requirements.map((r) => (
            <option key={r.id} value={r.id} style={{ background: "#1e293b" }}>{r.title}</option>
          ))}
        </select>
      </div>

      {/* Analysis results */}
      {selectedReq ? (
        <>
          {/* Overall impact banner */}
          <div className="rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center gap-4"
            style={{ background: ic.bg, border: `1px solid ${ic.border}` }}>
            <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: "rgba(0,0,0,0.2)" }}>
              <Activity className="w-6 h-6" style={{ color: ic.color }} />
            </div>
            <div className="flex-1">
              <p className="text-xs font-semibold uppercase tracking-wider mb-0.5" style={{ color: ic.color }}>
                Overall Impact Level
              </p>
              <p className="text-2xl font-bold" style={{ color: ic.color }}>{overallImpact}</p>
              <p className="text-xs text-slate-400 mt-0.5">
                Based on {relatedReqs.length} related requirement(s) and {components.filter((c) => c.impact === "High").length} high-impact component(s).
              </p>
            </div>
            {overallImpact === "High" && (
              <div className="flex items-center gap-2 px-4 py-2 rounded-xl"
                style={{ background: "rgba(239,68,68,0.2)", border: "1px solid rgba(239,68,68,0.3)" }}>
                <AlertTriangle className="w-4 h-4 text-red-400" />
                <span className="text-sm font-semibold text-red-400">Critical — Review before approving</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Related requirements */}
            <div className="rounded-2xl overflow-hidden"
              style={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.06)" }}>
              <div className="px-5 py-4 flex items-center gap-2"
                style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                <Link2 className="w-4 h-4 text-indigo-400" />
                <h2 className="text-sm font-semibold text-white">Related Requirements</h2>
                <span className="ml-auto text-xs text-slate-500">{relatedReqs.length}</span>
              </div>
              <div className="p-4 space-y-3">
                {relatedReqs.length === 0 ? (
                  <p className="text-sm text-slate-500 py-4 text-center">No related requirements.</p>
                ) : relatedReqs.map((r) => {
                  const ri = impactColor[r.priority === "High" ? "High" : r.priority === "Medium" ? "Medium" : "Low"];
                  return (
                    <div key={r.id} className="rounded-xl p-4 flex items-start gap-3"
                      style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
                      <div className="w-2 h-2 rounded-full mt-2 flex-shrink-0" style={{ background: ri.color }} />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white">{r.title}</p>
                        <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{r.description}</p>
                        <div className="flex gap-2 mt-2">
                          <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: ri.bg, color: ri.color }}>
                            {r.priority}
                          </span>
                          <span className="text-xs px-2 py-0.5 rounded-full"
                            style={{ background: "rgba(255,255,255,0.05)", color: "#94a3b8" }}>
                            {r.status}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Affected components */}
            <div className="rounded-2xl overflow-hidden"
              style={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.06)" }}>
              <div className="px-5 py-4 flex items-center gap-2"
                style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                <Activity className="w-4 h-4 text-purple-400" />
                <h2 className="text-sm font-semibold text-white">Affected Components</h2>
                <span className="ml-auto text-xs text-slate-500">{components.length}</span>
              </div>
              <div className="p-4 space-y-3">
                {components.length === 0 ? (
                  <p className="text-sm text-slate-500 py-4 text-center">No component data available.</p>
                ) : components.map((comp, i) => {
                  const ci = impactColor[comp.impact];
                  return (
                    <div key={i} className="rounded-xl p-4 flex items-center gap-3"
                      style={{ background: "rgba(255,255,255,0.03)", border: `1px solid ${ci.border}` }}>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-white">{comp.name}</p>
                        <span className="text-xs text-slate-500">{comp.type}</span>
                      </div>
                      <span className="text-xs font-bold px-2.5 py-1 rounded-full border flex-shrink-0"
                        style={{ background: ci.bg, color: ci.color, borderColor: ci.border }}>
                        {comp.impact} Impact
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Linked Change Requests */}
          <div className="rounded-2xl overflow-hidden"
            style={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.06)" }}>
            <div className="px-5 py-4 flex items-center gap-2"
              style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
              <GitPullRequest className="w-4 h-4 text-amber-400" />
              <h2 className="text-sm font-semibold text-white">Linked Change Requests</h2>
              <span className="ml-auto text-xs text-slate-500">{linkedCRs.length}</span>
            </div>
            {linkedCRs.length === 0 ? (
              <div className="py-10 text-center text-slate-500">
                <p>No change requests linked to this requirement.</p>
              </div>
            ) : (
              <div className="divide-y divide-white/5">
                {linkedCRs.map((cr) => {
                  const ss = statusStyle[cr.status] || statusStyle.Pending;
                  const ps = impactColor[cr.priority === "High" ? "High" : cr.priority === "Medium" ? "Medium" : "Low"];
                  return (
                    <div key={cr.id} className="px-5 py-4 flex flex-col sm:flex-row sm:items-center gap-3 hover:bg-white/[0.02] transition-colors">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-white">{cr.description}</p>
                        {cr.reason && <p className="text-xs text-slate-500 mt-0.5 italic">{cr.reason}</p>}
                        <p className="text-xs text-slate-600 mt-1">{cr.date}</p>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-full"
                          style={{ background: ps.bg, color: ps.color }}>
                          {cr.priority}
                        </span>
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-full"
                          style={{ background: ss.bg, color: ss.color }}>
                          {cr.status}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="py-20 text-center rounded-2xl"
          style={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.06)" }}>
          <p className="text-5xl mb-4">🔍</p>
          <p className="text-white font-semibold text-lg">Select a requirement above</p>
          <p className="text-slate-400 text-sm mt-1">to view its impact analysis, related requirements, and change requests.</p>
        </div>
      )}
    </div>
  );
}
