
import { useEffect, useState } from "react";
import {
    BriefcaseBusiness,
    Users,
    CalendarDays,
    CheckCircle,
    Plus,
    ArrowRight,
    Clock,
    MapPin,
    Building2,
    Eye,
    RefreshCw
} from "lucide-react";

import { Link } from "react-router-dom";

import API from "../api/axios";
import Loader from "../components/Loader";

function RecruiterDashboard() {
    const [dashboard, setDashboard] = useState({
        jobs: [],
        applications: [],
        interviews: []
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch recruiter dashboard data
    const fetchDashboard = async () => {
        try {
            setLoading(true);
            setError("");

            const [
                jobsResponse,
                applicationsResponse,
                interviewsResponse
            ] = await Promise.all([
                API.get("/jobs/recruiter/my-jobs"),
                API.get("/applications/recruiter"),
                API.get("/interviews/recruiter")
            ]);

            const jobs =
                jobsResponse.data.jobs ||
                jobsResponse.data.data ||
                [];

            const applications =
                applicationsResponse.data.applications ||
                applicationsResponse.data.data ||
                [];

            const interviews =
                interviewsResponse.data.interviews ||
                interviewsResponse.data.data ||
                [];

            setDashboard({
                jobs: Array.isArray(jobs) ? jobs : [],
                applications: Array.isArray(applications)
                    ? applications
                    : [],
                interviews: Array.isArray(interviews)
                    ? interviews
                    : []
            });

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load recruiter dashboard."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboard();
    }, []);

    const { jobs, applications, interviews } = dashboard;

    // Calculate statistics
    const activeJobs = jobs.filter(
        (job) => (job.status || "active").toLowerCase() === "active"
    ).length;

    const pendingApplications = applications.filter(
        (application) =>
            (application.status || "pending").toLowerCase() === "pending"
    ).length;

    const shortlistedApplications = applications.filter(
        (application) =>
            (application.status || "").toLowerCase() === "shortlisted"
    ).length;

    const upcomingInterviews = interviews.filter((interview) => {
        const date = new Date(
            interview.scheduledAt || interview.date
        );

        return (
            !Number.isNaN(date.getTime()) &&
            date > new Date() &&
            (interview.status || "scheduled").toLowerCase() === "scheduled"
        );
    });

    // Recent applications
    const recentApplications = [...applications]
        .sort(
            (a, b) =>
                new Date(b.createdAt || 0) -
                new Date(a.createdAt || 0)
        )
        .slice(0, 5);

    // Recent jobs
    const recentJobs = [...jobs]
        .sort(
            (a, b) =>
                new Date(b.createdAt || 0) -
                new Date(a.createdAt || 0)
        )
        .slice(0, 5);

    const getStatusClass = (status) => {
        const value = (status || "pending").toLowerCase();

        if (value === "shortlisted") return "status-active";
        if (value === "rejected") return "status-rejected";
        if (value === "accepted") return "status-completed";

        return "status-pending";
    };

    if (loading) {
        return (
            <Loader
                message="Loading recruiter dashboard..."
                fullScreen
            />
        );
    }

    return (
        <div className="recruiter-dashboard page-container">

            {/* Dashboard Header */}
            <div className="dashboard-welcome-section">

                <div>
                    <span className="page-eyebrow">
                        RECRUITER WORKSPACE
                    </span>

                    <h1>Recruiter Dashboard</h1>

                    <p>
                        Manage your job postings, applications and interviews
                        from one place.
                    </p>
                </div>

                <div className="dashboard-header-actions">

                    <button
                        type="button"
                        className="admin-refresh-btn"
                        onClick={fetchDashboard}
                    >
                        <RefreshCw size={17} />
                        Refresh
                    </button>

                    <Link
                        to="/post-job"
                        className="dashboard-primary-btn"
                    >
                        <Plus size={18} />
                        Post a Job
                    </Link>

                </div>

            </div>

            {/* Error */}
            {error && (
                <div className="dashboard-error" role="alert">
                    {error}
                </div>
            )}

            {/* Statistics */}
            <div className="dashboard-stats-grid">

                <div className="dashboard-stat-card">
                    <div className="dashboard-stat-icon">
                        <BriefcaseBusiness size={24} />
                    </div>

                    <div>
                        <span>Total Jobs</span>
                        <h3>{jobs.length}</h3>
                        <small>{activeJobs} currently active</small>
                    </div>
                </div>

                <div className="dashboard-stat-card">
                    <div className="dashboard-stat-icon">
                        <Users size={24} />
                    </div>

                    <div>
                        <span>Total Applications</span>
                        <h3>{applications.length}</h3>
                        <small>{pendingApplications} awaiting review</small>
                    </div>
                </div>

                <div className="dashboard-stat-card">
                    <div className="dashboard-stat-icon">
                        <CheckCircle size={24} />
                    </div>

                    <div>
                        <span>Shortlisted</span>
                        <h3>{shortlistedApplications}</h3>
                        <small>Selected candidates</small>
                    </div>
                </div>

                <div className="dashboard-stat-card">
                    <div className="dashboard-stat-icon">
                        <CalendarDays size={24} />
                    </div>

                    <div>
                        <span>Upcoming Interviews</span>
                        <h3>{upcomingInterviews.length}</h3>
                        <small>Scheduled interviews</small>
                    </div>
                </div>

            </div>

            {/* Quick Actions */}
            <section className="dashboard-section">

                <div className="dashboard-section-heading">
                    <div>
                        <h2>Quick Actions</h2>
                        <p>Manage your recruitment workflow</p>
                    </div>
                </div>

                <div className="recruiter-quick-actions">

                    <Link to="/post-job" className="recruiter-quick-card">
                        <Plus size={23} />
                        <div>
                            <h3>Post New Job</h3>
                            <p>Create a new job opening</p>
                        </div>
                        <ArrowRight size={18} />
                    </Link>

                    <Link to="/manage-jobs" className="recruiter-quick-card">
                        <BriefcaseBusiness size={23} />
                        <div>
                            <h3>Manage Jobs</h3>
                            <p>Update your job postings</p>
                        </div>
                        <ArrowRight size={18} />
                    </Link>

                    <Link to="/applicants" className="recruiter-quick-card">
                        <Users size={23} />
                        <div>
                            <h3>View Applicants</h3>
                            <p>Review candidate applications</p>
                        </div>
                        <ArrowRight size={18} />
                    </Link>

                    <Link to="/interviews" className="recruiter-quick-card">
                        <CalendarDays size={23} />
                        <div>
                            <h3>Interviews</h3>
                            <p>Schedule and manage interviews</p>
                        </div>
                        <ArrowRight size={18} />
                    </Link>

                </div>

            </section>

            {/* Recent Activity */}
            <div className="recruiter-dashboard-grid">

                {/* Recent Applications */}
                <section className="dashboard-panel">

                    <div className="dashboard-panel-heading">
                        <div>
                            <h2>Recent Applications</h2>
                            <p>Latest candidate applications</p>
                        </div>

                        <Link to="/applicants">
                            View All <ArrowRight size={16} />
                        </Link>
                    </div>

                    {recentApplications.length > 0 ? (
                        <div className="recruiter-activity-list">

                            {recentApplications.map((application) => {
                                const candidate =
                                    application.candidate ||
                                    application.user ||
                                    {};

                                const job = application.job || {};

                                return (
                                    <div
                                        className="recruiter-activity-item"
                                        key={application._id}
                                    >

                                        <div className="activity-avatar">
                                            {(candidate.name || "C")
                                                .charAt(0)
                                                .toUpperCase()}
                                        </div>

                                        <div className="activity-content">
                                            <h4>
                                                {candidate.name || "Candidate"}
                                            </h4>

                                            <p>
                                                Applied for{" "}
                                                {job.title || "a job"}
                                            </p>

                                            <small>
                                                {application.createdAt
                                                    ? new Date(
                                                        application.createdAt
                                                    ).toLocaleDateString()
                                                    : "Date unavailable"}
                                            </small>
                                        </div>

                                        <span
                                            className={`application-status ${getStatusClass(application.status)}`}
                                        >
                                            {application.status || "Pending"}
                                        </span>

                                    </div>
                                );
                            })}

                        </div>
                    ) : (
                        <div className="dashboard-empty">
                            <Users size={35} />
                            <p>No applications received yet.</p>
                        </div>
                    )}

                </section>

                {/* Recent Jobs */}
                <section className="dashboard-panel">

                    <div className="dashboard-panel-heading">
                        <div>
                            <h2>Recent Jobs</h2>
                            <p>Your latest job postings</p>
                        </div>

                        <Link to="/manage-jobs">
                            View All <ArrowRight size={16} />
                        </Link>
                    </div>

                    {recentJobs.length > 0 ? (
                        <div className="recruiter-job-list">

                            {recentJobs.map((job) => {
                                const company =
                                    typeof job.company === "object"
                                        ? job.company?.name
                                        : job.company;

                                return (
                                    <div
                                        className="recruiter-job-item"
                                        key={job._id}
                                    >

                                        <div className="recruiter-job-icon">
                                            <Building2 size={21} />
                                        </div>

                                        <div className="recruiter-job-content">
                                            <h4>{job.title}</h4>

                                            <p>
                                                {company || "Your Company"}
                                            </p>

                                            <small>
                                                <MapPin size={13} />
                                                {job.location || "Location not specified"}
                                            </small>
                                        </div>

                                        <span
                                            className={`application-status ${
                                                (job.status || "active").toLowerCase() === "active"
                                                    ? "status-active"
                                                    : "status-pending"
                                            }`}
                                        >
                                            {job.status || "Active"}
                                        </span>

                                    </div>
                                );
                            })}

                        </div>
                    ) : (
                        <div className="dashboard-empty">
                            <BriefcaseBusiness size={35} />
                            <p>You haven't posted any jobs yet.</p>

                            <Link to="/post-job">
                                Post your first job
                            </Link>
                        </div>
                    )}

                </section>

            </div>

            {/* Upcoming Interviews */}
            <section className="dashboard-panel upcoming-interviews-panel">

                <div className="dashboard-panel-heading">
                    <div>
                        <h2>Upcoming Interviews</h2>
                        <p>Your next scheduled candidate interviews</p>
                    </div>

                    <Link to="/interviews">
                        View All <ArrowRight size={16} />
                    </Link>
                </div>

                {upcomingInterviews.length > 0 ? (
                    <div className="upcoming-interviews-list">

                        {upcomingInterviews
                            .sort(
                                (a, b) =>
                                    new Date(a.scheduledAt || a.date) -
                                    new Date(b.scheduledAt || b.date)
                            )
                            .slice(0, 5)
                            .map((interview) => {
                                const candidate =
                                    interview.candidate ||
                                    interview.application?.candidate ||
                                    {};

                                const job =
                                    interview.job ||
                                    interview.application?.job ||
                                    {};

                                const date =
                                    interview.scheduledAt || interview.date;

                                return (
                                    <div
                                        className="upcoming-interview-item"
                                        key={interview._id}
                                    >

                                        <div className="upcoming-interview-icon">
                                            <CalendarDays size={22} />
                                        </div>

                                        <div className="upcoming-interview-info">
                                            <h4>
                                                {candidate.name || "Candidate"}
                                            </h4>

                                            <p>
                                                {job.title || "Job position"}
                                            </p>
                                        </div>

                                        <div className="upcoming-interview-date">
                                            <span>
                                                {new Date(date).toLocaleDateString()}
                                            </span>

                                            <small>
                                                <Clock size={13} />
                                                {new Date(date).toLocaleTimeString(
                                                    [],
                                                    {
                                                        hour: "2-digit",
                                                        minute: "2-digit"
                                                    }
                                                )}
                                            </small>
                                        </div>

                                    </div>
                                );
                            })}

                    </div>
                ) : (
                    <div className="dashboard-empty">
                        <CalendarDays size={35} />
                        <p>No upcoming interviews scheduled.</p>
                    </div>
                )}

            </section>

        </div>
    );
}

export default RecruiterDashboard;
