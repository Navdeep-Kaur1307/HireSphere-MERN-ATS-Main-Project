
import { useState } from "react";
import {
    Menu,
    X,
    BriefcaseBusiness,
    UserCircle,
    LogOut,
    LayoutDashboard
} from "lucide-react";

import {
    Link,
    NavLink,
    useNavigate
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";

function Navbar() {

    const { user, isAuthenticated, logout } = useAuth();

    const navigate = useNavigate();

    const [menuOpen, setMenuOpen] = useState(false);

    const role = user?.role?.toLowerCase();

    const dashboardPaths = {
        candidate: "/candidate/dashboard",
        recruiter: "/recruiter/dashboard",
        admin: "/admin/dashboard"
    };

    const dashboardPath = dashboardPaths[role];

    const closeMenu = () => setMenuOpen(false);

    const handleLogout = () => {
        logout();
        closeMenu();
        navigate("/login");
    };

    const navLinks = {
        candidate: [
            { name: "Find Jobs", path: "/jobs" },
            { name: "My Applications", path: "/my-applications" },
            { name: "Saved Jobs", path: "/saved-jobs" },
            { name: "My Interviews", path: "/my-interviews" }
        ],

        recruiter: [
            { name: "Manage Jobs", path: "/manage-jobs" },
            { name: "Applicants", path: "/applicants" },
            { name: "Company Profile", path: "/company-profile" },
            { name: "Interviews", path: "/interviews" }
        ],

        admin: [
            { name: "Users", path: "/admin/users" },
            { name: "Companies", path: "/admin/companies" },
            { name: "Jobs", path: "/admin/jobs" }
        ]
    };

    const currentLinks = isAuthenticated
        ? navLinks[role] || []
        : [
            { name: "Find Jobs", path: "/jobs" }
        ];

    return (
        <header className="navbar">

            <div className="navbar-container">

                {/* Brand Logo */}
                <Link
                    to="/"
                    className="navbar-brand"
                    onClick={closeMenu}
                >
                    <span className="brand-icon">
                        <BriefcaseBusiness size={23} />
                    </span>

                    <span>
                        Hire<span>Sphere</span>
                    </span>
                </Link>

                {/* Mobile Menu Button */}
                <button
                    className="mobile-menu-btn"
                    onClick={() => setMenuOpen(!menuOpen)}
                    aria-label="Toggle navigation menu"
                    aria-expanded={menuOpen}
                >
                    {menuOpen ? <X size={24} /> : <Menu size={24} />}
                </button>

                {/* Navigation */}
                <nav
                    className={`navbar-menu ${menuOpen ? "active" : ""}`}
                >

                    <div className="navbar-links">

                        {currentLinks.map((link) => (
                            <NavLink
                                key={link.path}
                                to={link.path}
                                className={({ isActive }) =>
                                    isActive ? "nav-link active" : "nav-link"
                                }
                                onClick={closeMenu}
                            >
                                {link.name}
                            </NavLink>
                        ))}

                    </div>

                    {/* Authentication Section */}
                    <div className="navbar-actions">

                        {isAuthenticated ? (

                            <>
                                <Link
                                    to={dashboardPath || "/"}
                                    className="dashboard-link"
                                    onClick={closeMenu}
                                >
                                    <LayoutDashboard size={18} />
                                    Dashboard
                                </Link>

                                <div className="navbar-user">
                                    <UserCircle size={21} />

                                    <span>
                                        {user?.name || "User"}
                                    </span>
                                </div>

                                <button
                                    className="logout-btn"
                                    onClick={handleLogout}
                                >
                                    <LogOut size={17} />
                                    Logout
                                </button>
                            </>

                        ) : (

                            <>
                                <Link
                                    to="/login"
                                    className="login-btn"
                                    onClick={closeMenu}
                                >
                                    Login
                                </Link>

                                <Link
                                    to="/register"
                                    className="register-btn"
                                    onClick={closeMenu}
                                >
                                    Get Started
                                </Link>
                            </>

                        )}

                    </div>

                </nav>

            </div>

        </header>
    );
}

export default Navbar;
