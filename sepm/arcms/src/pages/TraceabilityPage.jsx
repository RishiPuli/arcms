import { useState } from "react";
import { useRequirements } from "@/context/RequirementsContext";
import { useChangeRequests } from "@/context/ChangeRequestsContext";
import {
  GitBranch, GitPullRequest, ChevronRight, Link2, FileText,
  CheckCircle2, Clock, Circle, AlertCircle,
} from "lucide-react";

const statusStyle = {
  Done:        { color: "#34d399", bg: "rgba(52,211,153,0.1)",   icon: CheckCircle2 },
  "In Progress":{ color: "#fbbf24", bg: "rgba(251,191,36,0.1)",  icon: Clock        },
  "To Do":     { color: "#64748b", bg: "rgba(100,116,139,0.1)",  icon: Circle       },
};
const priorityStyle = {
  High:   { color: "#f87171", bg: "rgba(239,68,68,0.1)",    border: "rgba(239,68,68,0.25)"  },
  Medium: { color: "#fbbf24", bg: "rgba(245,158,11,0.1)",   border: "rgba(245,158,11,0.25)" },
  Low:    { color: "#94a3b8", bg: "rgba(148,163,184,0.1)",  border: "rgba(148,163,184,0.2)" },
};
const crStatusStyle = {
  Pending:  { color: "#fbbf24", bg: "rgba(245,158,11,0.12)",  border: "rgba(245,158,11,0.3)"  },
  Approved: { color: "#34d399", bg: "rgba(52,211,153,0.12)",  border: "rgba(52,211,153,0.3)"  },
  Rejected: { color: "#f87171", bg: "rgba(239,68,68,0.12)",   border: "rgba(239,68,68,0.3)"   },
};

// Static requirement→requirement relationship map
const REQ_LINKS = {
  "1": ["2", "3"],
  "2": ["1", "4"],
  "3": ["1", "2"],
  "4": ["2"],
};

function Badge({ label, style: s }) {
  return (
    <span
      style={{
        fontSize: "0.68rem",
        fontWeight: 600,
        padding: "2px 8px",
        borderRadius: "999px",
        background: s.bg,
        color: s.color,
        border: `1px solid ${s.border || "transparent"}`,
        whiteSpace: "nowrap",
      }}
    >
      {label}
    </span>
  );
}

function RequirementCard({ req, isSelected, onClick, crCount }) {
  const ss = statusStyle[req.status] || statusStyle["To Do"];
  const ps = priorityStyle[req.priority] || priorityStyle.Low;
  const StatusIcon = ss.icon;

  return (
    <div
      onClick={onClick}
      style={{
        background: isSelected ? "rgba(99,102,241,0.12)" : "#1e293b",
        border: isSelected
          ? "1px solid rgba(99,102,241,0.5)"
          : "1px solid rgba(255,255,255,0.06)",
        borderRadius: "14px",
        padding: "14px 16px",
        cursor: "pointer",
        transition: "all 0.18s",
        position: "relative",
      }}
      onMouseEnter={(e) => {
        if (!isSelected) e.currentTarget.style.borderColor = "rgba(99,102,241,0.3)";
      }}
      onMouseLeave={(e) => {
        if (!isSelected) e.currentTarget.style.borderColor = "rgba(255,255,255,0.06)";
      }}
    >
      {isSelected && (
        <div
          style={{
            position: "absolute",
            left: 0,
            top: "50%",
            transform: "translateY(-50%)",
            width: 3,
            height: "60%",
            background: "linear-gradient(#6366f1,#8b5cf6)",
            borderRadius: "0 4px 4px 0",
          }}
        />
      )}
      <div style={{ display: "flex", alignItems: "flex-start", gap: "10px" }}>
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: "10px",
            background: isSelected ? "rgba(99,102,241,0.2)" : "rgba(255,255,255,0.04)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <FileText
            style={{ width: 14, height: 14, color: isSelected ? "#a5b4fc" : "#64748b" }}
          />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p
            style={{
              fontSize: "0.8rem",
              fontWeight: 600,
              color: isSelected ? "#e2e8f0" : "#cbd5e1",
              lineHeight: 1.3,
              marginBottom: "6px",
            }}
          >
            {req.title}
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "4px", alignItems: "center" }}>
            <Badge label={req.priority} style={ps} />
            <span
              style={{
                display: "flex",
                alignItems: "center",
                gap: "4px",
                fontSize: "0.68rem",
                color: ss.color,
                background: ss.bg,
                padding: "2px 7px",
                borderRadius: "999px",
              }}
            >
              <StatusIcon style={{ width: 9, height: 9 }} />
              {req.status}
            </span>
            {crCount > 0 && (
              <span
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "3px",
                  fontSize: "0.68rem",
                  color: "#a5b4fc",
                  background: "rgba(99,102,241,0.1)",
                  padding: "2px 7px",
                  borderRadius: "999px",
                }}
              >
                <GitPullRequest style={{ width: 9, height: 9 }} />
                {crCount} CR{crCount !== 1 ? "s" : ""}
              </span>
            )}
          </div>
        </div>
        <ChevronRight
          style={{
            width: 14,
            height: 14,
            color: isSelected ? "#a5b4fc" : "#334155",
            flexShrink: 0,
            marginTop: 2,
          }}
        />
      </div>
    </div>
  );
}

