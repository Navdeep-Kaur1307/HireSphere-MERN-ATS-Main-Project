
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Loader from "./Loader";

function ProtectedRoute({ allowedRoles = [] }) {
    const { user, isAuthenticated, loading } = useAuth();
    const location = useLocation();

    // Wait until authentication status is checked
    if (loading) {
        return <Loader message="Verifying your account..." fullScreen />;
    }

    // Redirect unauthenticated users to login
    if (!isAuthenticated || !user) {
        return (
            <Navigate
                to="/login"
                state={{ from: location }}
                replace
            />
        );
    }

    // Check user role
    const userRole = user.role?.toLowerCase();

    if (
        allowedRoles.length > 0 &&
        !allowedRoles.map((role) => role.toLowerCase()).includes(userRole)
    ) {
        // Redirect users to their own dashboard
        const dashboardRoutes = {
            candidate: "/candidate/dashboard",
            recruiter: "/recruiter/dashboard",
            admin: "/admin/dashboard"
        };

        return (
            <Navigate
                to={dashboardRoutes[userRole] || "/login"}
                replace
            />
        );
    }

    return <Outlet />;
}

export default ProtectedRoute;
