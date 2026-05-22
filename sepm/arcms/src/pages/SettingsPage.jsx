import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";

const roleColor = {
  "Product Owner": "#818cf8",
  "Scrum Master":  "#fbbf24",
  "Developer":     "#34d399",
  "Tester":        "#a78bfa",
};

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [notifs, setNotifs] = useState({ updates: true, sprint: true, bugs: false });
  const [saved, setSaved]   = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const inp = {
    width: "100%", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: "10px", padding: "0.6rem 0.85rem", fontSize: "0.875rem",
    color: "white", outline: "none", boxSizing: "border-box",
  };
  const lbl = {
    display: "block", fontSize: "0.7rem", fontWeight: "600",
    textTransform: "uppercase", letterSpacing: "0.05em", color: "#94a3b8", marginBottom: "0.35rem",
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto pb-12">
      <div>
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="text-slate-400 text-sm mt-1">Manage your profile and preferences.</p>
      </div>

      {/* Profile card */}
      <div className="rounded-2xl overflow-hidden"
        style={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="px-6 py-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <h2 className="text-base font-semibold text-white">Profile</h2>
        </div>
        <div className="p-6 space-y-5">
          {/* Avatar + role */}
          <div className="flex items-center gap-4 p-4 rounded-xl"
            style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
            <div className="w-14 h-14 rounded-full flex items-center justify-center text-lg font-bold text-white flex-shrink-0"
              style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)" }}>
              {user?.avatar}
            </div>
            <div>
              <p className="text-white font-semibold text-lg">{user?.name}</p>
              <span className="text-sm font-medium" style={{ color: roleColor[user?.role] || "#94a3b8" }}>
                {user?.role}
              </span>
            </div>
          </div>

          {/* Read-only fields */}
          <div className="space-y-4">
            <div>
              <label style={lbl}>Full Name</label>
              <input style={{ ...inp, opacity: 0.7 }} value={user?.name} readOnly />
            </div>
            <div>
              <label style={lbl}>Email</label>
              <input style={{ ...inp, opacity: 0.7 }} value={user?.email} readOnly />
            </div>
            <div>
              <label style={lbl}>Role</label>
              <input style={{ ...inp, opacity: 0.7, color: roleColor[user?.role] || "white" }} value={user?.role} readOnly />
            </div>
          </div>
        </div>
      </div>

      {/* Notifications */}
      <div className="rounded-2xl overflow-hidden"
        style={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="px-6 py-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <h2 className="text-base font-semibold text-white">Notifications</h2>
          <p className="text-xs text-slate-400 mt-0.5">Choose what alerts you receive.</p>
        </div>
        <div className="p-6 space-y-4">
          {[
            { key: "updates", label: "Requirement Updates",    desc: "When requirements are created or modified"    },
            { key: "sprint",  label: "Sprint Alerts",          desc: "Sprint start, end and velocity notifications" },
            { key: "bugs",    label: "Bug Report Notifications", desc: "When new bugs are filed or resolved"        },
          ].map(({ key, label, desc }) => (
            <div key={key} className="flex items-start justify-between gap-4 py-2">
              <div>
                <p className="text-sm font-medium text-white">{label}</p>
                <p className="text-xs text-slate-500 mt-0.5">{desc}</p>
              </div>
              <button
                onClick={() => setNotifs((n) => ({ ...n, [key]: !n[key] }))}
                className="flex-shrink-0 w-11 h-6 rounded-full relative transition-all duration-200"
                style={{
                  background: notifs[key] ? "linear-gradient(135deg,#6366f1,#8b5cf6)" : "rgba(255,255,255,0.08)",
                  border: "none", cursor: "pointer",
                }}>
                <span className="absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all duration-200"
                  style={{ left: notifs[key] ? "calc(100% - 1.25rem)" : "0.25rem" }} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="rounded-2xl overflow-hidden"
        style={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="px-6 py-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <h2 className="text-base font-semibold text-white">Account</h2>
        </div>
        <div className="p-6 flex flex-col sm:flex-row gap-3">
          <button onClick={handleSave}
            className="flex-1 h-10 rounded-xl text-sm font-semibold text-white transition-all"
            style={{ background: saved ? "rgba(52,211,153,0.3)" : "linear-gradient(135deg,#6366f1,#8b5cf6)", border: "none", cursor: "pointer" }}>
            {saved ? "✓ Saved!" : "Save Preferences"}
          </button>
          <button
            onClick={() => { logout(); navigate("/"); }}
            className="flex-1 h-10 rounded-xl text-sm font-semibold transition-all"
            style={{ background: "rgba(239,68,68,0.1)", color: "#f87171", border: "1px solid rgba(239,68,68,0.2)", cursor: "pointer" }}>
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
