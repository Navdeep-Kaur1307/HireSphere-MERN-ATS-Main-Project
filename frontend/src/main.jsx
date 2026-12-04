
import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./styles/SavedJobs.css";
import App from "./App.jsx";
import { AuthProvider } from "./context/AuthContext";
import "./styles/Navbar.css";
import "./index.css";
import "./styles/MyInterviews.css";
import "./App.css";
import "./styles/Auth.css";
import "./styles/AdminDashboard.css";
import "./styles/Candidate.css";
import "./styles/RecruiterDashboard.css";
import "./styles/Footer.css";
import "./styles/JobCard.css";
import "./styles/SearchBar.css";
import "./styles/Loader.css";
import "./styles/NotificationBell.css";
import "./styles/Jobs.css";
import "./styles/Recruiter.css";
import "./styles/ManageJobs.css";
import "./styles/Interviews.css";
import "./styles/Applicants.css";
import "./styles/CompanyProfile.css";
import "./styles/MyApplicants.css";
import "./styles/ForgotPassword.css";
import "./styles/CandidateDashboard.css";
import "./styles/AdminCompanies.css";
import "./styles/AdminJobs.css";
import "./styles/AdminUsers.css";
import "./styles/PostJobs.css";
import "./styles/CompanyProfile.css";

ReactDOM.createRoot(document.getElementById("root")).render(
    <React.StrictMode>
        <BrowserRouter>
            <AuthProvider>
                <App />
            </AuthProvider>
        </BrowserRouter>
    </React.StrictMode>
);
