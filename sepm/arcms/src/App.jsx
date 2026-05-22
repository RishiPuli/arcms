import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { RequirementsProvider } from "@/context/RequirementsContext";
import { ChangeRequestsProvider } from "@/context/ChangeRequestsContext";
import { NotificationsProvider } from "@/context/NotificationsContext";
import { CommentsProvider } from "@/context/CommentsContext";
import LoginPage           from "@/pages/LoginPage";
import DashboardLayout     from "@/pages/DashboardLayout";
import Dashboard           from "@/pages/Dashboard";
import BacklogPage         from "@/pages/BacklogPage";
import AnalyticsPage       from "@/pages/AnalyticsPage";
import SprintBoardPage     from "@/pages/SprintBoardPage";
import TeamPage            from "@/pages/TeamPage";
import MyTasksPage         from "@/pages/MyTasksPage";
import TestCasesPage       from "@/pages/TestCasesPage";
import BugReportsPage      from "@/pages/BugReportsPage";
import ChangeRequestsPage  from "@/pages/ChangeRequestsPage";
import ImpactAnalysisPage  from "@/pages/ImpactAnalysisPage";
import TraceabilityPage    from "@/pages/TraceabilityPage";
import CollaborationPage   from "@/pages/CollaborationPage";
import SettingsPage        from "@/pages/SettingsPage";

function ProtectedRoute({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/" replace />;
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LoginPage />} />
      <Route
        path="/dashboard"
        element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}
      >
        <Route index                   element={<Dashboard />} />
        <Route path="backlog"          element={<BacklogPage />} />
        <Route path="analytics"        element={<AnalyticsPage />} />
        <Route path="sprint"           element={<SprintBoardPage />} />
        <Route path="team"             element={<TeamPage />} />
        <Route path="tasks"            element={<MyTasksPage />} />
        <Route path="test-cases"       element={<TestCasesPage />} />
        <Route path="bugs"             element={<BugReportsPage />} />
        <Route path="change-requests"  element={<ChangeRequestsPage />} />
        <Route path="impact"           element={<ImpactAnalysisPage />} />
        <Route path="traceability"     element={<TraceabilityPage />} />
        <Route path="collaboration"    element={<CollaborationPage />} />
        <Route path="settings"        element={<SettingsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <NotificationsProvider>
          <RequirementsProvider>
            <ChangeRequestsProvider>
              <CommentsProvider>
                <AppRoutes />
              </CommentsProvider>
            </ChangeRequestsProvider>
          </RequirementsProvider>
        </NotificationsProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}