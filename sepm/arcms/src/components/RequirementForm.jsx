import { useState } from "react";
import { useRequirements } from "@/context/RequirementsContext";
import { useNotifications } from "@/context/NotificationsContext";
import { Plus, Loader2 } from "lucide-react";

export default function RequirementForm({ onSaved }) {
  const { addRequirement } = useRequirements();
  const { addNotification } = useNotifications();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    setSaving(true);
    await new Promise((r) => setTimeout(r, 400));
    addRequirement({ title, description, priority, status: "To Do" }, addNotification);
    setTitle("");
    setDescription("");
    setPriority("Medium");
    setSaving(false);
    if (onSaved) onSaved();
  };

  const inp = {
    width: "100%",
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: "10px",
    padding: "0.55rem 0.75rem",
    fontSize: "0.875rem",
    color: "white",
    outline: "none",
    boxSizing: "border-box",
    transition: "border-color 0.2s",
  };

  const lbl = {
    display: "block",
    fontSize: "0.7rem",
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
    color: "#94a3b8",
    marginBottom: "0.35rem",
  };

  const focus = (e) => (e.target.style.borderColor = "rgba(99,102,241,0.6)");
  const blur  = (e) => (e.target.style.borderColor = "rgba(255,255,255,0.1)");

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label style={lbl}>Title *</label>
        <input
          type="text"
          placeholder="E.g., User Authentication"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onFocus={focus}
          onBlur={blur}
          required
          style={inp}
        />
      </div>

      <div>
        <label style={lbl}>Description *</label>
        <textarea
          placeholder="Describe what needs to be built…"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          onFocus={focus}
          onBlur={blur}
          required
          rows={3}
          style={{ ...inp, resize: "vertical", lineHeight: "1.5" }}
        />
      </div>

      <div>
        <label style={lbl}>Priority</label>
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          onFocus={focus}
          onBlur={blur}
          style={{ ...inp, cursor: "pointer" }}
        >
          {["High", "Medium", "Low"].map((p) => (
            <option key={p} value={p} style={{ background: "#1e293b" }}>{p}</option>
          ))}
        </select>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="w-full flex items-center justify-center gap-2 h-10 rounded-xl font-semibold text-sm text-white transition-all"
        style={{
          background: saving ? "rgba(99,102,241,0.4)" : "linear-gradient(135deg,#6366f1,#8b5cf6)",
          border: "none",
          cursor: saving ? "not-allowed" : "pointer",
        }}
      >
        {saving
          ? <><Loader2 className="w-4 h-4 animate-spin" />Saving…</>
          : <><Plus className="w-4 h-4" />Add Requirement</>
        }
      </button>
    </form>
  );
}
