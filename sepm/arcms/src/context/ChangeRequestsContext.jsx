import { createContext, useContext, useState, useEffect } from "react";

const MOCK_CHANGE_REQUESTS = [
  {
    id: "cr1",
    requirementId: "1",
    requirementTitle: "User Authentication",
    description: "Add OAuth 2.0 social login (Google, GitHub)",
    reason: "Users prefer one-click login over manual registration",
    priority: "High",
    status: "Pending",
    date: "2026-04-07",
    author: "Yaswanth (PO)",
  },
  {
    id: "cr2",
    requirementId: "2",
    requirementTitle: "Role-based Dashboard",
    description: "Add a unified admin panel visible to Scrum Master only",
    reason: "Scrum Master needs a global view of all team activities",
    priority: "Medium",
    status: "Approved",
    date: "2026-04-06",
    author: "Aditya Ram (SM)",
  },
  {
    id: "cr3",
    requirementId: "3",
    requirementTitle: "Notification System",
    description: "Support push notifications in addition to email",
    reason: "Email notifications are delayed; push is more real-time",
    priority: "Low",
    status: "Rejected",
    date: "2026-04-05",
    author: "Rishi Puli (Dev)",
  },
  {
    id: "cr4",
    requirementId: "2",
    requirementTitle: "Role-based Dashboard",
    description: "Add export to PDF feature for dashboard widgets",
    reason: "Stakeholders need printable reports for meetings",
    priority: "Medium",
    status: "Pending",
    date: "2026-04-08",
    author: "Nivedith (QA)",
  },
];

const ChangeRequestsContext = createContext();

export function ChangeRequestsProvider({ children }) {
  const [changeRequests, setChangeRequests] = useState(() => {
    try { return JSON.parse(localStorage.getItem("arcms_cr")) || MOCK_CHANGE_REQUESTS; }
    catch { return MOCK_CHANGE_REQUESTS; }
  });

  // Expose a setter for contexts that integrate notifications externally
  const [onAddCb, setOnAddCb] = useState(null);
  const [onUpdateCb, setOnUpdateCb] = useState(null);

  useEffect(() => {
    localStorage.setItem("arcms_cr", JSON.stringify(changeRequests));
  }, [changeRequests]);

  const addChangeRequest = (cr, notifyFn) => {
    const newCr = { ...cr, id: `cr${Date.now()}`, date: new Date().toISOString().slice(0, 10) };
    setChangeRequests((prev) => [newCr, ...prev]);
    if (notifyFn) {
      notifyFn({
        type: "cr_added",
        title: "Change Request Added",
        message: `New change request for "${cr.requirementTitle}": ${cr.description.slice(0, 60)}${cr.description.length > 60 ? "…" : ""}`,
        icon: "cr",
      });
    }
    return newCr;
  };

  const updateChangeRequest = (id, updates, notifyFn) => {
    setChangeRequests((prev) =>
      prev.map((cr) => {
        if (cr.id !== id) return cr;
        const updated = { ...cr, ...updates };
        if (notifyFn && updates.status && updates.status !== cr.status) {
          notifyFn({
            type: "status_update",
            title: "Status Updated",
            message: `Change request for "${cr.requirementTitle}" status changed to ${updates.status}`,
            icon: "status",
          });
        }
        return updated;
      })
    );
  };

  const deleteChangeRequest = (id) => {
    setChangeRequests((prev) => prev.filter((cr) => cr.id !== id));
  };

  return (
    <ChangeRequestsContext.Provider
      value={{ changeRequests, addChangeRequest, updateChangeRequest, deleteChangeRequest }}
    >
      {children}
    </ChangeRequestsContext.Provider>
  );
}

export const useChangeRequests = () => useContext(ChangeRequestsContext);
