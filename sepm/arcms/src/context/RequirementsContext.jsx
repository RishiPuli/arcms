import { createContext, useContext, useState, useEffect } from "react";

const RequirementsContext = createContext();

const MOCK_DATA = [
  { id: "1", title: "User Authentication", description: "Implement login and signup with JWT", priority: "High", status: "Done", module: "Auth" },
  { id: "2", title: "Role-based Dashboard", description: "Different views for Product Owner, Scrum Master, etc.", priority: "High", status: "In Progress", module: "Dashboard" },
  { id: "3", title: "Notification System", description: "Email notifications for requirement updates", priority: "Medium", status: "To Do", module: "Notifications" },
  { id: "4", title: "Dark Mode Support", description: "Add dark mode toggle in preferences", priority: "Low", status: "To Do", module: "UI/UX" },
];

export function RequirementsProvider({ children }) {
  const [requirements, setRequirements] = useState(() => {
    const saved = localStorage.getItem("arcms_reqs");
    return saved ? JSON.parse(saved) : MOCK_DATA;
  });

  useEffect(() => {
    localStorage.setItem("arcms_reqs", JSON.stringify(requirements));
  }, [requirements]);

  const addRequirement = (req, notifyFn) => {
    const newReq = { ...req, id: Date.now().toString() };
    setRequirements((prev) => [newReq, ...prev]);
    if (notifyFn) {
      notifyFn({
        type: "req_created",
        title: "Requirement Created",
        message: `New requirement "${req.title}" added to the backlog`,
        icon: "req",
      });
    }
    return newReq;
  };

  const updateRequirement = (id, updates) => {
    setRequirements((prev) =>
      prev.map((req) => (req.id === id ? { ...req, ...updates } : req))
    );
  };

  const deleteRequirement = (id) => {
    setRequirements((prev) => prev.filter((r) => r.id !== id));
  };

  return (
    <RequirementsContext.Provider
      value={{ requirements, addRequirement, updateRequirement, deleteRequirement }}
    >
      {children}
    </RequirementsContext.Provider>
  );
}

export const useRequirements = () => useContext(RequirementsContext);
