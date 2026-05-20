import { createBrowserRouter } from "react-router";
import { Dashboard } from "./pages/Dashboard";
import { MaintenanceSchedule } from "./pages/MaintenanceSchedule";
import { ServiceHistory } from "./pages/ServiceHistory";
import { VehicleDetails } from "./pages/VehicleDetails";
import { Login } from "./pages/Login";
import { Home } from "./pages/Home";
import { Layout } from "./components/Layout";
import { ProtectedRoute } from "./components/ProtectedRoute";

export const router = createBrowserRouter([
  {
    path: "/login",
    Component: Login,
  },
  {
    path: "/",
    element: <Layout />,
    children: [
      { index: true, Component: Home },
      {
        path: "dashboard",
        element: (
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        ),
      },
      {
        path: "schedule",
        element: (
          <ProtectedRoute>
            <MaintenanceSchedule />
          </ProtectedRoute>
        ),
      },
      {
        path: "history",
        element: (
          <ProtectedRoute>
            <ServiceHistory />
          </ProtectedRoute>
        ),
      },
      {
        path: "vehicle",
        element: (
          <ProtectedRoute>
            <VehicleDetails />
          </ProtectedRoute>
        ),
      },
    ],
  },
]);