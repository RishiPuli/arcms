import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth, ROLE_USERS } from "@/context/AuthContext";
import { Layers } from "lucide-react";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [selectedRole, setSelectedRole] = useState(ROLE_USERS[0].role);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Auto-fill email based on selected role
  const roleUser = ROLE_USERS.find((u) => u.role === selectedRole);
  const email = roleUser?.email || "";

  const handleRoleChange = (e) => {
    setSelectedRole(e.target.value);
    setPassword("");
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!password) { setError("Please enter your password."); return; }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 500));
    const err = login(email, password);
    setLoading(false);
    if (err) setError(err);
    else navigate("/dashboard");
  };

  return (
    <div className="min-h-screen flex"
      style={{ background: "linear-gradient(135deg,#0f172a 0%,#1e293b 60%,#0f172a 100%)" }}>

      {/* ── Left Branding Panel ── */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-14">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center shadow-lg"
            style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)" }}>
            <Layers className="w-5 h-5 text-white" />
          </div>
          <span className="text-white text-2xl font-bold tracking-tight">ARCMS</span>
        </div>

        <div className="space-y-6">
          <h1 className="text-5xl font-bold text-white leading-tight">
            Adaptive Requirement<br />
            <span style={{ color: "#818cf8" }}>Change Management</span>
          </h1>
          <p className="text-slate-400 text-lg max-w-md leading-relaxed">
            Empower your agile team with structured backlog management, sprint tracking,
            and intelligent prioritization — all in one place.
          </p>

          {/* Role pills */}
          <div className="flex flex-wrap gap-2 pt-2">
            {ROLE_USERS.map((u) => (
              <span key={u.role}
                className="px-3 py-1.5 rounded-full text-xs font-semibold"
                style={{ background: "rgba(99,102,241,0.12)", color: "#818cf8", border: "1px solid rgba(99,102,241,0.3)" }}>
                {u.role}
              </span>
            ))}
          </div>
        </div>

        {/* Stats footer */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Requirements", value: "2,500+" },
            { label: "Active Teams", value: "340+" },
            { label: "Sprints", value: "8,200+" },
          ].map((s) => (
            <div key={s.label} className="rounded-xl p-4"
              style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)" }}>
              <div className="text-2xl font-bold text-white">{s.value}</div>
              <div className="text-xs text-slate-400 mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Right Auth Panel ── */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded-2xl p-8 space-y-7"
          style={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.08)" }}>

          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2 justify-center">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)" }}>
              <Layers className="w-5 h-5 text-white" />
            </div>
            <span className="text-white text-xl font-bold">ARCMS</span>
          </div>

          <div className="space-y-1">
            <h2 className="text-2xl font-bold text-white">Welcome back</h2>
            <p className="text-sm text-slate-400">Select your role and sign in to your workspace</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Role Selector */}
            <div className="space-y-2">
              <label style={styles.label}>Your Role</label>
              <select
                value={selectedRole}
                onChange={handleRoleChange}
                style={{ ...styles.input, cursor: "pointer" }}
              >
                {ROLE_USERS.map((u) => (
                  <option key={u.role} value={u.role} style={{ background: "#1e293b" }}>{u.role}</option>
                ))}
              </select>
            </div>

            {/* Auto-filled email (read-only, shown for reference) */}
            <div className="space-y-2">
              <label style={styles.label}>Email (auto-filled)</label>
              <input
                type="email"
                value={email}
                readOnly
                style={{ ...styles.input, opacity: 0.6, cursor: "not-allowed" }}
              />
            </div>

            {/* Password */}
            <div className="space-y-2">
              <label style={styles.label}>Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(""); }}
                  style={{ ...styles.input, paddingRight: "3rem" }}
                  onFocus={(e) => e.target.style.borderColor = "rgba(99,102,241,0.6)"}
                  onBlur={(e) => e.target.style.borderColor = "rgba(255,255,255,0.1)"}
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                  style={{ background: "none", border: "none", cursor: "pointer", fontSize: "0.75rem" }}
                >
                  {showPassword ? "HIDE" : "SHOW"}
                </button>
              </div>
            </div>

            {/* Hint box */}
            <div className="rounded-xl px-4 py-3 text-xs"
              style={{ background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.2)" }}>
              <p className="text-indigo-300 font-semibold mb-1">Hint for this role:</p>
              <p className="text-slate-400">
                Email: <span className="text-slate-200 font-mono">{email}</span><br />
                Password: <span className="text-slate-200 font-mono">{roleUser?.password}</span>
              </p>
            </div>

            {/* Error */}
            {error && (
              <p className="text-sm text-red-400 rounded-lg px-3 py-2"
                style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)" }}>
                {error}
              </p>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 rounded-xl font-semibold text-white transition-all"
              style={{
                background: loading ? "rgba(99,102,241,0.5)" : "linear-gradient(135deg,#6366f1,#8b5cf6)",
                border: "none",
                cursor: loading ? "not-allowed" : "pointer",
                fontSize: "0.9rem",
              }}
            >
              {loading ? "Signing in…" : `Sign in as ${selectedRole}`}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

const styles = {
  label: {
    display: "block",
    fontSize: "0.75rem",
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
    color: "#94a3b8",
    marginBottom: "0.375rem",
  },
  input: {
    width: "100%",
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: "10px",
    padding: "0.6rem 0.85rem",
    fontSize: "0.875rem",
    color: "white",
    outline: "none",
    transition: "border-color 0.2s",
    boxSizing: "border-box",
  },
};
