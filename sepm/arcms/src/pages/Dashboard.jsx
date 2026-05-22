import { useAuth } from "@/context/AuthContext";
import { useRequirements } from "@/context/RequirementsContext";
import { useChangeRequests } from "@/context/ChangeRequestsContext";
import { useNotifications } from "@/context/NotificationsContext";
import RequirementList from "@/components/RequirementList";
import RequirementForm from "@/components/RequirementForm";
import {
  FileText, CheckCircle2, Clock, AlertCircle, TrendingUp,
  GitPullRequest, Activity, Bell, ArrowRight, RefreshCw,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

function timeAgo(iso) {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

const statusStyle = {
  Pending:  { color: "#fbbf24", bg: "rgba(245,158,11,0.1)"  },
  Approved: { color: "#34d399", bg: "rgba(52,211,153,0.1)"  },
  Rejected: { color: "#f87171", bg: "rgba(239,68,68,0.1)"   },
};
const priorityStyle = {
  High:   { color: "#f87171" },
  Medium: { color: "#fbbf24" },
  Low:    { color: "#94a3b8" },
};
const notifIconStyle = {
  req:    { color: "#818cf8", bg: "rgba(129,140,248,0.12)" },
  cr:     { color: "#fbbf24", bg: "rgba(251,191,36,0.12)"  },
  status: { color: "#34d399", bg: "rgba(52,211,153,0.12)"  },
  info:   { color: "#94a3b8", bg: "rgba(148,163,184,0.1)"  },
};

export default function Dashboard() {
  const { user } = useAuth();
  const { requirements } = useRequirements();
  const { changeRequests } = useChangeRequests();
  const { notifications } = useNotifications();
  const navigate = useNavigate();

  // Requirement stats
  const total       = requirements.length;
  const done        = requirements.filter((r) => r.status === "Done").length;
  const inProgress  = requirements.filter((r) => r.status === "In Progress").length;
  const toDo        = requirements.filter((r) => r.status === "To Do").length;
  const highPri     = requirements.filter((r) => r.priority === "High").length;
  const pct         = total > 0 ? Math.round((done / total) * 100) : 0;

  // Change request stats
  const totalCRs    = changeRequests.length;
  const pendingCRs  = changeRequests.filter((c) => c.status === "Pending").length;
  const approvedCRs = changeRequests.filter((c) => c.status === "Approved").length;
  const highCRs     = changeRequests.filter((c) => c.priority === "High").length;

  const isProductOwner = user?.role === "Product Owner";

  const stats = [
    { label: "Total Requirements", value: total,      icon: FileText,     color: "#818cf8", bg: "rgba(129,140,248,0.1)",  delta: "+2 this sprint"  },
    { label: "Pending Changes",    value: pendingCRs, icon: GitPullRequest,color: "#fbbf24", bg: "rgba(251,191,36,0.1)",   delta: `${totalCRs} total CRs` },
    { label: "Completed",          value: done,       icon: CheckCircle2, color: "#34d399", bg: "rgba(52,211,153,0.1)",   delta: `${pct}% done`    },
    { label: "High Priority",      value: highPri,    icon: AlertCircle,  color: "#f87171", bg: "rgba(248,113,113,0.1)",  delta: `${highCRs} high CRs`  },
  ];

  const roleMsg = {
    "Product Owner": "Manage your backlog and drive the sprint roadmap.",
    "Scrum Master":  "Monitor team progress and facilitate delivery.",
    "Developer":     "View your assigned tasks and update their status.",
    "Tester":        "Review requirements and report testing outcomes.",
  };

  const greet = () => {
    const h = new Date().getHours();
    return h < 12 ? "morning" : h < 17 ? "afternoon" : "evening";
  };

  const recentNotifs = notifications.slice(0, 5);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">

      {/* Welcome banner */}
      <div className="rounded-2xl p-6 sm:p-8 relative overflow-hidden"
        style={{ background: "linear-gradient(135deg,rgba(99,102,241,0.2),rgba(139,92,246,0.12))", border: "1px solid rgba(99,102,241,0.25)" }}>
        <div className="relative z-10">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-indigo-300 mb-1">Good {greet()} 👋</p>
              <h1 className="text-2xl sm:text-3xl font-bold text-white">{user?.name}</h1>
              <p className="text-slate-400 mt-1 text-sm">{roleMsg[user?.role]}</p>
            </div>
            <div className="flex flex-col items-start sm:items-end gap-1 flex-shrink-0">
              <span className="px-3 py-1 rounded-full text-xs font-semibold text-white"
                style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)" }}>
                {user?.role}
              </span>
              <span className="text-xs text-slate-400">Sprint 4 · Active</span>
            </div>
          </div>

          {/* Sprint progress */}
          <div className="mt-6 space-y-1.5">
            <div className="flex justify-between text-xs text-slate-400">
              <span>Sprint Completion</span>
              <span className="font-semibold text-indigo-300">{pct}%</span>
            </div>
            <div className="h-2 rounded-full bg-white/10 overflow-hidden">
              <div className="h-full rounded-full transition-all duration-700"
                style={{ width: `${pct}%`, background: "linear-gradient(90deg,#6366f1,#8b5cf6)", boxShadow: "0 0 10px rgba(99,102,241,0.6)" }} />
            </div>
            <div className="flex gap-4 text-xs text-slate-400 pt-0.5">
              <span><b className="text-white">{toDo}</b> To Do</span>
              <span><b className="text-yellow-400">{inProgress}</b> In Progress</span>
              <span><b className="text-emerald-400">{done}</b> Done</span>
            </div>
          </div>
        </div>
        {/* decorative blob */}
        <div style={{ position:"absolute", right:"-40px", top:"-40px", width:"200px", height:"200px", borderRadius:"50%", background:"rgba(99,102,241,0.1)", filter:"blur(40px)", pointerEvents:"none" }} />
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color, bg, delta }) => (
          <div key={label} className="rounded-2xl p-5 flex flex-col gap-3 group"
            style={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.06)", transition: "border-color 0.2s" }}
            onMouseEnter={(e) => e.currentTarget.style.borderColor = "rgba(99,102,241,0.25)"}
            onMouseLeave={(e) => e.currentTarget.style.borderColor = "rgba(255,255,255,0.06)"}
          >
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: bg }}>
                <Icon className="w-5 h-5" style={{ color }} />
              </div>
              <TrendingUp className="w-4 h-4 text-emerald-400 opacity-60" />
            </div>
            <div>
              <p className="text-3xl font-bold text-white">{value}</p>
              <p className="text-sm text-slate-400 mt-0.5">{label}</p>
              <p className="text-xs mt-1.5" style={{ color }}>{delta}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Sprint 2: Change Request Overview widget */}
      <div className="rounded-2xl overflow-hidden"
        style={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="flex items-center justify-between px-6 py-4"
          style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <div className="flex items-center gap-2">
            <GitPullRequest className="w-4 h-4 text-amber-400" />
            <h2 className="text-base font-semibold text-white">Change Requests Overview</h2>
          </div>
          <button
            onClick={() => navigate("/dashboard/change-requests")}
            className="flex items-center gap-1 text-xs text-slate-400 hover:text-indigo-400 transition-colors"
            style={{ background: "none", border: "none", cursor: "pointer" }}
          >
            View all <ArrowRight className="w-3 h-3" />
          </button>
        </div>
        <div className="p-6">
          {/* Mini stats bar */}
          <div className="grid grid-cols-3 gap-4 mb-5">
            {[
              { label: "Pending",  value: pendingCRs,  color: "#fbbf24", bg: "rgba(245,158,11,0.1)"  },
              { label: "Approved", value: approvedCRs, color: "#34d399", bg: "rgba(52,211,153,0.1)"  },
              { label: "Rejected", value: changeRequests.filter((c) => c.status === "Rejected").length, color: "#f87171", bg: "rgba(239,68,68,0.1)" },
            ].map((s) => (
              <div key={s.label} className="rounded-xl p-3 text-center" style={{ background: s.bg }}>
                <p className="text-2xl font-bold" style={{ color: s.color }}>{s.value}</p>
                <p className="text-xs mt-0.5" style={{ color: s.color, opacity: 0.8 }}>{s.label}</p>
              </div>
            ))}
          </div>

          {/* Recent CRs list */}
          <div className="space-y-3">
            {changeRequests.slice(0, 3).map((cr) => {
              const ss = statusStyle[cr.status] || statusStyle.Pending;
              const pc = priorityStyle[cr.priority] || priorityStyle.Low;
              return (
                <div key={cr.id} className="flex items-start gap-3 p-3 rounded-xl"
                  style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)" }}>
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ background: "rgba(99,102,241,0.1)" }}>
                    <GitPullRequest className="w-4 h-4 text-indigo-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-200 truncate">{cr.description}</p>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">→ {cr.requirementTitle}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1 flex-shrink-0">
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full"
                      style={{ background: ss.bg, color: ss.color }}>{cr.status}</span>
                    <span className="text-xs font-semibold" style={{ color: pc.color }}>{cr.priority}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Backlog table */}
        <div className="xl:col-span-2 rounded-2xl overflow-hidden"
          style={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.06)" }}>
          <div className="flex items-center justify-between px-6 py-4"
            style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
            <div>
              <h2 className="text-base font-semibold text-white">Requirements Backlog</h2>
              <p className="text-xs text-slate-400 mt-0.5">{total} total requirements</p>
            </div>
          </div>
          <RequirementList role={user?.role} />
        </div>

        {/* Right column */}
        <div className="space-y-5">
          {/* New requirement form — PO only */}
          {isProductOwner && (
            <div className="rounded-2xl overflow-hidden"
              style={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.06)" }}>
              <div className="px-6 py-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                <h2 className="text-base font-semibold text-white">New Requirement</h2>
                <p className="text-xs text-slate-400 mt-0.5">Add to the product backlog</p>
              </div>
              <div className="p-6"><RequirementForm /></div>
            </div>
          )}

          {/* Activity / Notifications feed */}
          <div className="rounded-2xl overflow-hidden"
            style={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.06)" }}>
            <div className="flex items-center gap-2 px-6 py-4"
              style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
              <Bell className="w-4 h-4 text-indigo-400" />
              <h2 className="text-base font-semibold text-white">Recent Activity</h2>
              {notifications.filter((n) => !n.read).length > 0 && (
                <span className="ml-auto text-xs font-bold px-2 py-0.5 rounded-full text-white"
                  style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)" }}>
                  {notifications.filter((n) => !n.read).length} new
                </span>
              )}
            </div>
            <div className="p-4 space-y-3">
              {recentNotifs.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-6">No recent activity.</p>
              ) : (
                recentNotifs.map((n) => {
                  const ic = notifIconStyle[n.icon] || notifIconStyle.info;
                  return (
                    <div key={n.id} className="flex gap-3 items-start">
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
                        style={{ background: ic.bg }}>
                        <Activity className="w-3.5 h-3.5" style={{ color: ic.color }} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-300">{n.title}</p>
                        <p className="text-xs text-slate-500 mt-0.5 leading-snug">{n.message}</p>
                        <p className="text-xs text-slate-600 mt-1">{timeAgo(n.timestamp)}</p>
                      </div>
                      {!n.read && (
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 flex-shrink-0 mt-2" />
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Quick links */}
          <div className="rounded-2xl p-5"
            style={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.06)" }}>
            <p className="text-sm font-semibold text-white mb-4">Quick Actions</p>
            <div className="space-y-2">
              {[
                { label: "View Change Requests", to: "/dashboard/change-requests", icon: GitPullRequest, color: "#fbbf24" },
                { label: "Impact Analysis",       to: "/dashboard/impact",          icon: Activity,      color: "#f87171" },
                { label: "Traceability Matrix",   to: "/dashboard/traceability",    icon: RefreshCw,     color: "#34d399" },
              ].map(({ label, to, icon: Icon, color }) => (
                <button
                  key={to}
                  onClick={() => navigate(to)}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all text-left"
                  style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)", color: "#94a3b8", cursor: "pointer" }}
                  onMouseEnter={(e) => { e.currentTarget.style.color = "white"; e.currentTarget.style.borderColor = "rgba(99,102,241,0.3)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.color = "#94a3b8"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.05)"; }}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" style={{ color }} />
                  {label}
                  <ArrowRight className="w-3 h-3 ml-auto opacity-40" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
