
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Briefcase, FileText, Bookmark, CalendarDays } from "lucide-react";
import API from "../api/axios";
import Loader from "../components/Loader";
import { useAuth } from "../context/AuthContext";

function CandidateDashboard() {
    const { user } = useAuth();

    const [dashboard, setDashboard] = useState({
        applications: [],
        interviews: [],
        savedJobs: []
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                const [applicationsRes, interviewsRes, savedJobsRes] =
                    await Promise.all([
                        API.get("/applications/my-applications"),
                        API.get("/interviews/candidate"),
                        API.get("/users/saved-jobs")
                    ]);

                setDashboard({
                    applications: applicationsRes.data.applications || [],
                    interviews: interviewsRes.data.interviews || [],
                    savedJobs: savedJobsRes.data.savedJobs || []
                });
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load dashboard data."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchDashboard();
    }, []);

    if (loading) return <Loader message="Loading your dashboard..." />;

    const stats = [
        {
            title: "Applications",
            value: dashboard.applications.length,
            icon: <FileText />,
            link: "/my-applications"
        },
        {
            title: "Saved Jobs",
            value: dashboard.savedJobs.length,
            icon: <Bookmark />,
            link: "/saved-jobs"
        },
        {
            title: "Interviews",
            value: dashboard.interviews.length,
            icon: <CalendarDays />,
            link: "/my-interviews"
        }
    ];

    return (
        <div className="candidate-dashboard page-container">
            <div className="dashboard-welcome">
                <div>
                    <h1>Welcome, {user?.name || "Candidate"}!</h1>
                    <p>Manage your job search and track your career progress.</p>
                </div>

                <Link to="/jobs" className="primary-btn">
                    <Briefcase size={18} /> Explore Jobs
                </Link>
            </div>

            {error && <p className="error-message">{error}</p>}

            <div className="dashboard-stats">
                {stats.map((stat) => (
                    <Link to={stat.link} className="stat-card" key={stat.title}>
                        <div className="stat-icon">{stat.icon}</div>
                        <div>
                            <h2>{stat.value}</h2>
                            <p>{stat.title}</p>
                        </div>
                    </Link>
                ))}
            </div>

            <section className="dashboard-section">
                <div className="section-heading">
                    <h2>Recent Applications</h2>
                    <Link to="/my-applications">View All</Link>
                </div>

                {dashboard.applications.length === 0 ? (
                    <p className="empty-state">
                        You haven't applied for any jobs yet.
                    </p>
                ) : (
                    <div className="dashboard-list">
                        {dashboard.applications.slice(0, 5).map((application) => (
                            <div className="dashboard-list-item" key={application._id}>
                                <div>
                                    <h3>{application.job?.title || "Job"}</h3>
                                    <p>
                                        {application.job?.company?.name ||
                                            application.job?.company ||
                                            "Company"}
                                    </p>
                                </div>
                                <span className="status-badge">
                                    {application.status || "Pending"}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}

export default CandidateDashboard;
