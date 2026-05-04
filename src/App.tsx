/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useAuthStore } from "./lib/store";
import { motion, AnimatePresence } from "motion/react";
import React, { Suspense, lazy, useEffect } from "react";

// Eager load some pages to ensure they are available immediately
import Home from "./pages/Home";
import Login from "./pages/Login";
import DashboardRedirect from "./pages/DashboardRedirect";

// Lazy load complex/sub-pages for performance
const StudentDashboard = lazy(() => import("./pages/dashboards/StudentDashboard"));
const TeacherDashboard = lazy(() => import("./pages/dashboards/TeacherDashboard"));
const AdminDashboard = lazy(() => import("./pages/dashboards/AdminDashboard"));
const SuperAdminDashboard = lazy(() => import("./pages/dashboards/SuperAdminDashboard"));
const ExamTaker = lazy(() => import("./pages/ExamTaker"));
const ExamList = lazy(() => import("./pages/ExamList"));
const ExamCreator = lazy(() => import("./pages/ExamCreator"));
const UserManagement = lazy(() => import("./pages/UserManagement"));
const Subjects = lazy(() => import("./pages/Subjects"));
const Schools = lazy(() => import("./pages/Schools"));
const Analytics = lazy(() => import("./pages/Analytics"));
const Settings = lazy(() => import("./pages/Settings"));
const ProfileSetup = lazy(() => import("./pages/ProfileSetup"));
const AccessDenied = lazy(() => import("./pages/AccessDenied"));

function ProtectedRoute({ children, allowedRoles }: { children: React.ReactNode, allowedRoles?: string[] }) {
  const { user, token } = useAuthStore();
  const location = useLocation();
  
  if (!token || !user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  // FORCE PROFILE SETUP FOR NEW ACCOUNTS (EXCEPT SUPER ADMIN IF NEEDED)
  if (!user.profile_completed && location.pathname !== "/profile-setup") {
    return <Navigate to="/profile-setup" replace />;
  }
  
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/access-denied" replace />;
  }
  
  return <>{children}</>;
}

export default function App() {
  const { theme } = useAuthStore();

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add('light'); // Force light for now as per instructions
  }, [theme]);

  return (
    <Router>
      <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-blue-100 selection:text-blue-900 overflow-x-hidden">
        <Suspense fallback={
          <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-white">
            <div className="w-12 h-12 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin mb-4" />
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest animate-pulse">Initializing Portal...</p>
          </div>
        }>
          <AnimatePresence mode="wait">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/access-denied" element={<AccessDenied />} />
              
              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <DashboardRedirect />
                </ProtectedRoute>
              } />
              
              <Route path="/dashboard/student" element={
                <ProtectedRoute allowedRoles={["student"]}>
                  <StudentDashboard />
                </ProtectedRoute>
              } />
              
              <Route path="/dashboard/teacher" element={
                <ProtectedRoute allowedRoles={["teacher"]}>
                  <TeacherDashboard />
                </ProtectedRoute>
              } />
              
              <Route path="/dashboard/admin" element={
                <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
                  <AdminDashboard />
                </ProtectedRoute>
              } />
              
              <Route path="/dashboard/super-admin" element={
                <ProtectedRoute allowedRoles={["super_admin"]}>
                  <SuperAdminDashboard />
                </ProtectedRoute>
              } />

              <Route path="/users" element={
                <ProtectedRoute allowedRoles={["teacher", "admin", "super_admin"]}>
                  <UserManagement />
                </ProtectedRoute>
              } />

              <Route path="/exams" element={
                <ProtectedRoute allowedRoles={["student", "teacher", "admin", "super_admin"]}>
                  <ExamList />
                </ProtectedRoute>
              } />

              <Route path="/exams/new" element={
                <ProtectedRoute allowedRoles={["teacher", "admin", "super_admin"]}>
                  <ExamCreator />
                </ProtectedRoute>
              } />

              <Route path="/exam/:id" element={
                <ProtectedRoute allowedRoles={["student"]}>
                  <ExamTaker />
                </ProtectedRoute>
              } />

              <Route path="/subjects" element={
                <ProtectedRoute allowedRoles={["teacher", "admin", "super_admin"]}>
                  <Subjects />
                </ProtectedRoute>
              } />

              <Route path="/profile-setup" element={
                <ProtectedRoute>
                  <ProfileSetup />
                </ProtectedRoute>
              } />

              <Route path="/settings" element={
                <ProtectedRoute>
                  <Settings />
                </ProtectedRoute>
              } />

              <Route path="/analytics" element={
                <ProtectedRoute allowedRoles={["teacher", "admin", "super_admin"]}>
                  <Analytics />
                </ProtectedRoute>
              } />

              <Route path="/schools" element={
                <ProtectedRoute allowedRoles={["super_admin"]}>
                  <Schools />
                </ProtectedRoute>
              } />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AnimatePresence>
        </Suspense>
      </div>
    </Router>
  );
}
