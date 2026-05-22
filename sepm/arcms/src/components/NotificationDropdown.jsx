import { useRef, useEffect } from "react";
import { useNotifications } from "@/context/NotificationsContext";
import {
  Bell, CheckCheck, Trash2, GitPullRequest, FileText, RefreshCw, Info,
} from "lucide-react";

function timeAgo(iso) {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

const ICON_MAP = {
  req: { Icon: FileText, color: "#818cf8", bg: "rgba(129,140,248,0.12)" },
  cr: { Icon: GitPullRequest, color: "#fbbf24", bg: "rgba(251,191,36,0.12)" },
  status: { Icon: RefreshCw, color: "#34d399", bg: "rgba(52,211,153,0.12)" },
  info: { Icon: Info, color: "#94a3b8", bg: "rgba(148,163,184,0.1)" },
};

export default function NotificationDropdown({ open, onClose }) {
  const { notifications, markRead, markAllRead, clearAll, unreadCount } = useNotifications();
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) onClose();
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      ref={ref}
      style={{
        position: "absolute",
        top: "calc(100% + 8px)",
        right: 0,
        width: "360px",
        background: "#1e293b",
        border: "1px solid rgba(255,255,255,0.1)",
        borderRadius: "16px",
        boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
        zIndex: 9999,
        overflow: "hidden",
        animation: "fadeSlideDown 0.18s ease",
      }}
    >
      <style>{`
        @keyframes fadeSlideDown {
          from { opacity: 0; transform: translateY(-8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {/* Header */}
      <div
        style={{
          padding: "14px 16px",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <Bell style={{ width: 16, height: 16, color: "#a5b4fc" }} />
          <span style={{ fontWeight: 600, fontSize: "0.875rem", color: "white" }}>
            Notifications
          </span>
          {unreadCount > 0 && (
            <span
              style={{
                background: "linear-gradient(135deg,#6366f1,#8b5cf6)",
                color: "white",
                fontSize: "0.65rem",
                fontWeight: 700,
                padding: "1px 7px",
                borderRadius: "999px",
              }}
            >
              {unreadCount}
            </span>
          )}
        </div>
        <div style={{ display: "flex", gap: "4px" }}>
          {unreadCount > 0 && (
            <button
              onClick={markAllRead}
              title="Mark all read"
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "#64748b",
                padding: "4px 6px",
                borderRadius: "8px",
                display: "flex",
                alignItems: "center",
                gap: "4px",
                fontSize: "0.7rem",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "#a5b4fc")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "#64748b")}
            >
              <CheckCheck style={{ width: 13, height: 13 }} /> Mark all read
            </button>
          )}
          {notifications.length > 0 && (
            <button
              onClick={clearAll}
              title="Clear all"
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "#64748b",
                padding: "4px",
                borderRadius: "8px",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "#f87171")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "#64748b")}
            >
              <Trash2 style={{ width: 13, height: 13 }} />
            </button>
          )}
        </div>
      </div>

      {/* Body */}
      <div style={{ maxHeight: "380px", overflowY: "auto" }}>
        {notifications.length === 0 ? (
          <div style={{ padding: "40px 20px", textAlign: "center" }}>
            <p style={{ fontSize: "2rem", marginBottom: "8px" }}>🔔</p>
            <p style={{ color: "#475569", fontSize: "0.875rem" }}>No notifications yet.</p>
          </div>
        ) : (
          notifications.map((n) => {
            const iconConf = ICON_MAP[n.icon] || ICON_MAP.info;
            const { Icon } = iconConf;
            return (
              <div
                key={n.id}
                onClick={() => markRead(n.id)}
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "12px",
                  padding: "12px 16px",
                  cursor: "pointer",
                  borderBottom: "1px solid rgba(255,255,255,0.04)",
                  background: n.read ? "transparent" : "rgba(99,102,241,0.06)",
                  transition: "background 0.15s",
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.background = "rgba(255,255,255,0.04)")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.background = n.read
                    ? "transparent"
                    : "rgba(99,102,241,0.06)")
                }
              >
                <div
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: "10px",
                    background: iconConf.bg,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <Icon style={{ width: 15, height: 15, color: iconConf.color }} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 6 }}>
                    <p
                      style={{
                        fontSize: "0.8rem",
                        fontWeight: n.read ? 500 : 600,
                        color: n.read ? "#94a3b8" : "#e2e8f0",
                        lineHeight: 1.3,
                      }}
                    >
                      {n.title}
                    </p>
                    {!n.read && (
                      <span
                        style={{
                          width: 7,
                          height: 7,
                          borderRadius: "50%",
                          background: "#6366f1",
                          flexShrink: 0,
                          marginTop: 4,
                        }}
                      />
                    )}
                  </div>
                  <p
                    style={{
                      fontSize: "0.75rem",
                      color: "#64748b",
                      marginTop: "2px",
                      lineHeight: 1.4,
                    }}
                  >
                    {n.message}
                  </p>
                  <p style={{ fontSize: "0.68rem", color: "#475569", marginTop: "4px" }}>
                    {timeAgo(n.timestamp)}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer */}
      {notifications.length > 0 && (
        <div
          style={{
            padding: "10px 16px",
            borderTop: "1px solid rgba(255,255,255,0.06)",
            textAlign: "center",
          }}
        >
          <span style={{ fontSize: "0.75rem", color: "#475569" }}>
            {notifications.length} notification{notifications.length !== 1 ? "s" : ""}
          </span>
        </div>
      )}
    </div>
  );
}