function ChangeRequestRow({ cr }) {
  const ss = crStatusStyle[cr.status] || crStatusStyle.Pending;
  const ps = priorityStyle[cr.priority] || priorityStyle.Low;
  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-start",
        gap: "12px",
        padding: "12px 14px",
        borderRadius: "12px",
        background: "rgba(255,255,255,0.02)",
        border: "1px solid rgba(255,255,255,0.05)",
      }}
    >
      <div
        style={{
          width: 30,
          height: 30,
          borderRadius: "9px",
          background: "rgba(251,191,36,0.1)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <GitPullRequest style={{ width: 14, height: 14, color: "#fbbf24" }} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontSize: "0.8rem", fontWeight: 600, color: "#cbd5e1", lineHeight: 1.3 }}>
          {cr.description}
        </p>
        {cr.reason && (
          <p style={{ fontSize: "0.72rem", color: "#475569", marginTop: "3px", fontStyle: "italic" }}>
            {cr.reason}
          </p>
        )}
        <div style={{ display: "flex", gap: "6px", marginTop: "6px", flexWrap: "wrap" }}>
          <Badge label={cr.priority} style={ps} />
          <Badge label={cr.status} style={ss} />
          <span style={{ fontSize: "0.68rem", color: "#334155" }}>{cr.date}</span>
        </div>
      </div>
    </div>
  );
}

function RelatedReqRow({ req, changeRequests }) {
  const ss = statusStyle[req.status] || statusStyle["To Do"];
  const ps = priorityStyle[req.priority] || priorityStyle.Low;
  const crCount = changeRequests.filter((c) => c.requirementId === req.id).length;
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "10px",
        padding: "11px 14px",
        borderRadius: "12px",
        background: "rgba(255,255,255,0.02)",
        border: "1px solid rgba(255,255,255,0.05)",
      }}
    >
      <div
        style={{
          width: 8,
          height: 8,
          borderRadius: "50%",
          background: ss.color,
          flexShrink: 0,
        }}
      />
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontSize: "0.8rem", fontWeight: 600, color: "#cbd5e1" }}>{req.title}</p>
        <p style={{ fontSize: "0.7rem", color: "#475569", marginTop: "2px", overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis" }}>
          {req.description}
        </p>
      </div>
      <div style={{ display: "flex", gap: "4px", flexShrink: 0, flexWrap: "wrap", justifyContent: "flex-end" }}>
        <Badge label={req.priority} style={ps} />
        {crCount > 0 && (
          <Badge
            label={`${crCount} CR`}
            style={{ color: "#a5b4fc", bg: "rgba(99,102,241,0.1)", border: "transparent" }}
          />
        )}
      </div>
    </div>
  );
}

