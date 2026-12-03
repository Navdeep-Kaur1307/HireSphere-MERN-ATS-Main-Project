
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    BriefcaseBusiness,
    Search,
    MapPin,
    CalendarDays,
    Edit,
    Trash2,
    Eye,
    Power,
    Plus,
    X,
    Save
} from "lucide-react";

import API from "../api/axios";
import Loader from "../components/Loader";

function ManageJobs() {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    const [selectedJob, setSelectedJob] = useState(null);
    const [editData, setEditData] = useState({
        title: "",
        location: "",
        description: "",
        experience: "",
        jobType: ""
    });

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Fetch recruiter jobs
    const fetchJobs = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/jobs/recruiter/my-jobs");

            const jobList =
                response.data.jobs ||
                response.data.data ||
                [];

            setJobs(Array.isArray(jobList) ? jobList : []);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load your jobs."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchJobs();
    }, []);

    // Open edit modal
    const handleEdit = (job) => {
        setSelectedJob(job);

        setEditData({
            title: job.title || "",
            location: job.location || "",
            description: job.description || "",
            experience: job.experience || "",
            jobType: job.jobType || "Full-time"
        });

        setError("");
        setSuccess("");
    };

    // Handle edit form changes
    const handleEditChange = (event) => {
        const { name, value } = event.target;

        setEditData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // Update job
    const handleUpdate = async (event) => {
        event.preventDefault();

        if (!selectedJob) return;

        try {
            setSaving(true);
            setError("");

            const response = await API.put(
                `/jobs/${selectedJob._id}`,
                editData
            );

            const updatedJob =
                response.data.job ||
                response.data.data;

            setJobs((previous) =>
                previous.map((job) =>
                    job._id === selectedJob._id
                        ? { ...job, ...(updatedJob || editData) }
                        : job
                )
            );

            setSelectedJob(null);

            setSuccess(
                response.data.message ||
                "Job updated successfully."
            );

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update job."
            );
        } finally {
            setSaving(false);
        }
    };

    // Change job status
    const handleToggleStatus = async (job) => {
        const currentStatus = job.status || "active";

        const newStatus =
            currentStatus.toLowerCase() === "active"
                ? "closed"
                : "active";

        try {
            setError("");
            setSuccess("");

            await API.patch(`/jobs/${job._id}/status`, {
                status: newStatus
            });

            setJobs((previous) =>
                previous.map((item) =>
                    item._id === job._id
                        ? { ...item, status: newStatus }
                        : item
                )
            );

            setSuccess(
                `Job ${newStatus === "active" ? "activated" : "closed"} successfully.`
            );

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update job status."
            );
        }
    };

    // Delete job
    const handleDelete = async (jobId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this job?"
        );

        if (!confirmed) return;

        try {
            setError("");
            setSuccess("");

            const response = await API.delete(`/jobs/${jobId}`);

            setJobs((previous) =>
                previous.filter((job) => job._id !== jobId)
            );

            setSuccess(
                response.data.message ||
                "Job deleted successfully."
            );

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete job."
            );
        }
    };

    // Filter jobs
    const filteredJobs = jobs.filter((job) => {
        const searchValue = search.toLowerCase();

        const matchesSearch =
            (job.title || "").toLowerCase().includes(searchValue) ||
            (job.location || "").toLowerCase().includes(searchValue);

        const status = (job.status || "active").toLowerCase();

        const matchesStatus =
            statusFilter === "all" ||
            status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    const getStatusClass = (status) => {
        return (status || "active").toLowerCase() === "active"
            ? "status-active"
            : "status-closed";
    };

    if (loading) {
        return (
            <Loader
                message="Loading your jobs..."
                fullScreen
            />
        );
    }

    return (
        <div className="manage-jobs-page page-container">

            {/* Header */}
            <div className="manage-jobs-heading">
                <div>
                    <span className="page-eyebrow">
                        RECRUITER WORKSPACE
                    </span>

                    <h1>Manage Jobs</h1>

                    <p>
                        Manage your job postings and track their status.
                    </p>
                </div>

                <Link to="/post-job" className="manage-add-job-btn">
                    <Plus size={18} />
                    Post New Job
                </Link>
            </div>

            {/* Statistics */}
            <div className="manage-jobs-stats">

                <div className="manage-stat-card">
                    <BriefcaseBusiness size={22} />
                    <div>
                        <span>Total Jobs</span>
                        <h3>{jobs.length}</h3>
                    </div>
                </div>

                <div className="manage-stat-card">
                    <Power size={22} />
                    <div>
                        <span>Active Jobs</span>
                        <h3>
                            {jobs.filter(
                                (job) =>
                                    (job.status || "active").toLowerCase() === "active"
                            ).length}
                        </h3>
                    </div>
                </div>

                <div className="manage-stat-card">
                    <Eye size={22} />
                    <div>
                        <span>Closed Jobs</span>
                        <h3>
                            {jobs.filter(
                                (job) =>
                                    (job.status || "").toLowerCase() === "closed"
                            ).length}
                        </h3>
                    </div>
                </div>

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

            {/* Search and Filters */}
            <div className="manage-jobs-toolbar">

                <div className="manage-jobs-search">
                    <Search size={19} />

                    <input
                        type="text"
                        placeholder="Search by job title or location..."
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                    />
                </div>

                <select
                    value={statusFilter}
                    onChange={(event) => setStatusFilter(event.target.value)}
                >
                    <option value="all">All Jobs</option>
                    <option value="active">Active</option>
                    <option value="closed">Closed</option>
                </select>

            </div>

            {/* Jobs List */}
            <div className="manage-jobs-list">

                {filteredJobs.length > 0 ? (
                    filteredJobs.map((job) => (

                        <div className="manage-job-card" key={job._id}>

                            <div className="manage-job-main">

                                <div className="manage-job-icon">
                                    <BriefcaseBusiness size={25} />
                                </div>

                                <div className="manage-job-info">
                                    <h3>{job.title}</h3>

                                    <p>
                                        {job.company?.name ||
                                            job.company ||
                                            "Company"}
                                    </p>

                                    <div className="manage-job-meta">
                                        <span>
                                            <MapPin size={15} />
                                            {job.location || "Location not specified"}
                                        </span>

                                        <span>
                                            <CalendarDays size={15} />
                                            {job.createdAt
                                                ? new Date(job.createdAt).toLocaleDateString()
                                                : "Date unavailable"}
                                        </span>
                                    </div>
                                </div>

                                <span
                                    className={`manage-job-status ${getStatusClass(job.status)}`}
                                >
                                    {job.status || "Active"}
                                </span>

                            </div>

                            <div className="manage-job-actions">

                                <Link
                                    to={`/jobs/${job._id}`}
                                    className="manage-action-btn"
                                    title="View job"
                                >
                                    <Eye size={17} />
                                    View
                                </Link>

                                <button
                                    type="button"
                                    className="manage-action-btn"
                                    onClick={() => handleEdit(job)}
                                >
                                    <Edit size={17} />
                                    Edit
                                </button>

                                <button
                                    type="button"
                                    className="manage-action-btn"
                                    onClick={() => handleToggleStatus(job)}
                                >
                                    <Power size={17} />
                                    {(job.status || "active").toLowerCase() === "active"
                                        ? "Close"
                                        : "Activate"}
                                </button>

                                <button
                                    type="button"
                                    className="manage-action-btn manage-delete-btn"
                                    onClick={() => handleDelete(job._id)}
                                >
                                    <Trash2 size={17} />
                                    Delete
                                </button>

                            </div>

                        </div>

                    ))
                ) : (
                    <div className="manage-jobs-empty">
                        <BriefcaseBusiness size={45} />

                        <h3>No jobs found</h3>

                        <p>
                            {search || statusFilter !== "all"
                                ? "Try changing your search or filter."
                                : "You have not posted any jobs yet."}
                        </p>

                        <Link to="/post-job">
                            Post Your First Job
                        </Link>
                    </div>
                )}

            </div>

            {/* Edit Job Modal */}
            {selectedJob && (
                <div className="manage-modal-overlay">

                    <div className="manage-modal">

                        <div className="manage-modal-heading">
                            <div>
                                <h2>Edit Job</h2>
                                <p>Update your job information.</p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setSelectedJob(null)}
                                aria-label="Close edit modal"
                            >
                                <X size={22} />
                            </button>
                        </div>

                        <form onSubmit={handleUpdate}>

                            <div className="form-group">
                                <label htmlFor="edit-title">Job Title</label>

                                <input
                                    id="edit-title"
                                    name="title"
                                    value={editData.title}
                                    onChange={handleEditChange}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="edit-location">Location</label>

                                <input
                                    id="edit-location"
                                    name="location"
                                    value={editData.location}
                                    onChange={handleEditChange}
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="edit-jobType">Job Type</label>

                                <select
                                    id="edit-jobType"
                                    name="jobType"
                                    value={editData.jobType}
                                    onChange={handleEditChange}
                                >
                                    <option value="Full-time">Full-time</option>
                                    <option value="Part-time">Part-time</option>
                                    <option value="Internship">Internship</option>
                                    <option value="Contract">Contract</option>
                                    <option value="Remote">Remote</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label htmlFor="edit-experience">Experience</label>

                                <input
                                    id="edit-experience"
                                    name="experience"
                                    value={editData.experience}
                                    onChange={handleEditChange}
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="edit-description">Description</label>

                                <textarea
                                    id="edit-description"
                                    name="description"
                                    rows={5}
                                    value={editData.description}
                                    onChange={handleEditChange}
                                />
                            </div>

                            <div className="manage-modal-actions">

                                <button
                                    type="button"
                                    className="manage-cancel-btn"
                                    onClick={() => setSelectedJob(null)}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="manage-save-btn"
                                    disabled={saving}
                                >
                                    <Save size={17} />
                                    {saving ? "Saving..." : "Save Changes"}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>
            )}

        </div>
    );
}

export default ManageJobs;
