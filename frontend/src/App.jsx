import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import PrivateRoute from "./components/PrivateRoute";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPasswordPage from "./pages/ForgotPasswordPage"; 
import ResetPasswordPage from './pages/ResetPasswordPage';
import ChangePasswordPage from './pages/ChangePasswordPage';
import HomePage from './pages/HomePage';
import Profile from "./pages/Profile";
import JobDetail from "./pages/JobDetail";
import MyApplications from "./pages/MyApplications";
import RecruiterDashboard from "./pages/RecruiterDashboard";
import PostJob from "./pages/PostJob";
import EditJob from "./pages/EditJob";
import AdminPanel from "./pages/AdminPanel";
import ApplicantsPage from "./pages/ApplicantsPage";
import JobListPage from "./pages/JobListPage";
import RecommendedJobsPage from "./pages/RecommendedJobsPage";
import SavedJobsPage from "./pages/SavedJobsPage";
import EditProfilePage from "./pages/EditProfilePage";
import AdminDashboard from "./pages/AdminDashboard";
import AdminJobsPage from "./pages/AdminJobsPage";
import AdminUsersPage from "./pages/AdminUsersPage";
import AdminRecruitersPage from "./pages/AdminRecruitersPage";
 
export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
        <Route path="/jobs" element={<JobListPage />} />

        {/* Protected Routes (General) */}
        <Route element={<PrivateRoute />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/profile/edit" element={<EditProfilePage />} />
          <Route path="/profile/change-password" element={<ChangePasswordPage />} />
          <Route path="/jobs/:id" element={<JobDetail />} />
        </Route>

        {/* Role-Specific Routes */}
        <Route element={<PrivateRoute roles={["jobSeeker"]} />}>
  <Route path="/my-applications" element={<MyApplications />} />
  <Route path="/saved-jobs" element={<SavedJobsPage />} />
  <Route path="/jobs/recommended" element={<RecommendedJobsPage />} />
        </Route>

        <Route element={<PrivateRoute roles={["recruiter"]} />}>
          <Route path="/recruiter" element={<RecruiterDashboard />} />
          <Route path="/recruiter/dashboard" element={<RecruiterDashboard />} />
          <Route path="/post-job" element={<PostJob />} />
          <Route path="/recruiter/jobs/create" element={<PostJob />} />
          <Route path="/edit-job/:id" element={<EditJob />} />
          <Route path="/recruiter/jobs/:id/edit" element={<EditJob />} />
          <Route path="/recruiter/applicants/:jobId" element={<ApplicantsPage />} />
        </Route>

        <Route element={<PrivateRoute roles={["admin"]} />}>
          <Route path="/admin" element={<AdminPanel />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/jobs" element={<AdminJobsPage />} />
          <Route path="/admin/users" element={<AdminUsersPage />} />
          <Route path="/admin/recruiters" element={<AdminRecruitersPage />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}