export default function TraceabilityPage() {
  const { requirements } = useRequirements();
  const { changeRequests } = useChangeRequests();
  const [selectedId, setSelectedId] = useState(null);

  const selectedReq = requirements.find((r) => r.id === selectedId);
  const linkedCRs = selectedId
    ? changeRequests.filter((cr) => cr.requirementId === selectedId)
    : [];
  const relatedIds = (REQ_LINKS[selectedId] || []);
  const relatedReqs = requirements.filter((r) => relatedIds.includes(r.id));

  // Summary stats
  const totalLinks = requirements.reduce((acc, r) => acc + (REQ_LINKS[r.id] || []).length, 0);
  const reqsWithCRs = requirements.filter((r) =>
    changeRequests.some((cr) => cr.requirementId === r.id)
  ).length;

  return (
    <div style={{ maxWidth: "1100px", margin: "0 auto", paddingBottom: "48px" }}>
      {/* Header */}
      <div style={{ marginBottom: "24px" }}>
        <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "white", marginBottom: "4px" }}>
          Traceability Matrix
        </h1>
        <p style={{ color: "#64748b", fontSize: "0.875rem" }}>
          Visualize links between requirements and change requests. Click any requirement to explore its trace.
        </p>
      </div>

      {/* Summary widgets */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
          gap: "14px",
          marginBottom: "24px",
        }}
      >
        {[
          {
            label: "Total Requirements",
            value: requirements.length,
            icon: FileText,
            color: "#818cf8",
            bg: "rgba(129,140,248,0.1)",
          },
          {
            label: "Total Change Requests",
            value: changeRequests.length,
            icon: GitPullRequest,
            color: "#fbbf24",
            bg: "rgba(251,191,36,0.1)",
          },
          {
            label: "Req–Req Links",
            value: totalLinks,
            icon: Link2,
            color: "#34d399",
            bg: "rgba(52,211,153,0.1)",
          },
          {
            label: "Reqs with CRs",
            value: reqsWithCRs,
            icon: AlertCircle,
            color: "#f87171",
            bg: "rgba(239,68,68,0.1)",
          },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <div
            key={label}
            style={{
              background: "#1e293b",
              border: "1px solid rgba(255,255,255,0.06)",
              borderRadius: "16px",
              padding: "16px",
              display: "flex",
              alignItems: "center",
              gap: "12px",
            }}
          >
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: "11px",
                background: bg,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <Icon style={{ width: 18, height: 18, color }} />
            </div>
            <div>
              <p style={{ fontSize: "1.5rem", fontWeight: 700, color: "white", lineHeight: 1 }}>
                {value}
              </p>
              <p style={{ fontSize: "0.7rem", color: "#64748b", marginTop: "3px" }}>{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Main 2-col layout */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "300px 1fr",
          gap: "20px",
          alignItems: "start",
        }}
      >
        {/* Left: Requirement list */}
        <div
          style={{
            background: "#1e293b",
            border: "1px solid rgba(255,255,255,0.06)",
            borderRadius: "18px",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              padding: "14px 16px",
              borderBottom: "1px solid rgba(255,255,255,0.06)",
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <GitBranch style={{ width: 15, height: 15, color: "#a5b4fc" }} />
            <span style={{ fontSize: "0.8rem", fontWeight: 600, color: "white" }}>
              Requirements
            </span>
            <span
              style={{
                marginLeft: "auto",
                fontSize: "0.7rem",
                color: "#475569",
                background: "rgba(255,255,255,0.05)",
                padding: "2px 8px",
                borderRadius: "999px",
              }}
            >
              {requirements.length}
            </span>
          </div>
          <div style={{ padding: "10px", display: "flex", flexDirection: "column", gap: "6px" }}>
            {requirements.map((req) => (
              <RequirementCard
                key={req.id}
                req={req}
                isSelected={selectedId === req.id}
                onClick={() =>
                  setSelectedId((prev) => (prev === req.id ? null : req.id))
                }
                crCount={changeRequests.filter((cr) => cr.requirementId === req.id).length}
              />
            ))}
          </div>
        </div>

        {/* Right: Trace detail */}
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {!selectedReq ? (
            <div
              style={{
                background: "#1e293b",
                border: "1px solid rgba(255,255,255,0.06)",
                borderRadius: "18px",
                padding: "60px 20px",
                textAlign: "center",
              }}
            >
              <p style={{ fontSize: "2.5rem", marginBottom: "12px" }}>🔗</p>
              <p style={{ color: "white", fontWeight: 600, fontSize: "1rem" }}>
                Select a requirement
              </p>
              <p style={{ color: "#475569", fontSize: "0.875rem", marginTop: "6px" }}>
                Click any requirement on the left to explore its trace links, related requirements, and change requests.
              </p>
            </div>
          ) : (
            <>
              {/* Selected requirement banner */}
              <div
                style={{
                  background: "linear-gradient(135deg,rgba(99,102,241,0.15),rgba(139,92,246,0.1))",
                  border: "1px solid rgba(99,102,241,0.3)",
                  borderRadius: "16px",
                  padding: "16px 20px",
                  display: "flex",
                  alignItems: "center",
                  gap: "14px",
                }}
              >
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: "12px",
                    background: "rgba(99,102,241,0.2)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <FileText style={{ width: 18, height: 18, color: "#a5b4fc" }} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: "0.7rem", color: "#a5b4fc", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "3px" }}>
                    Tracing
                  </p>
                  <p style={{ fontSize: "1rem", fontWeight: 700, color: "white" }}>
                    {selectedReq.title}
                  </p>
                  <p style={{ fontSize: "0.78rem", color: "#64748b", marginTop: "3px", overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis" }}>
                    {selectedReq.description}
                  </p>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "6px", alignItems: "flex-end", flexShrink: 0 }}>
                  <Badge
                    label={selectedReq.priority}
                    style={priorityStyle[selectedReq.priority] || priorityStyle.Low}
                  />
                  <span style={{ fontSize: "0.68rem", color: "#475569" }}>
                    {linkedCRs.length} change request{linkedCRs.length !== 1 ? "s" : ""}
                  </span>
                </div>
              </div>

              {/* Relation path visualization */}
              <div
                style={{
                  background: "#1e293b",
                  border: "1px solid rgba(255,255,255,0.06)",
                  borderRadius: "16px",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    padding: "13px 16px",
                    borderBottom: "1px solid rgba(255,255,255,0.06)",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                  }}
                >
                  <Link2 style={{ width: 14, height: 14, color: "#34d399" }} />
                  <span style={{ fontSize: "0.8rem", fontWeight: 600, color: "white" }}>
                    Related Requirements
                  </span>
                  <span style={{ marginLeft: "auto", fontSize: "0.7rem", color: "#475569" }}>
                    {relatedReqs.length} linked
                  </span>
                </div>
                <div style={{ padding: "12px", display: "flex", flexDirection: "column", gap: "8px" }}>
                  {relatedReqs.length === 0 ? (
                    <p
                      style={{
                        fontSize: "0.85rem",
                        color: "#475569",
                        textAlign: "center",
                        padding: "24px 0",
                      }}
                    >
                      No related requirements found.
                    </p>
                  ) : (
                    relatedReqs.map((r) => (
                      <RelatedReqRow key={r.id} req={r} changeRequests={changeRequests} />
                    ))
                  )}
                </div>
              </div>

              {/* Linked change requests */}
              <div
                style={{
                  background: "#1e293b",
                  border: "1px solid rgba(255,255,255,0.06)",
                  borderRadius: "16px",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    padding: "13px 16px",
                    borderBottom: "1px solid rgba(255,255,255,0.06)",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                  }}
                >
                  <GitPullRequest style={{ width: 14, height: 14, color: "#fbbf24" }} />
                  <span style={{ fontSize: "0.8rem", fontWeight: 600, color: "white" }}>
                    Linked Change Requests
                  </span>
                  <span style={{ marginLeft: "auto", fontSize: "0.7rem", color: "#475569" }}>
                    {linkedCRs.length}
                  </span>
                </div>
                <div style={{ padding: "12px", display: "flex", flexDirection: "column", gap: "8px" }}>
                  {linkedCRs.length === 0 ? (
                    <p
                      style={{
                        fontSize: "0.85rem",
                        color: "#475569",
                        textAlign: "center",
                        padding: "24px 0",
                      }}
                    >
                      No change requests linked to this requirement.
                    </p>
                  ) : (
                    linkedCRs.map((cr) => <ChangeRequestRow key={cr.id} cr={cr} />)
                  )}
                </div>
              </div>

              {/* All CRs traceability table */}
              <div
                style={{
                  background: "#1e293b",
                  border: "1px solid rgba(255,255,255,0.06)",
                  borderRadius: "16px",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    padding: "13px 16px",
                    borderBottom: "1px solid rgba(255,255,255,0.06)",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                  }}
                >
                  <GitBranch style={{ width: 14, height: 14, color: "#a78bfa" }} />
                  <span style={{ fontSize: "0.8rem", fontWeight: 600, color: "white" }}>
                    Full Trace: All Requirements & CRs
                  </span>
                </div>
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                      <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                        {["Requirement", "Priority", "Status", "Change Requests"].map((h) => (
                          <th
                            key={h}
                            style={{
                              padding: "10px 16px",
                              fontSize: "0.68rem",
                              fontWeight: 600,
                              textTransform: "uppercase",
                              letterSpacing: "0.05em",
                              color: "#475569",
                              textAlign: "left",
                            }}
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {requirements.map((r) => {
                        const crs = changeRequests.filter((cr) => cr.requirementId === r.id);
                        const ss = statusStyle[r.status] || statusStyle["To Do"];
                        const ps = priorityStyle[r.priority] || priorityStyle.Low;
                        const isHighlighted = r.id === selectedId;
                        return (
                          <tr
                            key={r.id}
                            style={{
                              borderBottom: "1px solid rgba(255,255,255,0.04)",
                              background: isHighlighted
                                ? "rgba(99,102,241,0.08)"
                                : "transparent",
                              cursor: "pointer",
                              transition: "background 0.15s",
                            }}
                            onClick={() => setSelectedId(r.id === selectedId ? null : r.id)}
                            onMouseEnter={(e) => {
                              if (!isHighlighted)
                                e.currentTarget.style.background = "rgba(255,255,255,0.02)";
                            }}
                            onMouseLeave={(e) => {
                              if (!isHighlighted)
                                e.currentTarget.style.background = "transparent";
                            }}
                          >
                            <td style={{ padding: "10px 16px" }}>
                              <p style={{ fontSize: "0.8rem", fontWeight: isHighlighted ? 700 : 500, color: isHighlighted ? "#a5b4fc" : "#cbd5e1" }}>
                                {r.title}
                              </p>
                            </td>
                            <td style={{ padding: "10px 16px" }}>
                              <Badge label={r.priority} style={ps} />
                            </td>
                            <td style={{ padding: "10px 16px" }}>
                              <span
                                style={{
                                  fontSize: "0.7rem",
                                  fontWeight: 600,
                                  color: ss.color,
                                  background: ss.bg,
                                  padding: "2px 8px",
                                  borderRadius: "999px",
                                }}
                              >
                                {r.status}
                              </span>
                            </td>
                            <td style={{ padding: "10px 16px" }}>
                              {crs.length === 0 ? (
                                <span style={{ fontSize: "0.75rem", color: "#334155" }}>—</span>
                              ) : (
                                <div style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
                                  {crs.map((cr) => {
                                    const cs = crStatusStyle[cr.status] || crStatusStyle.Pending;
                                    return (
                                      <span
                                        key={cr.id}
                                        style={{
                                          fontSize: "0.65rem",
                                          fontWeight: 600,
                                          padding: "2px 7px",
                                          borderRadius: "999px",
                                          background: cs.bg,
                                          color: cs.color,
                                          border: `1px solid ${cs.border}`,
                                          maxWidth: "120px",
                                          overflow: "hidden",
                                          whiteSpace: "nowrap",
                                          textOverflow: "ellipsis",
                                          display: "inline-block",
                                        }}
                                        title={cr.description}
                                      >
                                        {cr.description.length > 20
                                          ? cr.description.slice(0, 20) + "…"
                                          : cr.description}
                                      </span>
                                    );
                                  })}
                                </div>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
