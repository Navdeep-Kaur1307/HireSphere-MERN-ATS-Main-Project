
import { Routes, Route, Navigate, useLocation } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";

// Authentication Pages
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

// Public Job Pages
import Jobs from "./pages/Jobs";
import JobDetails from "./pages/JobDetails";

// Candidate Pages
import CandidateDashboard from "./pages/CandidateDashboard";
import MyApplications from "./pages/MyApplications";
import SavedJobs from "./pages/SavedJobs";
import MyInterviews from "./pages/MyInterviews";
import Profile from "./pages/Profile";

// Recruiter Pages
import RecruiterDashboard from "./pages/RecruiterDashboard";
import PostJob from "./pages/PostJob";
import ManageJobs from "./pages/ManageJobs";
import Applicants from "./pages/Applicants";
import CompanyProfile from "./pages/CompanyProfile";
import Interviews from "./pages/Interviews";

// Admin Pages
import AdminDashboard from "./pages/AdminDashboard";
import AdminUsers from "./pages/AdminUsers";
import AdminCompanies from "./pages/AdminCompanies";
import AdminJobs from "./pages/AdminJobs";
import AdminAnalytics from "./pages/AdminAnalytics";
import VerifyEmail from "./pages/VerifyEmail";          
function App() {
    const location = useLocation();

    const authPages = [
        "/login",
        "/register",
        "/verify-email",
        "/forgot-password",
        "/reset-password"
    ];

    const isAuthPage = authPages.includes(location.pathname);

    return (
        <div className="app">

            {!isAuthPage && <Navbar />}

            <main className={isAuthPage ? "auth-main-content" : "main-content"}>

                <Routes>

                    <Route path="/" element={<Navigate to="/jobs" replace />} />

                    {/* Authentication */}
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/forgot-password" element={<ForgotPassword />} />
                    <Route path="/reset-password" element={<ResetPassword />} />
                    <Route path="/verify-email" element={<VerifyEmail />} />
                    {/* Public Jobs */}
                    <Route path="/jobs" element={<Jobs />} />
                    <Route path="/jobs/:id" element={<JobDetails />} />

                    {/* Candidate */}
                    <Route element={<ProtectedRoute allowedRoles={["candidate"]} />}>
                        <Route path="/candidate/dashboard" element={<CandidateDashboard />} />
                        <Route path="/my-applications" element={<MyApplications />} />
                        <Route path="/saved-jobs" element={<SavedJobs />} />
                        <Route path="/my-interviews" element={<MyInterviews />} />
                    </Route>

                    {/* Shared Profile */}
                    <Route
                        element={
                            <ProtectedRoute
                                allowedRoles={["candidate", "recruiter"]}
                            />
                        }
                    >
                        <Route path="/profile" element={<Profile />} />
                    </Route>

                    {/* Recruiter */}
                    <Route element={<ProtectedRoute allowedRoles={["recruiter"]} />}>
                        <Route path="/recruiter/dashboard" element={<RecruiterDashboard />} />
                        <Route path="/post-job" element={<PostJob />} />
                        <Route path="/manage-jobs" element={<ManageJobs />} />
                        <Route path="/applicants" element={<Applicants />} />
                        <Route path="/company-profile" element={<CompanyProfile />} />
                        <Route path="/interviews" element={<Interviews />} />
                    </Route>

                    {/* Admin */}
                    <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
                        <Route path="/admin/dashboard" element={<AdminDashboard />} />
                        <Route path="/admin/users" element={<AdminUsers />} />
                        <Route path="/admin/companies" element={<AdminCompanies />} />
                        <Route path="/admin/jobs" element={<AdminJobs />} />
                        <Route path="/admin/analytics" element={<AdminAnalytics />} />
                    </Route>

                    {/* Not Found */}
                    <Route
                        path="*"
                        element={<Navigate to="/jobs" replace />}
                    />

                </Routes>

            </main>

            {!isAuthPage && <Footer />}

        </div>
    );
}


export default App;
