import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Target, Shield, Code, CheckSquare } from "lucide-react";

const roles = [
  {
    id: "Product Owner",
    icon: Target,
    gradient: "linear-gradient(135deg, #3b82f6, #6366f1)",
    shadow: "rgba(99,102,241,0.35)",
    permissions: ["Create & prioritize requirements", "Manage product backlog", "View analytics & reports"],
  },
  {
    id: "Scrum Master",
    icon: Shield,
    gradient: "linear-gradient(135deg, #f59e0b, #ef4444)",
    shadow: "rgba(245,158,11,0.35)",
    permissions: ["View all requirements", "Track sprint progress", "Monitor team velocity"],
  },
  {
    id: "Developer",
    icon: Code,
    gradient: "linear-gradient(135deg, #10b981, #06b6d4)",
    shadow: "rgba(16,185,129,0.35)",
    permissions: ["View assigned tasks", "Update requirement status", "Log implementation notes"],
  },
  {
    id: "Tester",
    icon: CheckSquare,
    gradient: "linear-gradient(135deg, #8b5cf6, #ec4899)",
    shadow: "rgba(139,92,246,0.35)",
    permissions: ["View requirements", "Mark testing status", "File bug reports"],
  },
];

export default function RoleSelectionPage() {
  const { selectRole, user } = useAuth();
  const navigate = useNavigate();

  const handleSelectRole = (role) => {
    selectRole(role);
    navigate("/dashboard");
  };

  const displayName = user?.name || user?.email?.split("@")[0] || "User";

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center p-6"
      style={{ background: "linear-gradient(135deg, #0f172a 0%, #1e293b 60%, #0f172a 100%)" }}
    >
      <div className="max-w-5xl w-full space-y-10">
        {/* Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium text-indigo-300 border border-indigo-500/30 bg-indigo-500/10 mb-4">
            Welcome, {displayName}
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold text-white tracking-tight">
            Choose your role
          </h1>
          <p className="text-slate-400 text-lg max-w-xl mx-auto">
            Select the role that matches your responsibilities. You can switch roles at any time.
          </p>
        </div>

        {/* Role cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {roles.map((role) => {
            const Icon = role.icon;
            return (
              <button
                key={role.id}
                onClick={() => handleSelectRole(role.id)}
                className="group text-left rounded-2xl p-6 border transition-all duration-300 focus:outline-none"
                style={{
                  background: "rgba(255,255,255,0.04)",
                  borderColor: "rgba(255,255,255,0.08)",
                  cursor: "pointer",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "rgba(255,255,255,0.08)";
                  e.currentTarget.style.borderColor = "rgba(255,255,255,0.2)";
                  e.currentTarget.style.transform = "translateY(-4px)";
                  e.currentTarget.style.boxShadow = `0 20px 40px ${role.shadow}`;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "rgba(255,255,255,0.04)";
                  e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)";
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "none";
                }}
              >
                {/* Icon */}
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center mb-5 shadow-lg"
                  style={{ background: role.gradient, boxShadow: `0 8px 24px ${role.shadow}` }}
                >
                  <Icon className="w-7 h-7 text-white" />
                </div>

                <h3 className="text-lg font-bold text-white mb-1">{role.id}</h3>

                <ul className="space-y-1.5 mt-3">
                  {role.permissions.map((p) => (
                    <li key={p} className="flex items-start gap-2 text-xs text-slate-400">
                      <span className="mt-0.5 w-1.5 h-1.5 rounded-full bg-slate-500 flex-shrink-0" />
                      {p}
                    </li>
                  ))}
                </ul>

                <div
                  className="mt-5 flex items-center gap-1.5 text-sm font-semibold"
                  style={{ color: "#818cf8" }}
                >
                  Select role
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
