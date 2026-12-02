import { BrowserRouter, Route, Routes } from "react-router-dom";
import AppLayout from "./components/layout/AppLayout";
import LeaveProvider from "./context/LeaveProvider";
import DashboardPage from "./features/dashboard/DashboardPage";
import MyLeavePage from "./features/my-leave/MyLeavePage";
import RequestLeavePage from "./features/request-leave/RequestLeavePage";
import TeamCalendarPage from "./features/team-calendar/TeamCalendarPage";
import PlaceholderPage from "./pages/PlaceholderPage";

export default function App() {
  return (
    <LeaveProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="my-leave" element={<MyLeavePage />} />
            <Route path="request-leave" element={<RequestLeavePage />} />
            <Route path="calendar" element={<TeamCalendarPage />} />
            <Route
              path="team"
              element={<PlaceholderPage title="Team Overview" />}
            />
            <Route
              path="policies"
              element={<PlaceholderPage title="Policies" />}
            />
            <Route
              path="reports"
              element={<PlaceholderPage title="Reports" />}
            />
            <Route
              path="settings"
              element={<PlaceholderPage title="Settings" />}
            />
            <Route
              path="*"
              element={<PlaceholderPage title="Page not found" />}
            />
          </Route>
        </Routes>
      </BrowserRouter>
    </LeaveProvider>
  );
}
