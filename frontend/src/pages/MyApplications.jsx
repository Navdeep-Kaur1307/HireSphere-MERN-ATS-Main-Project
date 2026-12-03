
import { useEffect, useMemo, useState } from "react";
import {
    BriefcaseBusiness,
    Search,
    CalendarDays,
    FileText,
    MapPin
} from "lucide-react";
import { Link } from "react-router-dom";

import API from "../api/axios";
import Loader from "../components/Loader";

function MyApplications() {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    // Fetch candidate applications
    useEffect(() => {
        const fetchApplications = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await API.get(
                    "/applications/my-applications"
                );

                const data =
                    response.data.applications ||
                    response.data.data ||
                    [];

                setApplications(Array.isArray(data) ? data : []);

            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load your applications."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchApplications();
    }, []);

    // Format application date
    const formatDate = (date) => {
        if (!date) return "Date unavailable";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    };

    // Status styling
    const getStatusClass = (status) => {
        const normalizedStatus = status?.toLowerCase();

        const statusClasses = {
            pending: "status-pending",
            shortlisted: "status-shortlisted",
            selected: "status-selected",
            rejected: "status-rejected",
            interview: "status-interview",
            accepted: "status-selected"
        };

        return statusClasses[normalizedStatus] || "status-default";
    };

    // Filter applications
    const filteredApplications = useMemo(() => {
        return applications.filter((application) => {
            const jobTitle =
                application.job?.title || "";

            const companyName =
                application.company?.companyName ||
                application.job?.company?.name ||
                "";

            const matchesSearch =
                jobTitle.toLowerCase().includes(search.toLowerCase()) ||
                companyName.toLowerCase().includes(search.toLowerCase());

            const matchesStatus =
                statusFilter === "all" ||
                application.status?.toLowerCase() === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [applications, search, statusFilter]);

    const statusOptions = [
        { label: "All Applications", value: "all" },
        { label: "Pending", value: "pending" },
        { label: "Shortlisted", value: "shortlisted" },
        { label: "Interview", value: "interview" },
        { label: "Selected", value: "selected" },
        { label: "Rejected", value: "rejected" }
    ];

    if (loading) {
        return (
            <Loader
                message="Loading your applications..."
                fullScreen
            />
        );
    }

    return (
        <div className="my-applications-page page-container">

            {/* Page Heading */}
            <div className="applications-page-heading">
                <div>
                    <span className="page-eyebrow">
                        YOUR CAREER JOURNEY
                    </span>

                    <h1>My Applications</h1>

                    <p>
                        Track your applications and stay updated
                        on your hiring progress.
                    </p>
                </div>

                <div className="applications-heading-icon">
                    <FileText size={36} />
                </div>
            </div>

            {/* Statistics */}
            <div className="applications-summary">
                <div className="application-summary-card">
                    <BriefcaseBusiness size={22} />
                    <div>
                        <span>Total Applications</span>
                        <h2>{applications.length}</h2>
                    </div>
                </div>

                <div className="application-summary-card">
                    <CalendarDays size={22} />
                    <div>
                        <span>Pending</span>
                        <h2>
                            {applications.filter(
                                (item) =>
                                    item.status?.toLowerCase() === "pending"
                            ).length}
                        </h2>
                    </div>
                </div>

                <div className="application-summary-card">
                    <FileText size={22} />
                    <div>
                        <span>Shortlisted</span>
                        <h2>
                            {applications.filter(
                                (item) =>
                                    item.status?.toLowerCase() === "shortlisted"
                            ).length}
                        </h2>
                    </div>
                </div>
            </div>

            {/* Error Message */}
            {error && (
                <div className="dashboard-error" role="alert">
                    {error}
                </div>
            )}

            {/* Search and Filters */}
            <div className="applications-toolbar">

                <div className="applications-search">
                    <Search size={19} />

                    <input
                        type="text"
                        placeholder="Search by job or company..."
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                    />
                </div>

                <select
                    value={statusFilter}
                    onChange={(event) =>
                        setStatusFilter(event.target.value)
                    }
                    aria-label="Filter applications by status"
                >
                    {statusOptions.map((option) => (
                        <option
                            key={option.value}
                            value={option.value}
                        >
                            {option.label}
                        </option>
                    ))}
                </select>

            </div>

            {/* Applications List */}
            <div className="applications-list">

                {filteredApplications.length === 0 ? (
                    <div className="applications-empty">
                        <BriefcaseBusiness size={42} />

                        <h3>
                            {applications.length === 0
                                ? "No Applications Yet"
                                : "No Matching Applications"}
                        </h3>

                        <p>
                            {applications.length === 0
                                ? "Start exploring jobs and submit your first application."
                                : "Try changing your search or status filter."}
                        </p>

                        {applications.length === 0 && (
                            <Link to="/jobs">
                                Explore Jobs
                            </Link>
                        )}
                    </div>
                ) : (
                    filteredApplications.map((application) => {
                        const job = application.job || {};

                        const companyName =
                            application.company?.companyName ||
                            job.company?.name ||
                            (typeof job.company === "string"
                                ? job.company
                                : "Company");

                        return (
                            <div
                                className="my-application-card"
                                key={application._id}
                            >
                                <div className="application-card-main">

                                    <div className="application-card-icon">
                                        <BriefcaseBusiness size={24} />
                                    </div>

                                    <div className="application-card-info">
                                        <h3>
                                            {job.title || "Job Title Unavailable"}
                                        </h3>

                                        <p>{companyName}</p>

                                        <div className="application-card-meta">
                                            <span>
                                                <MapPin size={15} />
                                                {job.location || "Location unavailable"}
                                            </span>

                                            <span>
                                                <CalendarDays size={15} />
                                                Applied: {formatDate(
                                                    application.appliedAt ||
                                                    application.createdAt
                                                )}
                                            </span>
                                        </div>
                                    </div>

                                </div>

                                <div className="application-card-actions">

                                    <span
                                        className={`application-status ${getStatusClass(
                                            application.status
                                        )}`}
                                    >
                                        {application.status || "Pending"}
                                    </span>

                                    {job._id && (
                                        <Link
                                            to={`/jobs/${job._id}`}
                                            className="application-view-btn"
                                        >
                                            View Job
                                        </Link>
                                    )}

                                </div>
                            </div>
                        );
                    })
                )}

            </div>

        </div>
    );
}

export default MyApplications;
