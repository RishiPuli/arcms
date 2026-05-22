import { useState, useCallback } from "react";
import { Outlet, useNavigate, NavLink } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useNotifications } from "@/context/NotificationsContext";
import NotificationDropdown from "@/components/NotificationDropdown";
import { useComments } from "@/context/CommentsContext";
import {
  LayoutDashboard, ListChecks, BarChart3, Settings,
  LogOut, Bell, Layers, Menu, X, Code,
  CheckSquare, Users, Bug, ClipboardList, GitPullRequest,
  Activity, GitBranch, MessageSquare,
} from "lucide-react";

const ROLE_NAV = {
  "Product Owner": [
    { to: "/dashboard",                 icon: LayoutDashboard, label: "Overview",        end: true },
    { to: "/dashboard/backlog",         icon: ListChecks,      label: "Backlog"         },
    { to: "/dashboard/analytics",       icon: BarChart3,       label: "Analytics"       },
    { to: "/dashboard/change-requests", icon: GitPullRequest,  label: "Change Requests" },
    { to: "/dashboard/impact",          icon: Activity,        label: "Impact Analysis" },
    { to: "/dashboard/traceability",    icon: GitBranch,       label: "Traceability"    },
    { to: "/dashboard/collaboration",   icon: MessageSquare,   label: "Collaboration",  badge: true },
    { to: "/dashboard/settings",        icon: Settings,        label: "Settings"        },
  ],
  "Scrum Master": [
    { to: "/dashboard",                 icon: LayoutDashboard, label: "Overview",        end: true },
    { to: "/dashboard/sprint",          icon: ClipboardList,   label: "Sprint Board"    },
    { to: "/dashboard/team",            icon: Users,           label: "Team"            },
    { to: "/dashboard/change-requests", icon: GitPullRequest,  label: "Change Requests" },
    { to: "/dashboard/impact",          icon: Activity,        label: "Impact Analysis" },
    { to: "/dashboard/traceability",    icon: GitBranch,       label: "Traceability"    },
    { to: "/dashboard/collaboration",   icon: MessageSquare,   label: "Collaboration",  badge: true },
    { to: "/dashboard/settings",        icon: Settings,        label: "Settings"        },
  ],
  "Developer": [
    { to: "/dashboard",                 icon: LayoutDashboard, label: "Overview",        end: true },
    { to: "/dashboard/tasks",           icon: Code,            label: "My Tasks"        },
    { to: "/dashboard/change-requests", icon: GitPullRequest,  label: "Change Requests" },
    { to: "/dashboard/impact",          icon: Activity,        label: "Impact Analysis" },
    { to: "/dashboard/traceability",    icon: GitBranch,       label: "Traceability"    },
    { to: "/dashboard/collaboration",   icon: MessageSquare,   label: "Collaboration",  badge: true },
    { to: "/dashboard/settings",        icon: Settings,        label: "Settings"        },
  ],
  "Tester": [
    { to: "/dashboard",                 icon: LayoutDashboard, label: "Overview",        end: true },
    { to: "/dashboard/test-cases",      icon: CheckSquare,     label: "Test Cases"      },
    { to: "/dashboard/bugs",            icon: Bug,             label: "Bug Reports"     },
    { to: "/dashboard/change-requests", icon: GitPullRequest,  label: "Change Requests" },
    { to: "/dashboard/traceability",    icon: GitBranch,       label: "Traceability"    },
    { to: "/dashboard/collaboration",   icon: MessageSquare,   label: "Collaboration",  badge: true },
    { to: "/dashboard/settings",        icon: Settings,        label: "Settings"        },
  ],
};

