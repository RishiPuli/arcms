import { useState, useMemo } from "react";
import { useComments } from "@/context/CommentsContext";
import { useRequirements } from "@/context/RequirementsContext";
import { useChangeRequests } from "@/context/ChangeRequestsContext";
import { useAuth } from "@/context/AuthContext";
import CommentThread from "@/components/CommentThread";
import {
  MessageSquare, Users, FileText, GitPullRequest, Search,
  Pin, TrendingUp, ChevronDown, ChevronRight, Hash,
} from "lucide-react";

const ROLE_COLORS = {
  "Product Owner": { color: "#93c5fd", bg: "rgba(96,165,250,0.12)" },
  "Scrum Master":  { color: "#fcd34d", bg: "rgba(251,191,36,0.12)" },
  "Developer":     { color: "#6ee7b7", bg: "rgba(52,211,153,0.12)" },
  "Tester":        { color: "#c4b5fd", bg: "rgba(167,139,250,0.12)" },
};

function timeAgo(iso) {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

const priorityStyle = {
  High:   { color: "#f87171", bg: "rgba(239,68,68,0.1)",   border: "rgba(239,68,68,0.25)"  },
  Medium: { color: "#fbbf24", bg: "rgba(245,158,11,0.1)",  border: "rgba(245,158,11,0.25)" },
  Low:    { color: "#94a3b8", bg: "rgba(148,163,184,0.1)", border: "rgba(148,163,184,0.2)" },
};

function Badge({ label, style: s }) {
  return (
    <span style={{
      fontSize: "0.65rem", fontWeight: 600,
      padding: "2px 8px", borderRadius: "999px",
      background: s?.bg || "rgba(255,255,255,0.06)",
      color: s?.color || "#94a3b8",
      border: `1px solid ${s?.border || "transparent"}`,
      whiteSpace: "nowrap",
    }}>
      {label}
    </span>
  );
}

// ─── Thread Section (collapsible) ──────────────────────────────────────────
function ThreadSection({ title, icon: Icon, iconColor, iconBg, targetType, targetId, targetTitle, commentCount, badges = [], defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div style={{
      background: "#1e293b",
      border: open ? "1px solid rgba(99,102,241,0.3)" : "1px solid rgba(255,255,255,0.06)",
      borderRadius: "16px",
      overflow: "hidden",
      transition: "border-color 0.2s",
    }}>
      {/* Section header / toggle */}
      <button
        onClick={() => setOpen((v) => !v)}
        style={{
          width: "100%",
          display: "flex",
          alignItems: "center",
          gap: "12px",
          padding: "14px 18px",
          background: "none",
          border: "none",
          cursor: "pointer",
          textAlign: "left",
          borderBottom: open ? "1px solid rgba(255,255,255,0.06)" : "none",
        }}
      >
        <div style={{
          width: 36, height: 36, borderRadius: "11px",
          background: iconBg,
          display: "flex", alignItems: "center", justifyContent: "center",
          flexShrink: 0,
        }}>
          <Icon style={{ width: 16, height: 16, color: iconColor }} />
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ fontSize: "0.85rem", fontWeight: 600, color: "white", marginBottom: "4px" }}>
            {title}
          </p>
          <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
            {badges.map((b, i) => <Badge key={i} label={b.label} style={b.style} />)}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "10px", flexShrink: 0 }}>
          <span style={{
            display: "flex", alignItems: "center", gap: "5px",
            fontSize: "0.75rem", color: commentCount > 0 ? "#a5b4fc" : "#475569",
            background: commentCount > 0 ? "rgba(99,102,241,0.12)" : "rgba(255,255,255,0.04)",
            padding: "4px 10px", borderRadius: "999px",
          }}>
            <MessageSquare style={{ width: 11, height: 11 }} />
            {commentCount} comment{commentCount !== 1 ? "s" : ""}
          </span>
          {open
            ? <ChevronDown style={{ width: 15, height: 15, color: "#475569" }} />
            : <ChevronRight style={{ width: 15, height: 15, color: "#475569" }} />
          }
        </div>
      </button>

      {/* Thread body */}
      {open && (
        <div style={{ padding: "16px 18px" }}>
          <CommentThread
            targetType={targetType}
            targetId={targetId}
            targetTitle={targetTitle}
          />
        </div>
      )}
    </div>
  );
}

