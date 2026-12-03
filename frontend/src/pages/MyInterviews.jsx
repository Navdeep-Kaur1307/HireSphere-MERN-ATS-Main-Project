
import { useEffect, useMemo, useState } from "react";
import {
    CalendarDays,
    Clock,
    Video,
    MapPin,
    BriefcaseBusiness,
    Search,
    ExternalLink
} from "lucide-react";
import { Link } from "react-router-dom";

import API from "../api/axios";
import Loader from "../components/Loader";

function MyInterviews() {
    const [interviews, setInterviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    // Fetch candidate interviews
    useEffect(() => {
        const fetchInterviews = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await API.get("/interviews/candidate");

                const data =
                    response.data.interviews ||
                    response.data.data ||
                    [];

                setInterviews(Array.isArray(data) ? data : []);

            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load your interviews."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchInterviews();
    }, []);

    // Format interview date
    const formatDate = (date) => {
        if (!date) return "Date not available";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    };

    // Format interview time
    const formatTime = (date) => {
        if (!date) return "Time not available";

        return new Date(date).toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true
        });
    };

    // Status styling
    const getStatusClass = (status) => {
        const classes = {
            scheduled: "status-shortlisted",
            completed: "status-selected",
            cancelled: "status-rejected",
            rescheduled: "status-pending"
        };

        return classes[status?.toLowerCase()] || "status-default";
    };

    // Filter interviews
    const filteredInterviews = useMemo(() => {
        return interviews.filter((interview) => {
            const jobTitle = interview.job?.title || "";

            const companyName =
                interview.company?.companyName ||
                interview.job?.company?.name ||
                "";

            const matchesSearch =
                jobTitle.toLowerCase().includes(search.toLowerCase()) ||
                companyName.toLowerCase().includes(search.toLowerCase());

            const matchesStatus =
                statusFilter === "all" ||
                interview.status?.toLowerCase() === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [interviews, search, statusFilter]);

    const upcomingInterviews = interviews.filter(
        (interview) =>
            interview.status?.toLowerCase() === "scheduled" &&
            new Date(
                interview.scheduledAt || interview.date
            ) >= new Date()
    );

    if (loading) {
        return (
            <Loader
                message="Loading your interviews..."
                fullScreen
            />
        );
    }

    return (
        <div className="my-interviews-page page-container">

            {/* Page Heading */}
            <div className="interviews-page-heading">
                <div>
                    <span className="page-eyebrow">
                        YOUR INTERVIEW SCHEDULE
                    </span>

                    <h1>My Interviews</h1>

                    <p>
                        Stay prepared and keep track of your
                        upcoming interview opportunities.
                    </p>
                </div>

                <div className="interviews-heading-icon">
                    <CalendarDays size={36} />
                </div>
            </div>

            {/* Summary Cards */}
            <div className="interviews-summary">

                <div className="interview-summary-card">
                    <CalendarDays size={23} />

                    <div>
                        <span>Total Interviews</span>
                        <h2>{interviews.length}</h2>
                    </div>
                </div>

                <div className="interview-summary-card">
                    <Clock size={23} />

                    <div>
                        <span>Upcoming Interviews</span>
                        <h2>{upcomingInterviews.length}</h2>
                    </div>
                </div>

                <div className="interview-summary-card">
                    <Video size={23} />

                    <div>
                        <span>Completed Interviews</span>
                        <h2>
                            {interviews.filter(
                                (item) =>
                                    item.status?.toLowerCase() === "completed"
                            ).length}
                        </h2>
                    </div>
                </div>

            </div>

            {/* Error */}
            {error && (
                <div className="dashboard-error" role="alert">
                    {error}
                </div>
            )}

            {/* Search and Filter */}
            <div className="interviews-toolbar">

                <div className="interviews-search">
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
                    aria-label="Filter interviews by status"
                >
                    <option value="all">All Interviews</option>
                    <option value="scheduled">Scheduled</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                    <option value="rescheduled">Rescheduled</option>
                </select>

            </div>

            {/* Interview List */}
            <div className="interviews-list">

                {filteredInterviews.length === 0 ? (

                    <div className="interviews-empty">
                        <CalendarDays size={42} />

                        <h3>No Interviews Found</h3>

                        <p>
                            Your scheduled interviews will appear here.
                        </p>

                        <Link to="/jobs">
                            Explore Jobs
                        </Link>
                    </div>

                ) : (

                    filteredInterviews.map((interview) => {
                        const scheduledDate =
                            interview.scheduledAt || interview.date;

                        const jobTitle =
                            interview.job?.title || "Interview";

                        const companyName =
                            interview.company?.companyName ||
                            interview.job?.company?.name ||
                            "Company";

                        const interviewMode =
                            interview.mode || interview.interviewType;

                        return (
                            <div
                                className="interview-card"
                                key={interview._id}
                            >

                                <div className="interview-card-header">

                                    <div className="interview-card-icon">
                                        <BriefcaseBusiness size={23} />
                                    </div>

                                    <div className="interview-card-title">
                                        <h3>{jobTitle}</h3>
                                        <p>{companyName}</p>
                                    </div>

                                    <span
                                        className={`application-status ${getStatusClass(
                                            interview.status
                                        )}`}
                                    >
                                        {interview.status || "Scheduled"}
                                    </span>

                                </div>

                                <div className="interview-card-details">

                                    <div>
                                        <CalendarDays size={17} />
                                        <span>
                                            {formatDate(scheduledDate)}
                                        </span>
                                    </div>

                                    <div>
                                        <Clock size={17} />
                                        <span>
                                            {formatTime(scheduledDate)}
                                        </span>
                                    </div>

                                    <div>
                                        {interviewMode?.toLowerCase() === "online"
                                            ? <Video size={17} />
                                            : <MapPin size={17} />
                                        }

                                        <span>
                                            {interviewMode || "Mode not specified"}
                                        </span>
                                    </div>

                                </div>

                                {interview.meetingLink && (
                                    <a
                                        href={interview.meetingLink}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="interview-meeting-link"
                                    >
                                        Join Interview
                                        <ExternalLink size={16} />
                                    </a>
                                )}

                                {interview.location && (
                                    <p className="interview-location">
                                        <MapPin size={15} />
                                        {interview.location}
                                    </p>
                                )}

                            </div>
                        );
                    })
                )}

            </div>

        </div>
    );
}

export default MyInterviews;
