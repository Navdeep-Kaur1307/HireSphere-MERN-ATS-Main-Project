
import { useEffect, useState } from "react";
import {
    Users,
    BriefcaseBusiness,
    Building2,
    FileText,
    UserCheck,
    Clock,
    ArrowRight,
    RefreshCw,
    ShieldCheck
} from "lucide-react";

import { Link } from "react-router-dom";

import API from "../api/axios";
import Loader from "../components/Loader";

function AdminDashboard() {
    const [dashboard, setDashboard] = useState({
        stats: {},
        recentUsers: [],
        recentJobs: []
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch admin dashboard data
    const fetchDashboard = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/admin/dashboard");

            const data = response.data.dashboard || response.data;

            setDashboard({
                stats: data.stats || {},
                recentUsers: Array.isArray(data.recentUsers)
                    ? data.recentUsers
                    : [],
                recentJobs: Array.isArray(data.recentJobs)
                    ? data.recentJobs
                    : []
            });

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load admin dashboard."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboard();
    }, []);

    const stats = dashboard.stats;

    const statCards = [
        {
            title: "Total Users",
            value: stats.totalUsers ?? 0,
            description: "Registered platform users",
            icon: Users
        },
        {
            title: "Candidates",
            value: stats.totalCandidates ?? 0,
            description: "Job seekers",
            icon: UserCheck
        },
        {
            title: "Recruiters",
            value: stats.totalRecruiters ?? 0,
            description: "Hiring professionals",
            icon: ShieldCheck
        },
        {
            title: "Total Companies",
            value: stats.totalCompanies ?? 0,
            description: "Registered organizations",
            icon: Building2
        },
        {
            title: "Total Jobs",
            value: stats.totalJobs ?? 0,
            description: "All job postings",
            icon: BriefcaseBusiness
        },
        {
            title: "Applications",
            value: stats.totalApplications ?? 0,
            description: "Candidate applications",
            icon: FileText
        }
    ];

    if (loading) {
        return (
            <Loader
                message="Loading admin dashboard..."
                fullScreen
            />
        );
    }

    return (
        <div className="admin-dashboard page-container">

            {/* Header */}
            <div className="dashboard-welcome-section">
                <div>
                    <span className="page-eyebrow">
                        ADMIN WORKSPACE
                    </span>

                    <h1>Admin Dashboard</h1>

                    <p>
                        Monitor platform performance and manage HireSphere.
                    </p>
                </div>

                <button
                    type="button"
                    className="admin-refresh-btn"
                    onClick={fetchDashboard}
                >
                    <RefreshCw size={17} />
                    Refresh
                </button>
            </div>

            {/* Error */}
            {error && (
                <div className="dashboard-error" role="alert">
                    {error}
                </div>
            )}

            {/* Statistics */}
            <div className="admin-dashboard-stats">

                {statCards.map((item) => {
                    const Icon = item.icon;

                    return (
                        <div
                            className="admin-dashboard-stat-card"
                            key={item.title}
                        >
                            <div className="admin-dashboard-stat-icon">
                                <Icon size={23} />
                            </div>

                            <div className="admin-dashboard-stat-content">
                                <span>{item.title}</span>
                                <h2>{item.value}</h2>
                                <small>{item.description}</small>
                            </div>
                        </div>
                    );
                })}

            </div>

            {/* Platform Overview */}
            <section className="admin-overview-section">

                <div className="dashboard-section-heading">
                    <div>
                        <h2>Platform Overview</h2>
                        <p>Important platform activity at a glance</p>
                    </div>
                </div>

                <div className="admin-overview-grid">

                    <div className="admin-overview-card">
                        <div>
                            <span>Active Jobs</span>
                            <h3>{stats.activeJobs ?? 0}</h3>
                        </div>

                        <BriefcaseBusiness size={24} />
                    </div>

                    <div className="admin-overview-card">
                        <div>
                            <span>Pending Companies</span>
                            <h3>{stats.pendingCompanies ?? 0}</h3>
                        </div>

                        <Clock size={24} />
                    </div>

                    <div className="admin-overview-card">
                        <div>
                            <span>Pending Applications</span>
                            <h3>{stats.pendingApplications ?? 0}</h3>
                        </div>

                        <FileText size={24} />
                    </div>

                    <div className="admin-overview-card">
                        <div>
                            <span>Approved Companies</span>
                            <h3>{stats.approvedCompanies ?? 0}</h3>
                        </div>

                        <Building2 size={24} />
                    </div>

                </div>

            </section>

            {/* Management Shortcuts */}
            <section className="admin-management-section">

                <div className="dashboard-section-heading">
                    <div>
                        <h2>Platform Management</h2>
                        <p>Quick access to administrative controls</p>
                    </div>
                </div>

                <div className="admin-management-grid">

                    <Link to="/admin/users" className="admin-management-card">
                        <Users size={25} />
                        <div>
                            <h3>Manage Users</h3>
                            <p>View and manage user accounts</p>
                        </div>
                        <ArrowRight size={18} />
                    </Link>

                    <Link to="/admin/companies" className="admin-management-card">
                        <Building2 size={25} />
                        <div>
                            <h3>Manage Companies</h3>
                            <p>Review company registrations</p>
                        </div>
                        <ArrowRight size={18} />
                    </Link>

                    <Link to="/admin/jobs" className="admin-management-card">
                        <BriefcaseBusiness size={25} />
                        <div>
                            <h3>Manage Jobs</h3>
                            <p>Monitor job postings</p>
                        </div>
                        <ArrowRight size={18} />
                    </Link>

                </div>

            </section>

            {/* Recent Activity */}
            <div className="admin-dashboard-content-grid">

                {/* Recent Users */}
                <section className="dashboard-panel">

                    <div className="dashboard-panel-heading">
                        <div>
                            <h2>Recent Users</h2>
                            <p>Latest registered accounts</p>
                        </div>

                        <Link to="/admin/users">
                            View All <ArrowRight size={16} />
                        </Link>
                    </div>

                    {dashboard.recentUsers.length > 0 ? (
                        <div className="admin-recent-list">

                            {dashboard.recentUsers.map((user) => (
                                <div
                                    className="admin-recent-item"
                                    key={user._id}
                                >
                                    <div className="admin-user-avatar">
                                        {(user.name || "U")
                                            .charAt(0)
                                            .toUpperCase()}
                                    </div>

                                    <div className="admin-recent-info">
                                        <h4>{user.name || "Unknown User"}</h4>
                                        <p>{user.email || "No email"}</p>
                                    </div>

                                    <span className="admin-role-badge">
                                        {user.role || "User"}
                                    </span>
                                </div>
                            ))}

                        </div>
                    ) : (
                        <div className="dashboard-empty">
                            <Users size={34} />
                            <p>No recent users available.</p>
                        </div>
                    )}

                </section>

                {/* Recent Jobs */}
                <section className="dashboard-panel">

                    <div className="dashboard-panel-heading">
                        <div>
                            <h2>Recent Jobs</h2>
                            <p>Latest platform job postings</p>
                        </div>

                        <Link to="/admin/jobs">
                            View All <ArrowRight size={16} />
                        </Link>
                    </div>

                    {dashboard.recentJobs.length > 0 ? (
                        <div className="admin-recent-list">

                            {dashboard.recentJobs.map((job) => {
                                const company =
                                    typeof job.company === "object"
                                        ? job.company?.name
                                        : job.company;

                                return (
                                    <div
                                        className="admin-recent-item"
                                        key={job._id}
                                    >
                                        <div className="admin-user-avatar">
                                            <BriefcaseBusiness size={19} />
                                        </div>

                                        <div className="admin-recent-info">
                                            <h4>{job.title || "Untitled Job"}</h4>
                                            <p>{company || "Unknown Company"}</p>
                                        </div>

                                        <span className="admin-role-badge">
                                            {job.status || "Active"}
                                        </span>
                                    </div>
                                );
                            })}

                        </div>
                    ) : (
                        <div className="dashboard-empty">
                            <BriefcaseBusiness size={34} />
                            <p>No recent jobs available.</p>
                        </div>
                    )}

                </section>

            </div>

        </div>
    );
}

export default AdminDashboard;
