import { useRequirements } from "@/context/RequirementsContext";

const TEAM = [
  { name: "Alice Johnson", role: "Product Owner",  email: "po@arcms.dev",   avatar: "AJ", online: true,  tasks: ["User Auth", "Role Dashboard"] },
  { name: "Bob Smith",     role: "Scrum Master",   email: "sm@arcms.dev",   avatar: "BS", online: true,  tasks: [] },
  { name: "Carol White",   role: "Developer",      email: "dev@arcms.dev",  avatar: "CW", online: false, tasks: ["Dark Mode", "Notification System"] },
  { name: "Dan Brown",     role: "Tester",         email: "test@arcms.dev", avatar: "DB", online: true,  tasks: ["Notification System"] },
];

const roleColor = {
  "Product Owner": "#818cf8",
  "Scrum Master":  "#fbbf24",
  "Developer":     "#34d399",
  "Tester":        "#a78bfa",
};

export default function TeamPage() {
  const { requirements } = useRequirements();

  const done       = requirements.filter((r) => r.status === "Done").length;
  const inProgress = requirements.filter((r) => r.status === "In Progress").length;
  const high       = requirements.filter((r) => r.priority === "High").length;

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      <div>
        <h1 className="text-2xl font-bold text-white">Team Overview</h1>
        <p className="text-slate-400 text-sm mt-1">Monitor team members, workloads, and sprint health.</p>
      </div>

      {/* Sprint health */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: "Completed Tasks",  value: done,       color: "#34d399", bg: "rgba(52,211,153,0.1)"  },
          { label: "In Progress",      value: inProgress, color: "#818cf8", bg: "rgba(129,140,248,0.1)" },
          { label: "High Priority",    value: high,       color: "#f87171", bg: "rgba(248,113,113,0.1)" },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl p-5"
            style={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.06)" }}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ background: s.bg }}>
                <span className="text-lg font-bold" style={{ color: s.color }}>{s.value}</span>
              </div>
              <p className="text-sm text-slate-300 font-medium">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Team cards */}
      <div className="rounded-2xl overflow-hidden"
        style={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="px-6 py-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <h2 className="text-base font-semibold text-white">Team Members</h2>
          <p className="text-xs text-slate-400 mt-0.5">{TEAM.length} members · {TEAM.filter((m) => m.online).length} online</p>
        </div>
        <div className="divide-y divide-white/5">
          {TEAM.map((member) => (
            <div key={member.email} className="flex flex-col sm:flex-row sm:items-center gap-4 px-6 py-5 hover:bg-white/[0.02] transition-colors">
              {/* Avatar */}
              <div className="relative flex-shrink-0">
                <div className="w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold text-white"
                  style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)" }}>
                  {member.avatar}
                </div>
                <span className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-[#1e293b] ${member.online ? "bg-emerald-400" : "bg-slate-600"}`} />
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-semibold text-white">{member.name}</p>
                  <span className="text-xs px-2 py-0.5 rounded-full font-medium"
                    style={{ background: "rgba(255,255,255,0.06)", color: roleColor[member.role] || "#94a3b8" }}>
                    {member.role}
                  </span>
                  {member.online
                    ? <span className="text-xs text-emerald-400">● Online</span>
                    : <span className="text-xs text-slate-500">● Offline</span>}
                </div>
                <p className="text-xs text-slate-500 mt-0.5">{member.email}</p>
              </div>

              {/* Tasks */}
              <div className="flex-shrink-0 text-right">
                <p className="text-xs text-slate-400 mb-1">Assigned tasks</p>
                <div className="flex flex-wrap gap-1 justify-end">
                  {member.tasks.length === 0
                    ? <span className="text-xs text-slate-600">—</span>
                    : member.tasks.map((t) => (
                        <span key={t} className="text-xs px-2 py-0.5 rounded-full"
                          style={{ background: "rgba(99,102,241,0.12)", color: "#a5b4fc", border: "1px solid rgba(99,102,241,0.2)" }}>
                          {t}
                        </span>
                      ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Velocity note */}
      <div className="rounded-2xl p-5"
        style={{ background: "rgba(99,102,241,0.07)", border: "1px solid rgba(99,102,241,0.2)" }}>
        <p className="text-sm text-indigo-300 font-semibold mb-1">📊 Sprint Velocity</p>
        <p className="text-xs text-slate-400">
          Current sprint velocity is <span className="text-white font-semibold">{done + inProgress} pts</span>. Team is on track to complete all high-priority requirements this sprint.
        </p>
      </div>
    </div>
  );
}
