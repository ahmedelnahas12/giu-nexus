import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import PrivateRoute from "./components/PrivateRoute";
import RoleRoute from "./components/RoleRoute";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import ChangePasswordPage from "./pages/ChangePasswordPage";
import HomePage from "./pages/HomePage";
import Profile from "./pages/Profile";
import EditProfilePage from "./pages/EditProfilePage";
import JobDetail from "./pages/JobDetail";
import JobListPage from "./pages/JobListPage";
import MyApplications from "./pages/MyApplications";
import RecommendedJobsPage from "./pages/RecommendedJobsPage";
import SavedJobsPage from "./pages/SavedJobsPage";
import RecruiterDashboard from "./pages/RecruiterDashboard";
import PostJob from "./pages/PostJob";
import EditJob from "./pages/EditJob";
import ApplicantsPage from "./pages/ApplicantsPage";
import AdminPanel from "./pages/AdminPanel";
import AdminUsersPage from "./pages/AdminUsersPage";

export default function App() {
  return (
    <BrowserRouter>
      {/* Flex column so Footer sticks to bottom */}
      <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
        <Navbar />

        <main style={{ flex: 1 }}>
          <Routes>
            {/* ── Public ── */}
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
            <Route path="/jobs" element={<JobListPage />} />

            {/* ── Authenticated (any role) ── */}
            <Route element={<PrivateRoute />}>
              <Route path="/profile" element={<Profile />} />
              <Route path="/profile/edit" element={<EditProfilePage />} />
              <Route path="/profile/change-password" element={<ChangePasswordPage />} />
              <Route path="/jobs/:id" element={<JobDetail />} />
            </Route>

            {/* ── Job Seeker ── */}
            <Route element={<RoleRoute roles={["jobSeeker"]} />}>
              <Route path="/applications/my" element={<MyApplications />} />
              {/* legacy alias */}
              <Route path="/my-applications" element={<MyApplications />} />
              <Route path="/jobs/saved" element={<SavedJobsPage />} />
              {/* legacy alias */}
              <Route path="/saved-jobs" element={<SavedJobsPage />} />
              <Route path="/jobs/recommended" element={<RecommendedJobsPage />} />
            </Route>

            {/* ── Recruiter ── */}
            <Route element={<RoleRoute roles={["recruiter"]} />}>
              <Route path="/recruiter" element={<RecruiterDashboard />} />
              <Route path="/recruiter/dashboard" element={<RecruiterDashboard />} />
              <Route path="/recruiter/jobs/create" element={<PostJob />} />
              {/* legacy alias */}
              <Route path="/post-job" element={<PostJob />} />
              <Route path="/recruiter/jobs/:id/edit" element={<EditJob />} />
              {/* legacy alias */}
              <Route path="/edit-job/:id" element={<EditJob />} />
              <Route path="/recruiter/applicants/:jobId" element={<ApplicantsPage />} />
            </Route>

            {/* ── Admin ── */}
            <Route element={<RoleRoute roles={["admin"]} />}>
              {/* /admin → redirect to dashboard */}
              <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="/admin/dashboard" element={<AdminPanel />} />
              <Route path="/admin/recruiters" element={<AdminPanel defaultTab="recruiters" />} />
              <Route path="/admin/jobs" element={<AdminPanel defaultTab="jobs" />} />
              <Route path="/admin/users" element={<AdminUsersPage />} />
            </Route>

            {/* ── Fallback ── */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        <Footer />
      </div>
    </BrowserRouter>
  );
}
