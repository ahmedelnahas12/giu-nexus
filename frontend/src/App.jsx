import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import PrivateRoute from "./components/PrivateRoute";
import RoleRoute from "./components/RoleRoute"; // Teammate's new component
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
import EditJob from "./pages/EditJob";
import ApplicantsPage from "./pages/ApplicantsPage";
import AdminPanel from "./pages/AdminPanel";
import AdminUsersPage from "./pages/AdminUsersPage";
import CreateJobPage from "./pages/CreateJobPage"; // Your page

export default function App() {
  return (
    <BrowserRouter>
      <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
        <Navbar />
        <main style={{ flex: 1 }}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
            <Route path="/jobs" element={<JobListPage />} />

            <Route element={<PrivateRoute />}>
              <Route path="/profile" element={<Profile />} />
              <Route path="/profile/edit" element={<EditProfilePage />} />
              <Route path="/profile/change-password" element={<ChangePasswordPage />} />
              <Route path="/jobs/:id" element={<JobDetail />} />
            </Route>

            <Route element={<RoleRoute roles={["jobSeeker"]} />}>
              <Route path="/applications/my" element={<MyApplications />} />
              <Route path="/my-applications" element={<MyApplications />} />
              <Route path="/jobs/saved" element={<SavedJobsPage />} />
              <Route path="/saved-jobs" element={<SavedJobsPage />} />
              <Route path="/jobs/recommended" element={<RecommendedJobsPage />} />
            </Route>

            {/* Recruiter Routes: Using YOUR CreateJobPage */}
            <Route element={<RoleRoute roles={["recruiter"]} />}>
              <Route path="/recruiter" element={<RecruiterDashboard />} />
              <Route path="/recruiter/dashboard" element={<RecruiterDashboard />} />
              <Route path="/recruiter/jobs/create" element={<CreateJobPage />} />
              <Route path="/recruiter/jobs/:id/edit" element={<EditJob />} />
              <Route path="/recruiter/applicants/:jobId" element={<ApplicantsPage />} />
            </Route>

            <Route element={<RoleRoute roles={["admin"]} />}>
              <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="/admin/dashboard" element={<AdminPanel />} />
              <Route path="/admin/users" element={<AdminUsersPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}