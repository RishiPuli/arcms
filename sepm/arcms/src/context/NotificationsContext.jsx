import { createContext, useContext, useState, useCallback } from "react";

const NotificationsContext = createContext();

const SEED_NOTIFICATIONS = [
  {
    id: "n1",
    type: "req_created",
    title: "Requirement Created",
    message: "User Authentication was added to the backlog",
    timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString(), // 2h ago
    read: false,
    icon: "req",
  },
  {
    id: "n2",
    type: "cr_added",
    title: "Change Request Added",
    message: "OAuth 2.0 social login change request submitted for User Authentication",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(), // 5h ago
    read: false,
    icon: "cr",
  },
  {
    id: "n3",
    type: "status_update",
    title: "Status Updated",
    message: "Role-based Dashboard change request was Approved",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // 1d ago
    read: true,
    icon: "status",
  },
  {
    id: "n4",
    type: "cr_added",
    title: "Change Request Added",
    message: "Push notifications change request submitted for Notification System",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(), // 2d ago
    read: true,
    icon: "cr",
  },
];

export function NotificationsProvider({ children }) {
  const [notifications, setNotifications] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("arcms_notifs")) || SEED_NOTIFICATIONS;
    } catch {
      return SEED_NOTIFICATIONS;
    }
  });

  const persist = (list) => {
    setNotifications(list);
    localStorage.setItem("arcms_notifs", JSON.stringify(list));
  };

  const addNotification = useCallback(({ type, title, message, icon = "info" }) => {
    const notif = {
      id: `n${Date.now()}`,
      type,
      title,
      message,
      timestamp: new Date().toISOString(),
      read: false,
      icon,
    };
    setNotifications((prev) => {
      const updated = [notif, ...prev].slice(0, 50);
      localStorage.setItem("arcms_notifs", JSON.stringify(updated));
      return updated;
    });
  }, []);

  const markRead = useCallback((id) => {
    setNotifications((prev) => {
      const updated = prev.map((n) => (n.id === id ? { ...n, read: true } : n));
      localStorage.setItem("arcms_notifs", JSON.stringify(updated));
      return updated;
    });
  }, []);

  const markAllRead = useCallback(() => {
    setNotifications((prev) => {
      const updated = prev.map((n) => ({ ...n, read: true }));
      localStorage.setItem("arcms_notifs", JSON.stringify(updated));
      return updated;
    });
  }, []);

  const clearAll = useCallback(() => persist([]), []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <NotificationsContext.Provider
      value={{ notifications, addNotification, markRead, markAllRead, clearAll, unreadCount }}
    >
      {children}
    </NotificationsContext.Provider>
  );
}

export const useNotifications = () => useContext(NotificationsContext);