// ─── Recent Discussions sidebar ─────────────────────────────────────────────
function RecentActivity({ comments }) {
  const recent = [...comments]
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    .slice(0, 8);

  return (
    <div style={{
      background: "#1e293b",
      border: "1px solid rgba(255,255,255,0.06)",
      borderRadius: "16px",
      overflow: "hidden",
    }}>
      <div style={{
        padding: "14px 16px",
        borderBottom: "1px solid rgba(255,255,255,0.06)",
        display: "flex", alignItems: "center", gap: "8px",
      }}>
        <TrendingUp style={{ width: 14, height: 14, color: "#34d399" }} />
        <span style={{ fontSize: "0.8rem", fontWeight: 600, color: "white" }}>
          Recent Discussions
        </span>
      </div>
      <div style={{ padding: "8px" }}>
        {recent.length === 0 ? (
          <p style={{ fontSize: "0.8rem", color: "#475569", textAlign: "center", padding: "20px 0" }}>
            No activity yet.
          </p>
        ) : (
          recent.map((c) => {
            const rc = ROLE_COLORS[c.author.role] || ROLE_COLORS["Developer"];
            return (
              <div key={c.id} style={{
                display: "flex", gap: "10px", alignItems: "flex-start",
                padding: "10px 8px",
                borderRadius: "10px",
                transition: "background 0.15s",
              }}
                onMouseEnter={(e) => e.currentTarget.style.background = "rgba(255,255,255,0.03)"}
                onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
              >
                <div style={{
                  width: 28, height: 28, borderRadius: "50%",
                  background: "linear-gradient(135deg,#6366f1,#8b5cf6)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "0.6rem", fontWeight: 700, color: "white", flexShrink: 0,
                }}>
                  {c.author.avatar}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "2px" }}>
                    <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "white" }}>
                      {c.author.name}
                    </span>
                    <span style={{
                      fontSize: "0.6rem", fontWeight: 600, padding: "1px 6px",
                      borderRadius: "999px", background: rc.bg, color: rc.color,
                    }}>
                      {c.author.role}
                    </span>
                  </div>
                  <p style={{
                    fontSize: "0.75rem", color: "#64748b", lineHeight: 1.4,
                    overflow: "hidden", display: "-webkit-box",
                    WebkitLineClamp: 2, WebkitBoxOrient: "vertical",
                  }}>
                    {c.content}
                  </p>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px", marginTop: "4px" }}>
                    <span style={{
                      fontSize: "0.65rem", color: "#334155",
                      display: "flex", alignItems: "center", gap: "3px",
                    }}>
                      {c.targetType === "requirement"
                        ? <FileText style={{ width: 9, height: 9 }} />
                        : <GitPullRequest style={{ width: 9, height: 9 }} />
                      }
                      {c.targetTitle}
                    </span>
                    <span style={{ fontSize: "0.62rem", color: "#334155", marginLeft: "auto" }}>
                      {timeAgo(c.timestamp)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

// ─── Participants widget ────────────────────────────────────────────────────
function Participants({ comments }) {
  const map = {};
  comments.forEach((c) => {
    if (!map[c.author.name]) {
      map[c.author.name] = { ...c.author, count: 0 };
    }
    map[c.author.name].count++;
  });
  const participants = Object.values(map).sort((a, b) => b.count - a.count);

  return (
    <div style={{
      background: "#1e293b",
      border: "1px solid rgba(255,255,255,0.06)",
      borderRadius: "16px",
      overflow: "hidden",
    }}>
      <div style={{
        padding: "14px 16px",
        borderBottom: "1px solid rgba(255,255,255,0.06)",
        display: "flex", alignItems: "center", gap: "8px",
      }}>
        <Users style={{ width: 14, height: 14, color: "#fbbf24" }} />
        <span style={{ fontSize: "0.8rem", fontWeight: 600, color: "white" }}>
          Active Collaborators
        </span>
      </div>
      <div style={{ padding: "12px" }}>
        {participants.map((p) => {
          const rc = ROLE_COLORS[p.role] || ROLE_COLORS["Developer"];
          return (
            <div key={p.name} style={{
              display: "flex", alignItems: "center", gap: "10px",
              padding: "8px 6px", borderRadius: "10px",
            }}>
              <div style={{
                width: 30, height: 30, borderRadius: "50%",
                background: "linear-gradient(135deg,#6366f1,#8b5cf6)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "0.62rem", fontWeight: 700, color: "white", flexShrink: 0,
              }}>
                {p.avatar}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: "0.78rem", fontWeight: 600, color: "white" }}>{p.name}</p>
                <span style={{
                  fontSize: "0.62rem", fontWeight: 600, padding: "1px 6px",
                  borderRadius: "999px", background: rc.bg, color: rc.color,
                }}>
                  {p.role}
                </span>
              </div>
              <span style={{
                fontSize: "0.7rem", fontWeight: 700,
                color: "#a5b4fc",
                background: "rgba(99,102,241,0.12)",
                padding: "2px 8px", borderRadius: "999px",
              }}>
                {p.count}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Main Page ──────────────────────────────────────────────────────────────
export default function CollaborationPage() {
  const { comments } = useComments();
  const { requirements } = useRequirements();
  const { changeRequests } = useChangeRequests();
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("all"); // all | requirements | changeRequests

  const getCount = (type, id) =>
    comments.filter((c) => c.targetType === type && c.targetId === id).length;

  const totalComments   = comments.length;
  const pinnedCount     = comments.filter((c) => c.pinned).length;
  const participantCount = [...new Set(comments.map((c) => c.author.name))].length;
  const activeThreads   = requirements.filter((r) => getCount("requirement", r.id) > 0).length
    + changeRequests.filter((cr) => getCount("changeRequest", cr.id) > 0).length;

  const filteredReqs = requirements.filter(
    (r) => !search || r.title.toLowerCase().includes(search.toLowerCase())
  );
  const filteredCRs = changeRequests.filter(
    (cr) => !search || cr.description.toLowerCase().includes(search.toLowerCase()) ||
      cr.requirementTitle.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ maxWidth: "1200px", margin: "0 auto", paddingBottom: "48px" }}>

      {/* Header */}
      <div style={{ marginBottom: "24px" }}>
        <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "white", marginBottom: "4px" }}>
          Collaboration & Comments
        </h1>
        <p style={{ color: "#64748b", fontSize: "0.875rem" }}>
          Discuss requirements and change requests with your team. Comment, react, and collaborate in real time.
        </p>
      </div>

      {/* Summary stats */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
        gap: "14px",
        marginBottom: "24px",
      }}>
        {[
          { label: "Total Comments",   value: totalComments,   icon: MessageSquare, color: "#818cf8", bg: "rgba(129,140,248,0.1)" },
          { label: "Active Threads",   value: activeThreads,   icon: Hash,          color: "#34d399", bg: "rgba(52,211,153,0.1)"  },
          { label: "Pinned Messages",  value: pinnedCount,     icon: Pin,           color: "#fbbf24", bg: "rgba(251,191,36,0.1)"  },
          { label: "Collaborators",    value: participantCount,icon: Users,         color: "#f87171", bg: "rgba(239,68,68,0.1)"   },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} style={{
            background: "#1e293b",
            border: "1px solid rgba(255,255,255,0.06)",
            borderRadius: "16px",
            padding: "16px",
            display: "flex", alignItems: "center", gap: "12px",
          }}>
            <div style={{
              width: 38, height: 38, borderRadius: "11px",
              background: bg,
              display: "flex", alignItems: "center", justifyContent: "center",
              flexShrink: 0,
            }}>
              <Icon style={{ width: 18, height: 18, color }} />
            </div>
            <div>
              <p style={{ fontSize: "1.6rem", fontWeight: 700, color: "white", lineHeight: 1 }}>{value}</p>
              <p style={{ fontSize: "0.7rem", color: "#64748b", marginTop: "3px" }}>{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Main layout: threads + sidebar */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 280px", gap: "20px", alignItems: "start" }}>

        {/* Left: threads */}
        <div>
          {/* Search + tab bar */}
          <div style={{ display: "flex", gap: "12px", marginBottom: "16px", flexWrap: "wrap" }}>
            <div style={{
              flex: 1,
              display: "flex", alignItems: "center", gap: "8px",
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: "10px",
              padding: "0 12px",
              minWidth: "200px",
            }}>
              <Search style={{ width: 14, height: 14, color: "#475569", flexShrink: 0 }} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search threads…"
                style={{
                  flex: 1, background: "transparent", border: "none",
                  outline: "none", fontSize: "0.85rem", color: "white",
                  padding: "9px 0",
                }}
              />
            </div>
            <div style={{ display: "flex", gap: "6px" }}>
              {[
                { key: "all",            label: "All" },
                { key: "requirements",   label: "Requirements" },
                { key: "changeRequests", label: "Change Requests" },
              ].map(({ key, label }) => (
                <button
                  key={key}
                  onClick={() => setTab(key)}
                  style={{
                    padding: "8px 14px",
                    borderRadius: "10px",
                    fontSize: "0.8rem",
                    fontWeight: 600,
                    cursor: "pointer",
                    border: tab === key ? "1px solid rgba(99,102,241,0.4)" : "1px solid rgba(255,255,255,0.08)",
                    background: tab === key ? "rgba(99,102,241,0.15)" : "rgba(255,255,255,0.04)",
                    color: tab === key ? "#a5b4fc" : "#64748b",
                    transition: "all 0.15s",
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Requirement threads */}
          {(tab === "all" || tab === "requirements") && (
            <div style={{ marginBottom: "20px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "10px" }}>
                <FileText style={{ width: 13, height: 13, color: "#818cf8" }} />
                <span style={{ fontSize: "0.72rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "#475569" }}>
                  Requirements ({filteredReqs.length})
                </span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {filteredReqs.length === 0 ? (
                  <p style={{ color: "#334155", fontSize: "0.85rem", padding: "12px 0" }}>No requirements found.</p>
                ) : (
                  filteredReqs.map((req) => {
                    const ps = priorityStyle[req.priority] || priorityStyle.Low;
                    return (
                      <ThreadSection
                        key={req.id}
                        title={req.title}
                        icon={FileText}
                        iconColor="#818cf8"
                        iconBg="rgba(129,140,248,0.1)"
                        targetType="requirement"
                        targetId={req.id}
                        targetTitle={req.title}
                        commentCount={getCount("requirement", req.id)}
                        badges={[
                          { label: req.priority, style: ps },
                          { label: req.status,   style: { color: "#94a3b8", bg: "rgba(255,255,255,0.05)", border: "transparent" } },
                        ]}
                        defaultOpen={getCount("requirement", req.id) > 0}
                      />
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* Change Request threads */}
          {(tab === "all" || tab === "changeRequests") && (
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "10px" }}>
                <GitPullRequest style={{ width: 13, height: 13, color: "#fbbf24" }} />
                <span style={{ fontSize: "0.72rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "#475569" }}>
                  Change Requests ({filteredCRs.length})
                </span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {filteredCRs.length === 0 ? (
                  <p style={{ color: "#334155", fontSize: "0.85rem", padding: "12px 0" }}>No change requests found.</p>
                ) : (
                  filteredCRs.map((cr) => {
                    const ss = {
                      Pending:  { color: "#fbbf24", bg: "rgba(245,158,11,0.1)",  border: "rgba(245,158,11,0.25)"  },
                      Approved: { color: "#34d399", bg: "rgba(52,211,153,0.1)",  border: "rgba(52,211,153,0.25)"  },
                      Rejected: { color: "#f87171", bg: "rgba(239,68,68,0.1)",   border: "rgba(239,68,68,0.25)"   },
                    }[cr.status] || {};
                    const ps = priorityStyle[cr.priority] || priorityStyle.Low;
                    return (
                      <ThreadSection
                        key={cr.id}
                        title={cr.description}
                        icon={GitPullRequest}
                        iconColor="#fbbf24"
                        iconBg="rgba(251,191,36,0.1)"
                        targetType="changeRequest"
                        targetId={cr.id}
                        targetTitle={`CR: ${cr.description}`}
                        commentCount={getCount("changeRequest", cr.id)}
                        badges={[
                          { label: `→ ${cr.requirementTitle}`, style: { color: "#94a3b8", bg: "rgba(255,255,255,0.05)", border: "transparent" } },
                          { label: cr.priority, style: ps },
                          { label: cr.status,   style: ss },
                        ]}
                        defaultOpen={getCount("changeRequest", cr.id) > 0}
                      />
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right: sidebar */}
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <RecentActivity comments={comments} />
          <Participants comments={comments} />
        </div>
      </div>
    </div>
  );
}
