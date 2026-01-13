import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { RoleProtectedRoute } from "@/components/RoleProtectedRoute";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Students from "./pages/Students";
import Trainers from "./pages/Trainers";
import Courses from "./pages/Courses";
import Enrollments from "./pages/Enrollments";
import Grades from "./pages/Grades";
import Schedule from "./pages/Schedule";
import Settings from "./pages/Settings";
import Groups from "./pages/Groups";
import Specialties from "./pages/Specialties";
import Sessions from "./pages/Sessions";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/login" element={<Login />} />
          <Route
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route
              path="/dashboard"
              element={
                <RoleProtectedRoute allowedRoles={["FORMATEUR"]}>
                  <Dashboard />
                </RoleProtectedRoute>
              }
            />

            {/* Admin-only routes */}
            <Route
              path="/students"
              element={
                <RoleProtectedRoute allowedRoles={["FORMATEUR"]}>
                  <Students />
                </RoleProtectedRoute>
              }
            />
            <Route
              path="/trainers"
              element={
                <RoleProtectedRoute allowedRoles={[]}>
                  <Trainers />
                </RoleProtectedRoute>
              }
            />
            <Route
              path="/groups"
              element={
                <RoleProtectedRoute allowedRoles={[]}>
                  <Groups />
                </RoleProtectedRoute>
              }
            />
            <Route
              path="/specialties"
              element={
                <RoleProtectedRoute allowedRoles={[]}>
                  <Specialties />
                </RoleProtectedRoute>
              }
            />

            {/* Admin and Teacher routes */}
            <Route
              path="/courses"
              element={
                <RoleProtectedRoute allowedRoles={["FORMATEUR"]}>
                  <Courses />
                </RoleProtectedRoute>
              }
            />
            <Route
              path="/sessions"
              element={
                <RoleProtectedRoute allowedRoles={["FORMATEUR"]}>
                  <Sessions />
                </RoleProtectedRoute>
              }
            />
            <Route
              path="/enrollments"
              element={
                <RoleProtectedRoute allowedRoles={["FORMATEUR"]}>
                  <Enrollments />
                </RoleProtectedRoute>
              }
            />
            <Route
              path="/grades"
              element={
                <RoleProtectedRoute allowedRoles={["FORMATEUR", "ETUDIANT"]}>
                  <Grades />
                </RoleProtectedRoute>
              }
            />

            {/* All authenticated users */}
            <Route path="/schedule" element={<Schedule />} />
            <Route path="/settings" element={<Settings />} />
          </Route>
          {/* Redirect old auth route to login */}
          <Route path="/auth" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
