import { createContext, useContext, useState, useCallback } from "react";

const CommentsContext = createContext();

const SEED_COMMENTS = [
  {
    id: "c1",
    targetType: "requirement",
    targetId: "1",
    targetTitle: "User Authentication",
    author: { name: "Yaswanth", avatar: "YA", role: "Product Owner" },
    content: "We should prioritize OAuth 2.0 integration in the first iteration. Google and GitHub login will significantly improve the onboarding conversion rate.",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
    reactions: { "👍": ["Aditya Ram", "Rishi Puli"], "🔥": ["Nivedith"] },
    pinned: true,
  },
  {
    id: "c2",
    targetType: "requirement",
    targetId: "1",
    targetTitle: "User Authentication",
    author: { name: "Rishi Puli", avatar: "RP", role: "Developer" },
    content: "Agreed. I'll start with the JWT implementation and add the OAuth layer in sprint 2. Should we also handle session refresh tokens?",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    reactions: { "👍": ["Yaswanth"] },
    pinned: false,
  },
  {
    id: "c3",
    targetType: "requirement",
    targetId: "1",
    targetTitle: "User Authentication",
    author: { name: "Aditya Ram", avatar: "AR", role: "Scrum Master" },
    content: "Let's add this to the sprint 4 backlog. @Rishi Puli can you estimate the effort for refresh token implementation?",
    timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    reactions: {},
    pinned: false,
  },
  {
    id: "c4",
    targetType: "changeRequest",
    targetId: "cr1",
    targetTitle: "CR: OAuth 2.0 social login",
    author: { name: "Nivedith", avatar: "NI", role: "Tester" },
    content: "I'll need test accounts for Google and GitHub OAuth flows. Can someone set up dev credentials in the vault?",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    reactions: { "✅": ["Yaswanth"] },
    pinned: false,
  },
  {
    id: "c5",
    targetType: "requirement",
    targetId: "2",
    targetTitle: "Role-based Dashboard",
    author: { name: "Yaswanth", avatar: "YA", role: "Product Owner" },
    content: "The Scrum Master dashboard should show velocity charts and burndown. The Developer view should only show assigned tasks.",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    reactions: { "👍": ["Aditya Ram", "Rishi Puli", "Nivedith"] },
    pinned: false,
  },
  {
    id: "c6",
    targetType: "changeRequest",
    targetId: "cr2",
    targetTitle: "CR: Admin panel for Scrum Master",
    author: { name: "Aditya Ram", avatar: "AR", role: "Scrum Master" },
    content: "This change request is critical for sprint planning. The admin panel needs to show real-time team velocity and sprint health.",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
    reactions: { "🚀": ["Yaswanth"] },
    pinned: true,
  },
];

const REACTIONS_LIST = ["👍", "❤️", "🔥", "✅", "🚀", "👀"];

export function CommentsProvider({ children }) {
  const [comments, setComments] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("arcms_comments")) || SEED_COMMENTS;
    } catch {
      return SEED_COMMENTS;
    }
  });

  const persist = useCallback((updated) => {
    setComments(updated);
    localStorage.setItem("arcms_comments", JSON.stringify(updated));
  }, []);

  const addComment = useCallback(({ targetType, targetId, targetTitle, author, content }) => {
    const comment = {
      id: `c${Date.now()}`,
      targetType,
      targetId,
      targetTitle,
      author,
      content,
      timestamp: new Date().toISOString(),
      reactions: {},
      pinned: false,
    };
    setComments((prev) => {
      const updated = [...prev, comment];
      localStorage.setItem("arcms_comments", JSON.stringify(updated));
      return updated;
    });
    return comment;
  }, []);

  const deleteComment = useCallback((id) => {
    setComments((prev) => {
      const updated = prev.filter((c) => c.id !== id);
      localStorage.setItem("arcms_comments", JSON.stringify(updated));
      return updated;
    });
  }, []);

  const toggleReaction = useCallback((commentId, emoji, userName) => {
    setComments((prev) => {
      const updated = prev.map((c) => {
        if (c.id !== commentId) return c;
        const reactions = { ...c.reactions };
        if (!reactions[emoji]) reactions[emoji] = [];
        const idx = reactions[emoji].indexOf(userName);
        if (idx >= 0) {
          reactions[emoji] = reactions[emoji].filter((n) => n !== userName);
          if (reactions[emoji].length === 0) delete reactions[emoji];
        } else {
          reactions[emoji] = [...reactions[emoji], userName];
        }
        return { ...c, reactions };
      });
      localStorage.setItem("arcms_comments", JSON.stringify(updated));
      return updated;
    });
  }, []);

  const togglePin = useCallback((commentId) => {
    setComments((prev) => {
      const updated = prev.map((c) =>
        c.id === commentId ? { ...c, pinned: !c.pinned } : c
      );
      localStorage.setItem("arcms_comments", JSON.stringify(updated));
      return updated;
    });
  }, []);

  const editComment = useCallback((id, content) => {
    setComments((prev) => {
      const updated = prev.map((c) =>
        c.id === id ? { ...c, content, editedAt: new Date().toISOString() } : c
      );
      localStorage.setItem("arcms_comments", JSON.stringify(updated));
      return updated;
    });
  }, []);

  const getCommentsFor = useCallback(
    (targetType, targetId) =>
      comments.filter((c) => c.targetType === targetType && c.targetId === targetId),
    [comments]
  );

  return (
    <CommentsContext.Provider
      value={{
        comments,
        addComment,
        deleteComment,
        toggleReaction,
        togglePin,
        editComment,
        getCommentsFor,
        REACTIONS_LIST,
      }}
    >
      {children}
    </CommentsContext.Provider>
  );
}

export const useComments = () => useContext(CommentsContext);
