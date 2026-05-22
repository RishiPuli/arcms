import { useState, useRef, useEffect } from "react";
import { useComments } from "@/context/CommentsContext";
import { useAuth } from "@/context/AuthContext";
import {
  Send, Trash2, Pin, PinOff, Pencil, Check, X, SmilePlus, MessageSquare,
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

const ROLE_COLORS = {
  "Product Owner": { color: "#93c5fd", bg: "rgba(96,165,250,0.12)" },
  "Scrum Master":  { color: "#fcd34d", bg: "rgba(251,191,36,0.12)" },
  "Developer":     { color: "#6ee7b7", bg: "rgba(52,211,153,0.12)" },
  "Tester":        { color: "#c4b5fd", bg: "rgba(167,139,250,0.12)" },
};

function Avatar({ author, size = 32 }) {
  const rc = ROLE_COLORS[author.role] || ROLE_COLORS["Developer"];
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: `linear-gradient(135deg,#6366f1,#8b5cf6)`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: size * 0.32 + "px",
        fontWeight: 700,
        color: "white",
        flexShrink: 0,
      }}
    >
      {author.avatar}
    </div>
  );
}

function CommentCard({ comment, currentUser }) {
  const { deleteComment, toggleReaction, togglePin, editComment, REACTIONS_LIST } = useComments();
  const [showReactions, setShowReactions] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(comment.content);
  const isOwn = comment.author.name === currentUser?.name;
  const canPin = ["Product Owner", "Scrum Master"].includes(currentUser?.role);

  const handleEdit = () => {
    if (editText.trim() && editText !== comment.content) {
      editComment(comment.id, editText.trim());
    }
    setEditing(false);
  };

  const totalReactions = Object.values(comment.reactions).reduce((s, v) => s + v.length, 0);

  return (
    <div
      style={{
        display: "flex",
        gap: "12px",
        padding: "14px 16px",
        borderRadius: "14px",
        background: comment.pinned
          ? "linear-gradient(135deg,rgba(99,102,241,0.08),rgba(139,92,246,0.05))"
          : "rgba(255,255,255,0.02)",
        border: comment.pinned
          ? "1px solid rgba(99,102,241,0.25)"
          : "1px solid rgba(255,255,255,0.05)",
        position: "relative",
        transition: "border-color 0.2s",
      }}
    >
      {/* Pin indicator stripe */}
      {comment.pinned && (
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: 3,
            borderRadius: "14px 0 0 14px",
            background: "linear-gradient(#6366f1,#8b5cf6)",
          }}
        />
      )}

      <Avatar author={comment.author} size={34} />

      <div style={{ flex: 1, minWidth: 0 }}>
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap", marginBottom: "6px" }}>
          <span style={{ fontSize: "0.82rem", fontWeight: 700, color: "white" }}>
            {comment.author.name}
          </span>
          <span
            style={{
              fontSize: "0.65rem",
              fontWeight: 600,
              padding: "2px 7px",
              borderRadius: "999px",
              background: ROLE_COLORS[comment.author.role]?.bg || "rgba(255,255,255,0.06)",
              color: ROLE_COLORS[comment.author.role]?.color || "#94a3b8",
            }}
          >
            {comment.author.role}
          </span>
          {comment.pinned && (
            <span
              style={{
                display: "flex",
                alignItems: "center",
                gap: "3px",
                fontSize: "0.65rem",
                color: "#a5b4fc",
                background: "rgba(99,102,241,0.12)",
                padding: "2px 7px",
                borderRadius: "999px",
              }}
            >
              <Pin style={{ width: 9, height: 9 }} /> Pinned
            </span>
          )}
          <span style={{ fontSize: "0.7rem", color: "#475569", marginLeft: "auto" }}>
            {timeAgo(comment.timestamp)}
            {comment.editedAt && (
              <span style={{ color: "#334155", marginLeft: "4px" }}>(edited)</span>
            )}
          </span>
        </div>

        {/* Content */}
        {editing ? (
          <div style={{ display: "flex", gap: "8px", alignItems: "flex-end" }}>
            <textarea
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              rows={3}
              autoFocus
              style={{
                flex: 1,
                background: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(99,102,241,0.4)",
                borderRadius: "10px",
                padding: "8px 12px",
                fontSize: "0.85rem",
                color: "white",
                outline: "none",
                resize: "vertical",
                lineHeight: "1.5",
              }}
            />
            <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
              <button onClick={handleEdit}
                style={{ background: "rgba(52,211,153,0.15)", border: "none", cursor: "pointer", borderRadius: "8px", padding: "6px", color: "#34d399" }}>
                <Check style={{ width: 13, height: 13 }} />
              </button>
              <button onClick={() => { setEditing(false); setEditText(comment.content); }}
                style={{ background: "rgba(239,68,68,0.12)", border: "none", cursor: "pointer", borderRadius: "8px", padding: "6px", color: "#f87171" }}>
                <X style={{ width: 13, height: 13 }} />
              </button>
            </div>
          </div>
        ) : (
          <p style={{ fontSize: "0.85rem", color: "#cbd5e1", lineHeight: "1.6", wordBreak: "break-word" }}>
            {comment.content}
          </p>
        )}

        {/* Reactions row */}
        {!editing && (
          <div style={{ display: "flex", gap: "6px", marginTop: "10px", flexWrap: "wrap", alignItems: "center" }}>
            {Object.entries(comment.reactions).map(([emoji, users]) =>
              users.length > 0 ? (
                <button
                  key={emoji}
                  onClick={() => toggleReaction(comment.id, emoji, currentUser?.name)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "4px",
                    background: users.includes(currentUser?.name)
                      ? "rgba(99,102,241,0.2)"
                      : "rgba(255,255,255,0.04)",
                    border: users.includes(currentUser?.name)
                      ? "1px solid rgba(99,102,241,0.4)"
                      : "1px solid rgba(255,255,255,0.07)",
                    borderRadius: "999px",
                    padding: "3px 9px",
                    fontSize: "0.78rem",
                    cursor: "pointer",
                    color: users.includes(currentUser?.name) ? "#a5b4fc" : "#64748b",
                    transition: "all 0.15s",
                  }}
                  title={users.join(", ")}
                >
                  {emoji} <span style={{ fontSize: "0.7rem", fontWeight: 600 }}>{users.length}</span>
                </button>
              ) : null
            )}

            {/* Add reaction */}
            <div style={{ position: "relative" }}>
              <button
                onClick={() => setShowReactions((v) => !v)}
                style={{
                  background: "none",
                  border: "1px solid rgba(255,255,255,0.07)",
                  borderRadius: "999px",
                  padding: "3px 8px",
                  cursor: "pointer",
                  color: "#475569",
                  display: "flex",
                  alignItems: "center",
                  gap: "3px",
                  fontSize: "0.75rem",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "#94a3b8")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "#475569")}
              >
                <SmilePlus style={{ width: 12, height: 12 }} />
              </button>
              {showReactions && (
                <div
                  style={{
                    position: "absolute",
                    bottom: "calc(100% + 6px)",
                    left: 0,
                    background: "#0f172a",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "12px",
                    padding: "6px 8px",
                    display: "flex",
                    gap: "4px",
                    zIndex: 100,
                    boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
                  }}
                >
                  {REACTIONS_LIST.map((emoji) => (
                    <button
                      key={emoji}
                      onClick={() => {
                        toggleReaction(comment.id, emoji, currentUser?.name);
                        setShowReactions(false);
                      }}
                      style={{
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        fontSize: "1.1rem",
                        padding: "4px",
                        borderRadius: "8px",
                        transition: "transform 0.1s",
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.3)")}
                      onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Action buttons */}
            <div style={{ marginLeft: "auto", display: "flex", gap: "4px" }}>
              {canPin && (
                <button
                  onClick={() => togglePin(comment.id)}
                  title={comment.pinned ? "Unpin" : "Pin"}
                  style={{
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    color: comment.pinned ? "#a5b4fc" : "#334155",
                    padding: "4px",
                    borderRadius: "6px",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = "#a5b4fc")}
                  onMouseLeave={(e) => (e.currentTarget.style.color = comment.pinned ? "#a5b4fc" : "#334155")}
                >
                  {comment.pinned ? <PinOff style={{ width: 13, height: 13 }} /> : <Pin style={{ width: 13, height: 13 }} />}
                </button>
              )}
              {isOwn && (
                <>
                  <button
                    onClick={() => setEditing(true)}
                    style={{ background: "none", border: "none", cursor: "pointer", color: "#334155", padding: "4px", borderRadius: "6px" }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = "#94a3b8")}
                    onMouseLeave={(e) => (e.currentTarget.style.color = "#334155")}
                  >
                    <Pencil style={{ width: 13, height: 13 }} />
                  </button>
                  <button
                    onClick={() => deleteComment(comment.id)}
                    style={{ background: "none", border: "none", cursor: "pointer", color: "#334155", padding: "4px", borderRadius: "6px" }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = "#f87171")}
                    onMouseLeave={(e) => (e.currentTarget.style.color = "#334155")}
                  >
                    <Trash2 style={{ width: 13, height: 13 }} />
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function CommentThread({ targetType, targetId, targetTitle }) {
  const { addComment, getCommentsFor } = useComments();
  const { user } = useAuth();
  const [text, setText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const textareaRef = useRef(null);

  const rawComments = getCommentsFor(targetType, targetId);
  // Pinned first, then chronological
  const comments = [
    ...rawComments.filter((c) => c.pinned),
    ...rawComments.filter((c) => !c.pinned),
  ];

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (!text.trim() || !user) return;
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 200));
    addComment({
      targetType,
      targetId,
      targetTitle,
      author: { name: user.name, avatar: user.avatar, role: user.role },
      content: text.trim(),
    });
    setText("");
    setSubmitting(false);
    textareaRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) handleSubmit();
  };

  return (
    <div>
      {/* Thread header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
          marginBottom: "16px",
        }}
      >
        <MessageSquare style={{ width: 15, height: 15, color: "#6366f1" }} />
        <span style={{ fontSize: "0.82rem", fontWeight: 600, color: "#94a3b8" }}>
          {comments.length} comment{comments.length !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Comments list */}
      <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "16px" }}>
        {comments.length === 0 ? (
          <div style={{ textAlign: "center", padding: "28px 0" }}>
            <p style={{ fontSize: "1.6rem", marginBottom: "6px" }}>💬</p>
            <p style={{ fontSize: "0.85rem", color: "#475569" }}>
              No comments yet. Be the first to start the discussion!
            </p>
          </div>
        ) : (
          comments.map((c) => (
            <CommentCard key={c.id} comment={c} currentUser={user} />
          ))
        )}
      </div>

      {/* Composer */}
      <div
        style={{
          display: "flex",
          gap: "10px",
          alignItems: "flex-end",
          padding: "12px",
          background: "rgba(255,255,255,0.02)",
          border: "1px solid rgba(255,255,255,0.07)",
          borderRadius: "14px",
        }}
      >
        <Avatar author={{ avatar: user?.avatar, role: user?.role }} size={30} />
        <div style={{ flex: 1 }}>
          <textarea
            ref={textareaRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Write a comment… (Ctrl+Enter to send)"
            rows={2}
            style={{
              width: "100%",
              background: "transparent",
              border: "none",
              outline: "none",
              resize: "none",
              fontSize: "0.85rem",
              color: "white",
              lineHeight: "1.5",
              fontFamily: "inherit",
            }}
          />
        </div>
        <button
          onClick={handleSubmit}
          disabled={!text.trim() || submitting}
          style={{
            background:
              text.trim() && !submitting
                ? "linear-gradient(135deg,#6366f1,#8b5cf6)"
                : "rgba(255,255,255,0.06)",
            border: "none",
            borderRadius: "10px",
            padding: "8px 14px",
            cursor: text.trim() && !submitting ? "pointer" : "not-allowed",
            color: text.trim() && !submitting ? "white" : "#475569",
            display: "flex",
            alignItems: "center",
            gap: "6px",
            fontSize: "0.8rem",
            fontWeight: 600,
            flexShrink: 0,
            transition: "all 0.2s",
          }}
        >
          <Send style={{ width: 13, height: 13 }} /> Send
        </button>
      </div>
    </div>
  );
}
