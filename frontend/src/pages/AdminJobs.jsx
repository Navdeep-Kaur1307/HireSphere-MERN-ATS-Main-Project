
import { useEffect, useState } from "react";
import {
    BriefcaseBusiness,
    Search,
    MapPin,
    Building2,
    CalendarDays,
    Eye,
    Trash2,
    CheckCircle,
    XCircle,
    RefreshCw
} from "lucide-react";

import API from "../api/axios";
import Loader from "../components/Loader";

function AdminJobs() {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [selectedJob, setSelectedJob] = useState(null);
    const [showDetails, setShowDetails] = useState(false);

    // Fetch all platform jobs
    const fetchJobs = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/admin/jobs");

            const jobList =
                response.data.jobs ||
                response.data.data ||
                [];

            setJobs(Array.isArray(jobList) ? jobList : []);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to fetch jobs."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchJobs();
    }, []);

    // Activate or deactivate a job
    const handleStatusChange = async (jobId, currentStatus) => {
        const newStatus =
            currentStatus === "active" ? "inactive" : "active";

        try {
            setError("");
            setSuccess("");

            const response = await API.patch(
                `/admin/jobs/${jobId}/status`,
                { status: newStatus }
            );

            setJobs((previous) =>
                previous.map((job) =>
                    job._id === jobId
                        ? {
                            ...job,
                            status: newStatus
                        }
                        : job
                )
            );

            setSuccess(
                response.data.message ||
                `Job ${newStatus} successfully.`
            );

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update job status."
            );
        }
    };

    // Delete a job
    const handleDelete = async (jobId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this job? This action cannot be undone."
        );

        if (!confirmed) return;

        try {
            setError("");
            setSuccess("");

            const response = await API.delete(
                `/admin/jobs/${jobId}`
            );

            setJobs((previous) =>
                previous.filter((job) => job._id !== jobId)
            );

            setSuccess(
                response.data.message ||
                "Job deleted successfully."
            );

            if (selectedJob?._id === jobId) {
                setSelectedJob(null);
                setShowDetails(false);
            }

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete job."
            );
        }
    };

    // Search and filter
    const filteredJobs = jobs.filter((job) => {
        const company =
            typeof job.company === "object"
                ? job.company?.name
                : job.company;

        const searchValue = search.toLowerCase();

        const matchesSearch =
            (job.title || "").toLowerCase().includes(searchValue) ||
            (company || "").toLowerCase().includes(searchValue) ||
            (job.location || "").toLowerCase().includes(searchValue);

        const matchesStatus =
            statusFilter === "all" ||
            (job.status || "active").toLowerCase() === statusFilter;

        return matchesSearch && matchesStatus;
    });

    // Statistics
    const totalJobs = jobs.length;

    const activeJobs = jobs.filter(
        (job) => (job.status || "active").toLowerCase() === "active"
    ).length;

    const inactiveJobs = jobs.filter(
        (job) => (job.status || "").toLowerCase() === "inactive"
    ).length;

    const closedJobs = jobs.filter(
        (job) => (job.status || "").toLowerCase() === "closed"
    ).length;

    if (loading) {
        return (
            <Loader
                message="Loading platform jobs..."
                fullScreen
            />
        );
    }

    return (
        <div className="admin-jobs-page page-container">

            {/* Page Heading */}
            <div className="admin-page-heading">
                <div>
                    <span className="page-eyebrow">
                        ADMIN CONTROL PANEL
                    </span>

                    <h1>Job Management</h1>

                    <p>
                        Monitor and manage all job postings across HireSphere.
                    </p>
                </div>

                <button
                    type="button"
                    className="admin-refresh-btn"
                    onClick={fetchJobs}
                >
                    <RefreshCw size={17} />
                    Refresh
                </button>
            </div>

            {/* Messages */}
            {error && (
                <div className="dashboard-error" role="alert">
                    {error}
                </div>
            )}

            {success && (
                <div className="dashboard-success" role="status">
                    {success}
                </div>
            )}

            {/* Statistics */}
            <div className="admin-stats-grid">

                <div className="admin-stat-card">
                    <div className="admin-stat-icon">
                        <BriefcaseBusiness size={23} />
                    </div>

                    <div>
                        <span>Total Jobs</span>
                        <h3>{totalJobs}</h3>
                    </div>
                </div>

                <div className="admin-stat-card">
                    <div className="admin-stat-icon">
                        <CheckCircle size={23} />
                    </div>

                    <div>
                        <span>Active Jobs</span>
                        <h3>{activeJobs}</h3>
                    </div>
                </div>

                <div className="admin-stat-card">
                    <div className="admin-stat-icon">
                        <XCircle size={23} />
                    </div>

                    <div>
                        <span>Inactive Jobs</span>
                        <h3>{inactiveJobs}</h3>
                    </div>
                </div>

                <div className="admin-stat-card">
                    <div className="admin-stat-icon">
                        <CalendarDays size={23} />
                    </div>

                    <div>
                        <span>Closed Jobs</span>
                        <h3>{closedJobs}</h3>
                    </div>
                </div>

            </div>

            {/* Search and Filters */}
            <div className="admin-jobs-toolbar">

                <div className="admin-search-box">
                    <Search size={19} />

                    <input
                        type="text"
                        placeholder="Search by job, company or location..."
                        value={search}
                        onChange={(event) =>
                            setSearch(event.target.value)
                        }
                    />
                </div>

                <select
                    value={statusFilter}
                    onChange={(event) =>
                        setStatusFilter(event.target.value)
                    }
                >
                    <option value="all">All Jobs</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="closed">Closed</option>
                </select>

            </div>

            {/* Jobs Table */}
            <div className="admin-table-container">

                <div className="admin-table-heading">
                    <div>
                        <h2>All Job Postings</h2>
                        <p>
                            Showing {filteredJobs.length} of {totalJobs} jobs
                        </p>
                    </div>
                </div>

                {filteredJobs.length > 0 ? (
                    <div className="admin-table-scroll">

                        <table className="admin-table">

                            <thead>
                                <tr>
                                    <th>Job Details</th>
                                    <th>Company</th>
                                    <th>Location</th>
                                    <th>Job Type</th>
                                    <th>Status</th>
                                    <th>Posted Date</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredJobs.map((job) => {
                                    const company =
                                        typeof job.company === "object"
                                            ? job.company?.name
                                            : job.company;

                                    const status =
                                        (job.status || "active").toLowerCase();

                                    return (
                                        <tr key={job._id}>

                                            <td>
                                                <div className="admin-job-title">
                                                    <BriefcaseBusiness size={18} />

                                                    <div>
                                                        <strong>
                                                            {job.title}
                                                        </strong>

                                                        <small>
                                                            {job.experience || "Not specified"}
                                                        </small>
                                                    </div>
                                                </div>
                                            </td>

                                            <td>
                                                <span className="admin-company-name">
                                                    <Building2 size={16} />
                                                    {company || "N/A"}
                                                </span>
                                            </td>

                                            <td>
                                                <span className="admin-location">
                                                    <MapPin size={15} />
                                                    {job.location || "N/A"}
                                                </span>
                                            </td>

                                            <td>
                                                {job.jobType || "N/A"}
                                            </td>

                                            <td>
                                                <span
                                                    className={`admin-status-badge admin-status-${status}`}
                                                >
                                                    {status}
                                                </span>
                                            </td>

                                            <td>
                                                {job.createdAt
                                                    ? new Date(
                                                        job.createdAt
                                                    ).toLocaleDateString()
                                                    : "N/A"}
                                            </td>

                                            <td>
                                                <div className="admin-action-buttons">

                                                    <button
                                                        type="button"
                                                        title="View Details"
                                                        onClick={() => {
                                                            setSelectedJob(job);
                                                            setShowDetails(true);
                                                        }}
                                                    >
                                                        <Eye size={17} />
                                                    </button>

                                                    <button
                                                        type="button"
                                                        title={
                                                            status === "active"
                                                                ? "Deactivate Job"
                                                                : "Activate Job"
                                                        }
                                                        onClick={() =>
                                                            handleStatusChange(
                                                                job._id,
                                                                status
                                                            )
                                                        }
                                                    >
                                                        {status === "active" ? (
                                                            <XCircle size={17} />
                                                        ) : (
                                                            <CheckCircle size={17} />
                                                        )}
                                                    </button>

                                                    <button
                                                        type="button"
                                                        title="Delete Job"
                                                        className="admin-delete-btn"
                                                        onClick={() =>
                                                            handleDelete(job._id)
                                                        }
                                                    >
                                                        <Trash2 size={17} />
                                                    </button>

                                                </div>
                                            </td>

                                        </tr>
                                    );
                                })}
                            </tbody>

                        </table>

                    </div>
                ) : (
                    <div className="admin-empty-state">
                        <BriefcaseBusiness size={42} />
                        <h3>No jobs found</h3>
                        <p>
                            Try changing your search or status filter.
                        </p>
                    </div>
                )}

            </div>

            {/* Job Details Modal */}
            {showDetails && selectedJob && (
                <div className="admin-modal-overlay">

                    <div className="admin-details-modal">

                        <div className="admin-modal-heading">
                            <div>
                                <h2>Job Details</h2>
                                <p>Complete job posting information</p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setShowDetails(false)}
                                aria-label="Close details"
                            >
                                ×
                            </button>
                        </div>

                        <div className="admin-job-details">

                            <h3>{selectedJob.title}</h3>

                            <p>
                                <Building2 size={17} />
                                {typeof selectedJob.company === "object"
                                    ? selectedJob.company?.name
                                    : selectedJob.company || "N/A"}
                            </p>

                            <p>
                                <MapPin size={17} />
                                {selectedJob.location || "N/A"}
                            </p>

                            <p>
                                <BriefcaseBusiness size={17} />
                                {selectedJob.jobType || "N/A"}
                            </p>

                            <div className="admin-detail-section">
                                <h4>Description</h4>
                                <p>
                                    {selectedJob.description ||
                                        "No description provided."}
                                </p>
                            </div>

                            <div className="admin-detail-section">
                                <h4>Requirements</h4>
                                <p>
                                    {Array.isArray(selectedJob.requirements)
                                        ? selectedJob.requirements.join(", ")
                                        : selectedJob.requirements ||
                                            "No requirements provided."}
                                </p>
                            </div>

                            <div className="admin-detail-section">
                                <h4>Skills</h4>
                                <p>
                                    {Array.isArray(selectedJob.skills)
                                        ? selectedJob.skills.join(", ")
                                        : selectedJob.skills || "Not specified"}
                                </p>
                            </div>

                            <div className="admin-detail-section">
                                <h4>Salary</h4>
                                <p>
                                    {selectedJob.salary
                                        ? typeof selectedJob.salary === "object"
                                            ? `${selectedJob.salary.currency || ""} ${selectedJob.salary.min ?? ""} - ${selectedJob.salary.max ?? ""}`
                                            : selectedJob.salary
                                        : "Not disclosed"}
                                </p>
                            </div>

                        </div>

                    </div>

                </div>
            )}

        </div>
    );
}

export default AdminJobs;
