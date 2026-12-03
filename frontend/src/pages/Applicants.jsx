
import { useEffect, useState } from "react";
import {
    Users,
    Search,
    Filter,
    Mail,
    Phone,
    MapPin,
    BriefcaseBusiness,
    FileText,
    Eye,
    CheckCircle,
    XCircle,
    Clock,
    X
} from "lucide-react";

import API from "../api/axios";
import Loader from "../components/Loader";

function Applicants() {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    const [selectedApplicant, setSelectedApplicant] = useState(null);
    const [updatingId, setUpdatingId] = useState(null);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Fetch recruiter applications
    const fetchApplicants = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/applications/recruiter");

            const applicationList =
                response.data.applications ||
                response.data.data ||
                [];

            setApplications(
                Array.isArray(applicationList) ? applicationList : []
            );

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load applicants."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchApplicants();
    }, []);

    // Update application status
    const handleStatusUpdate = async (applicationId, status) => {
        try {
            setUpdatingId(applicationId);
            setError("");
            setSuccess("");

            const response = await API.patch(
                `/applications/${applicationId}/status`,
                { status }
            );

            setApplications((previous) =>
                previous.map((application) =>
                    application._id === applicationId
                        ? {
                            ...application,
                            status:
                                response.data.application?.status || status
                        }
                        : application
                )
            );

            setSelectedApplicant((previous) =>
                previous?._id === applicationId
                    ? { ...previous, status }
                    : previous
            );

            setSuccess(
                response.data.message ||
                `Application ${status.toLowerCase()} successfully.`
            );

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update application status."
            );
        } finally {
            setUpdatingId(null);
        }
    };

    // Filter applications
    const filteredApplications = applications.filter((application) => {
        const candidate = application.candidate || application.user || {};
        const job = application.job || {};

        const searchValue = search.toLowerCase();

        const matchesSearch =
            (candidate.name || "").toLowerCase().includes(searchValue) ||
            (candidate.email || "").toLowerCase().includes(searchValue) ||
            (job.title || "").toLowerCase().includes(searchValue);

        const matchesStatus =
            statusFilter === "all" ||
            (application.status || "").toLowerCase() === statusFilter;

        return matchesSearch && matchesStatus;
    });

    const getStatusClass = (status) => {
        const value = (status || "pending").toLowerCase();

        if (value === "shortlisted") return "status-shortlisted";
        if (value === "rejected") return "status-rejected";
        if (value === "accepted") return "status-accepted";
        if (value === "reviewed") return "status-reviewed";

        return "status-pending";
    };

    const getResumeUrl = (candidate) => {
        return candidate?.resume?.url ||
            candidate?.resume ||
            candidate?.resumeUrl ||
            "";
    };

    if (loading) {
        return (
            <Loader
                message="Loading applicants..."
                fullScreen
            />
        );
    }

    return (
        <div className="applicants-page page-container">

            {/* Page Heading */}
            <div className="applicants-heading">
                <div>
                    <span className="page-eyebrow">
                        RECRUITER WORKSPACE
                    </span>

                    <h1>Applicants</h1>

                    <p>
                        Review applications and discover the right talent
                        for your company.
                    </p>
                </div>

                <div className="applicants-heading-icon">
                    <Users size={38} />
                </div>
            </div>

            {/* Statistics */}
            <div className="applicants-stats">

                <div className="applicant-stat-card">
                    <Users size={23} />
                    <div>
                        <span>Total Applications</span>
                        <h3>{applications.length}</h3>
                    </div>
                </div>

                <div className="applicant-stat-card">
                    <Clock size={23} />
                    <div>
                        <span>Pending</span>
                        <h3>
                            {applications.filter(
                                (item) =>
                                    (item.status || "pending").toLowerCase() === "pending"
                            ).length}
                        </h3>
                    </div>
                </div>

                <div className="applicant-stat-card">
                    <CheckCircle size={23} />
                    <div>
                        <span>Shortlisted</span>
                        <h3>
                            {applications.filter(
                                (item) =>
                                    (item.status || "").toLowerCase() === "shortlisted"
                            ).length}
                        </h3>
                    </div>
                </div>

                <div className="applicant-stat-card">
                    <XCircle size={23} />
                    <div>
                        <span>Rejected</span>
                        <h3>
                            {applications.filter(
                                (item) =>
                                    (item.status || "").toLowerCase() === "rejected"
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

            {/* Search and Filter */}
            <div className="applicants-toolbar">

                <div className="applicants-search">
                    <Search size={19} />

                    <input
                        type="text"
                        placeholder="Search candidate or job..."
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                    />
                </div>

                <div className="applicants-filter">
                    <Filter size={18} />

                    <select
                        value={statusFilter}
                        onChange={(event) => setStatusFilter(event.target.value)}
                    >
                        <option value="all">All Applications</option>
                        <option value="pending">Pending</option>
                        <option value="reviewed">Reviewed</option>
                        <option value="shortlisted">Shortlisted</option>
                        <option value="rejected">Rejected</option>
                        <option value="accepted">Accepted</option>
                    </select>
                </div>

            </div>

            {/* Applicants List */}
            <div className="applicants-list">

                {filteredApplications.length > 0 ? (

                    filteredApplications.map((application) => {
                        const candidate =
                            application.candidate ||
                            application.user ||
                            {};

                        const job = application.job || {};

                        const resumeUrl = getResumeUrl(candidate);

                        return (
                            <div
                                className="applicant-card"
                                key={application._id}
                            >

                                <div className="applicant-card-main">

                                    <div className="applicant-avatar">
                                        {candidate.name
                                            ? candidate.name.charAt(0).toUpperCase()
                                            : "C"}
                                    </div>

                                    <div className="applicant-information">

                                        <h3>
                                            {candidate.name || "Candidate"}
                                        </h3>

                                        <p className="applicant-job-title">
                                            Applied for: {job.title || "Job"}
                                        </p>

                                        <div className="applicant-contact">

                                            {candidate.email && (
                                                <span>
                                                    <Mail size={15} />
                                                    {candidate.email}
                                                </span>
                                            )}

                                            {candidate.phone && (
                                                <span>
                                                    <Phone size={15} />
                                                    {candidate.phone}
                                                </span>
                                            )}

                                        </div>

                                        <div className="applicant-applied-date">
                                            <Clock size={14} />

                                            Applied on:{" "}
                                            {application.createdAt
                                                ? new Date(
                                                    application.createdAt
                                                ).toLocaleDateString()
                                                : "Date unavailable"}
                                        </div>

                                    </div>

                                    <span
                                        className={`applicant-status ${getStatusClass(application.status)}`}
                                    >
                                        {application.status || "Pending"}
                                    </span>

                                </div>

                                <div className="applicant-card-actions">

                                    <button
                                        type="button"
                                        className="applicant-action-btn"
                                        onClick={() =>
                                            setSelectedApplicant(application)
                                        }
                                    >
                                        <Eye size={17} />
                                        View Profile
                                    </button>

                                    {resumeUrl && (
                                        <a
                                            href={resumeUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="applicant-action-btn"
                                        >
                                            <FileText size={17} />
                                            View Resume
                                        </a>
                                    )}

                                    <button
                                        type="button"
                                        className="applicant-shortlist-btn"
                                        disabled={
                                            updatingId === application._id ||
                                            application.status === "Shortlisted"
                                        }
                                        onClick={() =>
                                            handleStatusUpdate(
                                                application._id,
                                                "Shortlisted"
                                            )
                                        }
                                    >
                                        <CheckCircle size={17} />
                                        Shortlist
                                    </button>

                                    <button
                                        type="button"
                                        className="applicant-reject-btn"
                                        disabled={
                                            updatingId === application._id ||
                                            application.status === "Rejected"
                                        }
                                        onClick={() =>
                                            handleStatusUpdate(
                                                application._id,
                                                "Rejected"
                                            )
                                        }
                                    >
                                        <XCircle size={17} />
                                        Reject
                                    </button>

                                </div>

                            </div>
                        );
                    })

                ) : (

                    <div className="applicants-empty">
                        <Users size={45} />

                        <h3>No applicants found</h3>

                        <p>
                            {search || statusFilter !== "all"
                                ? "Try changing your search or filter."
                                : "Applications will appear here when candidates apply for your jobs."}
                        </p>
                    </div>

                )}

            </div>

            {/* Applicant Details Modal */}
            {selectedApplicant && (() => {
                const candidate =
                    selectedApplicant.candidate ||
                    selectedApplicant.user ||
                    {};

                const job = selectedApplicant.job || {};

                const resumeUrl = getResumeUrl(candidate);

                return (
                    <div className="applicant-modal-overlay">

                        <div className="applicant-modal">

                            <div className="applicant-modal-header">
                                <div>
                                    <h2>Candidate Details</h2>
                                    <p>Review candidate information.</p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setSelectedApplicant(null)}
                                    aria-label="Close candidate details"
                                >
                                    <X size={22} />
                                </button>
                            </div>

                            <div className="applicant-modal-profile">

                                <div className="applicant-avatar applicant-large-avatar">
                                    {candidate.name
                                        ? candidate.name.charAt(0).toUpperCase()
                                        : "C"}
                                </div>

                                <div>
                                    <h3>{candidate.name || "Candidate"}</h3>
                                    <p>{job.title || "Applied Job"}</p>
                                </div>

                            </div>

                            <div className="applicant-modal-details">

                                <div>
                                    <Mail size={18} />
                                    <span>
                                        {candidate.email || "Email unavailable"}
                                    </span>
                                </div>

                                <div>
                                    <Phone size={18} />
                                    <span>
                                        {candidate.phone || "Phone unavailable"}
                                    </span>
                                </div>

                                <div>
                                    <MapPin size={18} />
                                    <span>
                                        {candidate.location || "Location unavailable"}
                                    </span>
                                </div>

                                <div>
                                    <BriefcaseBusiness size={18} />
                                    <span>
                                        {job.title || "Job information unavailable"}
                                    </span>
                                </div>

                            </div>

                            {candidate.skills?.length > 0 && (
                                <div className="applicant-modal-skills">
                                    <h4>Skills</h4>

                                    <div>
                                        {candidate.skills.map((skill) => (
                                            <span key={skill}>{skill}</span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {resumeUrl && (
                                <a
                                    href={resumeUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="applicant-resume-link"
                                >
                                    <FileText size={17} />
                                    Open Candidate Resume
                                </a>
                            )}

                            <div className="applicant-modal-actions">

                                <button
                                    type="button"
                                    className="applicant-shortlist-btn"
                                    disabled={
                                        updatingId === selectedApplicant._id
                                    }
                                    onClick={() =>
                                        handleStatusUpdate(
                                            selectedApplicant._id,
                                            "Shortlisted"
                                        )
                                    }
                                >
                                    Shortlist Candidate
                                </button>

                                <button
                                    type="button"
                                    className="applicant-reject-btn"
                                    disabled={
                                        updatingId === selectedApplicant._id
                                    }
                                    onClick={() =>
                                        handleStatusUpdate(
                                            selectedApplicant._id,
                                            "Rejected"
                                        )
                                    }
                                >
                                    Reject Candidate
                                </button>

                            </div>

                        </div>

                    </div>
                );
            })()}

        </div>
    );
}

export default Applicants;