const ROLE_COLOR = {
  "Product Owner": { dot: "#60a5fa", tag: "rgba(96,165,250,0.12)",  tagText: "#93c5fd" },
  "Scrum Master":  { dot: "#fbbf24", tag: "rgba(251,191,36,0.12)",  tagText: "#fcd34d" },
  "Developer":     { dot: "#34d399", tag: "rgba(52,211,153,0.12)",  tagText: "#6ee7b7" },
  "Tester":        { dot: "#a78bfa", tag: "rgba(167,139,250,0.12)", tagText: "#c4b5fd" },
};

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { unreadCount } = useNotifications();
  const { comments } = useComments();
  const [open, setOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  if (!user) { navigate("/"); return null; }

  const navItems  = ROLE_NAV[user.role] || [];
  const roleColor = ROLE_COLOR[user.role] || ROLE_COLOR["Developer"];
  const totalComments = comments.length;

  const closeNotif = useCallback(() => setNotifOpen(false), []);

  return (
    <div className="flex min-h-screen" style={{ background: "#0f172a", color: "#e2e8f0" }}>
      {/* Mobile overlay */}
      {open && (
        <div className="fixed inset-0 z-20 bg-black/60 lg:hidden" onClick={() => setOpen(false)} />
      )}

      {/* ── Sidebar ── */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-30 w-64 flex flex-col transition-transform duration-300 lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}
        style={{ background: "#1e293b", borderRight: "1px solid rgba(255,255,255,0.06)" }}
      >
        {/* Logo */}
        <div className="h-16 flex items-center justify-between px-5"
          style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)" }}>
              <Layers className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-lg text-white tracking-tight">ARCMS</span>
          </div>
          <button onClick={() => setOpen(false)} className="lg:hidden text-slate-500 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Role badge */}
        <div className="px-4 py-3">
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium"
            style={{ background: roleColor.tag, color: roleColor.tagText }}>
            <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: roleColor.dot }} />
            {user.role}
          </div>
        </div>

        {/* Nav items */}
        <nav className="flex-1 px-3 space-y-0.5 overflow-y-auto">
          <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wider text-slate-600">Navigation</p>
          {navItems.map(({ to, icon: Icon, label, end, badge }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group
                ${isActive ? "text-white" : "text-slate-400 hover:text-slate-200 hover:bg-white/5"}`
              }
              style={({ isActive }) => isActive ? { background: "rgba(99,102,241,0.18)", color: "#a5b4fc" } : {}}
            >
              {({ isActive }) => (
                <>
                  <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? "text-indigo-400" : "text-slate-500 group-hover:text-slate-300"}`} />
                  <span>{label}</span>
                  {badge && totalComments > 0 && !isActive && (
                    <span
                      style={{
                        marginLeft: "auto",
                        fontSize: "0.6rem",
                        fontWeight: 700,
                        background: "rgba(99,102,241,0.25)",
                        color: "#a5b4fc",
                        padding: "1px 6px",
                        borderRadius: "999px",
                        border: "1px solid rgba(99,102,241,0.3)",
                      }}
                    >
                      {totalComments}
                    </span>
                  )}
                  {isActive && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-400" />}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* User footer */}
        <div className="p-4" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
              style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)" }}>
              {user.avatar}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate">{user.name}</p>
              <p className="text-xs text-slate-400 truncate">{user.email}</p>
            </div>
          </div>
          <button
            onClick={() => { logout(); navigate("/"); }}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm transition-all"
            style={{ color: "#94a3b8", background: "none", border: "none", cursor: "pointer" }}
            onMouseEnter={(e) => { e.currentTarget.style.color = "#f87171"; e.currentTarget.style.background = "rgba(239,68,68,0.08)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.color = "#94a3b8"; e.currentTarget.style.background = "none"; }}
          >
            <LogOut className="w-4 h-4" /> Sign out
          </button>
        </div>
      </aside>

      {/* ── Main ── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className="h-16 flex items-center justify-between px-4 sm:px-6 flex-shrink-0"
          style={{ background: "#1e293b", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <button className="lg:hidden text-slate-400 hover:text-white" onClick={() => setOpen(true)}>
            <Menu className="w-5 h-5" />
          </button>
          <div className="hidden sm:block ml-2">
            <p className="text-sm font-semibold text-white">Requirement Management Workspace</p>
            <p className="text-xs text-slate-400">
              {user.role} · {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
            </p>
          </div>
          <div className="flex items-center gap-3 ml-auto" style={{ position: "relative" }}>
            {/* Notification bell */}
            <div style={{ position: "relative" }}>
              <button
                onClick={() => setNotifOpen((v) => !v)}
                className="relative w-9 h-9 rounded-xl flex items-center justify-center text-slate-400 hover:text-white transition-colors"
                style={{ background: notifOpen ? "rgba(99,102,241,0.15)" : "rgba(255,255,255,0.04)" }}
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span
                    style={{
                      position: "absolute",
                      top: "4px",
                      right: "4px",
                      width: unreadCount > 9 ? "auto" : "16px",
                      height: "16px",
                      minWidth: "16px",
                      padding: "0 4px",
                      borderRadius: "999px",
                      background: "linear-gradient(135deg,#6366f1,#8b5cf6)",
                      color: "white",
                      fontSize: "0.6rem",
                      fontWeight: 700,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </button>
              <NotificationDropdown open={notifOpen} onClose={closeNotif} />
            </div>

            <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white"
              style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)" }}>
              {user.avatar}
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
