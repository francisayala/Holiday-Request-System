import { BrowserRouter, Route, Routes } from "react-router-dom";
import AppLayout from "./components/layout/AppLayout";
import DashboardPage from "./features/dashboard/DashboardPage";
import PlaceholderPage from "./pages/PlaceholderPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="my-requests" element={<PlaceholderPage title="My Requests" />} />
          <Route path="calendar" element={<PlaceholderPage title="Calendar" />} />
          <Route path="team" element={<PlaceholderPage title="Team Overview" />} />
          <Route path="policies" element={<PlaceholderPage title="Policies" />} />
          <Route path="reports" element={<PlaceholderPage title="Reports" />} />
          <Route path="settings" element={<PlaceholderPage title="Settings" />} />
          <Route path="*" element={<PlaceholderPage title="Page not found" />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
