import { BrowserRouter, Route, Routes } from "react-router-dom";
import AppLayout from "./components/layout/AppLayout";
import LeaveProvider from "./context/LeaveProvider";
import DirectoryProvider from "./context/DirectoryProvider";
import RulesProvider from "./context/RulesProvider";
import ConstraintsPage from "./features/constraints/ConstraintsPage";
import ApprovalsPage from "./features/approvals/ApprovalsPage";
import DashboardPage from "./features/dashboard/DashboardPage";
import EmployeesPage from "./features/directory/EmployeesPage";
import PoliciesPage from "./features/directory/PoliciesPage";
import MyLeavePage from "./features/my-leave/MyLeavePage";
import RequestLeavePage from "./features/request-leave/RequestLeavePage";
import TeamCalendarPage from "./features/team-calendar/TeamCalendarPage";
import TeamOverviewPage from "./features/team-overview/TeamOverviewPage";
import PlaceholderPage from "./pages/PlaceholderPage";

export default function App() {
  return (
    <RulesProvider>
      <DirectoryProvider>
        <LeaveProvider>
          <BrowserRouter>
            <Routes>
              <Route element={<AppLayout />}>
                <Route index element={<DashboardPage />} />
                <Route path="my-leave" element={<MyLeavePage />} />
                <Route path="request-leave" element={<RequestLeavePage />} />
                <Route path="calendar" element={<TeamCalendarPage />} />
                <Route path="approvals" element={<ApprovalsPage />} />
                <Route path="constraints" element={<ConstraintsPage />} />
                <Route path="team" element={<TeamOverviewPage />} />
                <Route path="employees" element={<EmployeesPage />} />
                <Route path="policies" element={<PoliciesPage />} />
                <Route path="reports" element={<PlaceholderPage title="Reports" />} />
                <Route path="settings" element={<PlaceholderPage title="Settings" />} />
                <Route path="*" element={<PlaceholderPage title="Page not found" />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </LeaveProvider>
      </DirectoryProvider>
    </RulesProvider>
  );
}
