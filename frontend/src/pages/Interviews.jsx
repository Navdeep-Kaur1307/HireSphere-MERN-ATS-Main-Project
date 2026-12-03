
import { useEffect, useState } from "react";
import {
    CalendarDays,
    Clock,
    Users,
    Search,
    Plus,
    Video,
    MapPin,
    X,
    Save,
    ExternalLink,
    CheckCircle,
    XCircle
} from "lucide-react";

import API from "../api/axios";
import Loader from "../components/Loader";

function Interviews() {
    const [interviews, setInterviews] = useState([]);
    const [applications, setApplications] = useState([]);

    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [saving, setSaving] = useState(false);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    const [formData, setFormData] = useState({
        application: "",
        scheduledAt: "",
        mode: "Online",
        meetingLink: "",
        location: "",
        notes: ""
    });

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Fetch interviews and applications
    const fetchData = async () => {
        try {
            setLoading(true);
            setError("");

            const [interviewResponse, applicationResponse] =
                await Promise.all([
                    API.get("/interviews/recruiter"),
                    API.get("/applications/recruiter")
                ]);

            const interviewList =
                interviewResponse.data.interviews ||
                interviewResponse.data.data ||
                [];

            const applicationList =
                applicationResponse.data.applications ||
                applicationResponse.data.data ||
                [];

            setInterviews(
                Array.isArray(interviewList) ? interviewList : []
            );

            setApplications(
                Array.isArray(applicationList) ? applicationList : []
            );

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load interview information."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // Handle form changes
    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));

        setError("");
        setSuccess("");
    };

    // Schedule interview
    const handleSchedule = async (event) => {
        event.preventDefault();

        setError("");
        setSuccess("");

        if (!formData.application) {
            setError("Please select an application.");
            return;
        }

        if (!formData.scheduledAt) {
            setError("Please select an interview date and time.");
            return;
        }

        if (
            formData.mode === "Online" &&
            !formData.meetingLink.trim()
        ) {
            setError("Please enter the online meeting link.");
            return;
        }

        if (
            formData.mode === "Offline" &&
            !formData.location.trim()
        ) {
            setError("Please enter the interview location.");
            return;
        }

        if (new Date(formData.scheduledAt) <= new Date()) {
            setError("Interview date and time must be in the future.");
            return;
        }

        try {
            setSaving(true);

            const payload = {
                application: formData.application,
                scheduledAt: new Date(formData.scheduledAt).toISOString(),
                mode: formData.mode,
                meetingLink: formData.meetingLink.trim(),
                location: formData.location.trim(),
                notes: formData.notes.trim()
            };

            const response = await API.post("/interviews", payload);

            const newInterview =
                response.data.interview ||
                response.data.data;

            if (newInterview) {
                setInterviews((previous) => [
                    newInterview,
                    ...previous
                ]);
            } else {
                await fetchData();
            }

            setShowModal(false);

            setFormData({
                application: "",
                scheduledAt: "",
                mode: "Online",
                meetingLink: "",
                location: "",
                notes: ""
            });

            setSuccess(
                response.data.message ||
                "Interview scheduled successfully."
            );

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to schedule interview."
            );
        } finally {
            setSaving(false);
        }
    };

    // Update interview status
    const handleStatusUpdate = async (interviewId, status) => {
        try {
            setError("");
            setSuccess("");

            const response = await API.patch(
                `/interviews/${interviewId}/status`,
                { status }
            );

            setInterviews((previous) =>
                previous.map((interview) =>
                    interview._id === interviewId
                        ? {
                            ...interview,
                            status:
                                response.data.interview?.status || status
                        }
                        : interview
                )
            );

            setSuccess(
                response.data.message ||
                `Interview marked as ${status.toLowerCase()}.`
            );

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update interview status."
            );
        }
    };

    // Filter interviews
    const filteredInterviews = interviews.filter((interview) => {
        const candidate =
            interview.candidate ||
            interview.application?.candidate ||
            {};

        const job =
            interview.job ||
            interview.application?.job ||
            {};

        const searchValue = search.toLowerCase();

        const matchesSearch =
            (candidate.name || "").toLowerCase().includes(searchValue) ||
            (candidate.email || "").toLowerCase().includes(searchValue) ||
            (job.title || "").toLowerCase().includes(searchValue);

        const matchesStatus =
            statusFilter === "all" ||
            (interview.status || "scheduled").toLowerCase() === statusFilter;

        return matchesSearch && matchesStatus;
    });

    const getStatusClass = (status) => {
        const value = (status || "scheduled").toLowerCase();

        if (value === "completed") return "status-completed";
        if (value === "cancelled") return "status-rejected";
        if (value === "scheduled") return "status-active";

        return "status-pending";
    };

    if (loading) {
        return (
            <Loader
                message="Loading interviews..."
                fullScreen
            />
        );
    }

    return (
        <div className="interviews-page page-container">

            {/* Heading */}
            <div className="interviews-heading">
                <div>
                    <span className="page-eyebrow">
                        RECRUITER WORKSPACE
                    </span>

                    <h1>Interview Management</h1>

                    <p>
                        Schedule interviews and manage your candidate
                        selection process.
                    </p>
                </div>

                <button
                    type="button"
                    className="schedule-interview-btn"
                    onClick={() => {
                        setError("");
                        setShowModal(true);
                    }}
                >
                    <Plus size={19} />
                    Schedule Interview
                </button>
            </div>

            {/* Statistics */}
            <div className="interviews-stats">

                <div className="interview-stat-card">
                    <CalendarDays size={23} />
                    <div>
                        <span>Total Interviews</span>
                        <h3>{interviews.length}</h3>
                    </div>
                </div>

                <div className="interview-stat-card">
                    <Clock size={23} />
                    <div>
                        <span>Scheduled</span>
                        <h3>
                            {interviews.filter(
                                (item) =>
                                    (item.status || "scheduled").toLowerCase() === "scheduled"
                            ).length}
                        </h3>
                    </div>
                </div>

                <div className="interview-stat-card">
                    <CheckCircle size={23} />
                    <div>
                        <span>Completed</span>
                        <h3>
                            {interviews.filter(
                                (item) =>
                                    (item.status || "").toLowerCase() === "completed"
                            ).length}
                        </h3>
                    </div>
                </div>

                <div className="interview-stat-card">
                    <Users size={23} />
                    <div>
                        <span>Applications</span>
                        <h3>{applications.length}</h3>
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
            <div className="interviews-toolbar">

                <div className="interviews-search">
                    <Search size={19} />

                    <input
                        type="text"
                        placeholder="Search candidate or job..."
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                    />
                </div>

                <select
                    value={statusFilter}
                    onChange={(event) => setStatusFilter(event.target.value)}
                >
                    <option value="all">All Interviews</option>
                    <option value="scheduled">Scheduled</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                </select>

            </div>

            {/* Interview List */}
            <div className="interviews-list">

                {filteredInterviews.length > 0 ? (
                    filteredInterviews.map((interview) => {
                        const candidate =
                            interview.candidate ||
                            interview.application?.candidate ||
                            {};

                        const job =
                            interview.job ||
                            interview.application?.job ||
                            {};

                        const interviewDate =
                            interview.scheduledAt || interview.date;

                        return (
                            <div
                                className="interview-card"
                                key={interview._id}
                            >

                                <div className="interview-card-main">

                                    <div className="interview-date-box">
                                        <CalendarDays size={24} />

                                        <span>
                                            {interviewDate
                                                ? new Date(interviewDate).toLocaleDateString()
                                                : "TBD"}
                                        </span>
                                    </div>

                                    <div className="interview-information">

                                        <h3>
                                            {candidate.name || "Candidate"}
                                        </h3>

                                        <p>
                                            {job.title || "Job position"}
                                        </p>

                                        <div className="interview-meta">

                                            <span>
                                                <Clock size={15} />
                                                {interviewDate
                                                    ? new Date(interviewDate).toLocaleTimeString(
                                                        [],
                                                        {
                                                            hour: "2-digit",
                                                            minute: "2-digit"
                                                        }
                                                    )
                                                    : "Time unavailable"}
                                            </span>

                                            <span>
                                                {interview.mode === "Online" ? (
                                                    <Video size={15} />
                                                ) : (
                                                    <MapPin size={15} />
                                                )}

                                                {interview.mode || "Not specified"}
                                            </span>

                                        </div>

                                    </div>

                                    <span
                                        className={`interview-status ${getStatusClass(interview.status)}`}
                                    >
                                        {interview.status || "Scheduled"}
                                    </span>

                                </div>

                                <div className="interview-card-actions">

                                    {interview.mode === "Online" &&
                                        interview.meetingLink && (
                                            <a
                                                href={interview.meetingLink}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="interview-action-btn"
                                            >
                                                <ExternalLink size={17} />
                                                Meeting Link
                                            </a>
                                        )}

                                    {interview.mode === "Offline" &&
                                        interview.location && (
                                            <span className="interview-location">
                                                <MapPin size={16} />
                                                {interview.location}
                                            </span>
                                        )}

                                    {interview.status !== "Completed" &&
                                        interview.status !== "Cancelled" && (
                                            <>
                                                <button
                                                    type="button"
                                                    className="interview-complete-btn"
                                                    onClick={() =>
                                                        handleStatusUpdate(
                                                            interview._id,
                                                            "Completed"
                                                        )
                                                    }
                                                >
                                                    <CheckCircle size={16} />
                                                    Complete
                                                </button>

                                                <button
                                                    type="button"
                                                    className="interview-cancel-btn"
                                                    onClick={() =>
                                                        handleStatusUpdate(
                                                            interview._id,
                                                            "Cancelled"
                                                        )
                                                    }
                                                >
                                                    <XCircle size={16} />
                                                    Cancel
                                                </button>
                                            </>
                                        )}

                                </div>

                            </div>
                        );
                    })
                ) : (
                    <div className="interviews-empty">
                        <CalendarDays size={45} />

                        <h3>No interviews found</h3>

                        <p>
                            {search || statusFilter !== "all"
                                ? "Try changing your search or filter."
                                : "Schedule an interview with a shortlisted candidate."}
                        </p>
                    </div>
                )}

            </div>

            {/* Schedule Interview Modal */}
            {showModal && (
                <div className="interview-modal-overlay">

                    <div className="interview-modal">

                        <div className="interview-modal-heading">
                            <div>
                                <h2>Schedule Interview</h2>
                                <p>Enter the interview details below.</p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setShowModal(false)}
                                aria-label="Close modal"
                            >
                                <X size={22} />
                            </button>
                        </div>

                        <form onSubmit={handleSchedule}>

                            <div className="form-group">
                                <label htmlFor="application">
                                    Select Candidate *
                                </label>

                                <select
                                    id="application"
                                    name="application"
                                    value={formData.application}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">
                                        Choose an application
                                    </option>

                                    {applications
                                        .filter((application) =>
                                            ["shortlisted", "accepted"].includes(
                                                (application.status || "").toLowerCase()
                                            )
                                        )
                                        .map((application) => {
                                            const candidate =
                                                application.candidate ||
                                                application.user ||
                                                {};

                                            const job = application.job || {};

                                            return (
                                                <option
                                                    key={application._id}
                                                    value={application._id}
                                                >
                                                    {candidate.name || "Candidate"}
                                                    {" - "}
                                                    {job.title || "Job"}
                                                </option>
                                            );
                                        })}
                                </select>

                                {applications.filter((application) =>
                                    ["shortlisted", "accepted"].includes(
                                        (application.status || "").toLowerCase()
                                    )
                                ).length === 0 && (
                                    <small>
                                        No shortlisted or accepted applications found.
                                    </small>
                                )}
                            </div>

                            <div className="form-group">
                                <label htmlFor="scheduledAt">
                                    Interview Date & Time *
                                </label>

                                <input
                                    type="datetime-local"
                                    id="scheduledAt"
                                    name="scheduledAt"
                                    value={formData.scheduledAt}
                                    onChange={handleChange}
                                    min={new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
                                        .toISOString()
                                        .slice(0, 16)}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="mode">
                                    Interview Mode *
                                </label>

                                <select
                                    id="mode"
                                    name="mode"
                                    value={formData.mode}
                                    onChange={handleChange}
                                >
                                    <option value="Online">Online</option>
                                    <option value="Offline">Offline</option>
                                </select>
                            </div>

                            {formData.mode === "Online" && (
                                <div className="form-group">
                                    <label htmlFor="meetingLink">
                                        Meeting Link *
                                    </label>

                                    <input
                                        type="url"
                                        id="meetingLink"
                                        name="meetingLink"
                                        value={formData.meetingLink}
                                        onChange={handleChange}
                                        placeholder="https://meet.google.com/..."
                                        required
                                    />
                                </div>
                            )}

                            {formData.mode === "Offline" && (
                                <div className="form-group">
                                    <label htmlFor="location">
                                        Interview Location *
                                    </label>

                                    <input
                                        type="text"
                                        id="location"
                                        name="location"
                                        value={formData.location}
                                        onChange={handleChange}
                                        placeholder="Enter interview address"
                                        required
                                    />
                                </div>
                            )}

                            <div className="form-group">
                                <label htmlFor="notes">
                                    Additional Notes
                                </label>

                                <textarea
                                    id="notes"
                                    name="notes"
                                    value={formData.notes}
                                    onChange={handleChange}
                                    placeholder="Add interview instructions or notes..."
                                    rows={4}
                                />
                            </div>

                            <div className="interview-modal-actions">

                                <button
                                    type="button"
                                    className="interview-modal-cancel"
                                    onClick={() => setShowModal(false)}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="interview-modal-submit"
                                    disabled={saving}
                                >
                                    <Save size={17} />
                                    {saving
                                        ? "Scheduling..."
                                        : "Schedule Interview"}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>
            )}

        </div>
    );
}

export default Interviews;
