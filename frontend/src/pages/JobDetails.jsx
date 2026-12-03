
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
    BriefcaseBusiness,
    MapPin,
    Clock,
    Wallet,
    GraduationCap,
    Building2,
    CalendarDays,
    Bookmark,
    ArrowLeft,
    CheckCircle
} from "lucide-react";

import API from "../api/axios";
import Loader from "../components/Loader";
import { useAuth } from "../context/AuthContext";

function JobDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const { user, isAuthenticated } = useAuth();

    const [job, setJob] = useState(null);
    const [loading, setLoading] = useState(true);
    const [applying, setApplying] = useState(false);
    const [isSaved, setIsSaved] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    // Fetch individual job details
    useEffect(() => {
        const fetchJobDetails = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await API.get(`/jobs/${id}`);

                const jobData =
                    response.data.job ||
                    response.data.data;

                if (!jobData) {
                    throw new Error("Job details not found.");
                }

                setJob(jobData);

            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    err.message ||
                    "Unable to load job details."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchJobDetails();
    }, [id]);

    // Check whether candidate has saved this job
    useEffect(() => {
        const checkSavedJob = async () => {
            if (!isAuthenticated || user?.role !== "candidate") {
                setIsSaved(false);
                return;
            }

            try {
                const response = await API.get("/users/saved-jobs");

                const savedData =
                    response.data.savedJobs ||
                    response.data.data ||
                    [];

                const savedIds = savedData.map((item) =>
                    typeof item === "string"
                        ? item
                        : item.job?._id || item._id
                );

                setIsSaved(savedIds.includes(id));

            } catch (err) {
                console.error("Unable to check saved job:", err);
            }
        };

        checkSavedJob();
    }, [id, isAuthenticated, user?.role]);

    // Apply for job
    const handleApply = async () => {
        if (!isAuthenticated) {
            navigate("/login");
            return;
        }

        if (user?.role !== "candidate") {
            setError("Only candidates can apply for jobs.");
            return;
        }

        try {
            setApplying(true);
            setError("");
            setMessage("");

            const response = await API.post("/applications", {
                jobId: id
            });

            setMessage(
                response.data.message ||
                "Your application has been submitted successfully!"
            );

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to submit your application."
            );
        } finally {
            setApplying(false);
        }
    };

    // Save or remove job
    const handleSaveJob = async () => {
        if (!isAuthenticated) {
            navigate("/login");
            return;
        }

        if (user?.role !== "candidate") {
            setError("Only candidates can save jobs.");
            return;
        }

        try {
            setError("");
            setMessage("");

            if (isSaved) {
                await API.delete(`/users/saved-jobs/${id}`);
                setIsSaved(false);
                setMessage("Job removed from your saved jobs.");
            } else {
                await API.post("/users/saved-jobs", {
                    jobId: id
                });
                setIsSaved(true);
                setMessage("Job saved successfully.");
            }

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update saved job."
            );
        }
    };

    // Format salary
    const formatSalary = (salary) => {
        if (!salary) return "Not disclosed";

        if (typeof salary === "string") {
            return salary;
        }

        const currency = salary.currency || "INR";

        const formatter = new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency,
            maximumFractionDigits: 0
        });

        if (salary.min && salary.max) {
            return `${formatter.format(salary.min)} - ${formatter.format(salary.max)}`;
        }

        if (salary.min) {
            return `From ${formatter.format(salary.min)}`;
        }

        if (salary.max) {
            return `Up to ${formatter.format(salary.max)}`;
        }

        return "Not disclosed";
    };

    const formatDate = (date) => {
        if (!date) return "Not available";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    };

    if (loading) {
        return <Loader message="Loading job details..." fullScreen />;
    }

    if (error && !job) {
        return (
            <div className="job-details-error page-container">
                <h2>Unable to Load Job</h2>
                <p>{error}</p>

                <Link to="/jobs">
                    <ArrowLeft size={17} />
                    Back to Jobs
                </Link>
            </div>
        );
    }

    if (!job) return null;

    const companyName =
        typeof job.company === "object"
            ? job.company?.name || job.company?.companyName
            : job.company;

    const companyLogo =
        typeof job.company === "object"
            ? job.company?.logo
            : null;

    const skills = Array.isArray(job.skills) ? job.skills : [];

    return (
        <div className="job-details-page page-container">

            {/* Back Navigation */}
            <Link to="/jobs" className="back-to-jobs">
                <ArrowLeft size={18} />
                Back to Jobs
            </Link>

            {/* Job Header */}
            <div className="job-details-header">

                <div className="job-details-company">
                    <div className="job-details-logo">
                        {companyLogo ? (
                            <img
                                src={companyLogo}
                                alt={companyName || "Company"}
                            />
                        ) : (
                            <Building2 size={30} />
                        )}
                    </div>

                    <div>
                        <h1>{job.title}</h1>
                        <p>{companyName || "Company not available"}</p>
                    </div>
                </div>

                {user?.role === "candidate" && (
                    <button
                        type="button"
                        className={`job-save-btn ${isSaved ? "saved" : ""}`}
                        onClick={handleSaveJob}
                    >
                        <Bookmark size={18} />
                        {isSaved ? "Saved" : "Save Job"}
                    </button>
                )}

            </div>

            {/* Feedback Messages */}
            {error && (
                <div className="dashboard-error" role="alert">
                    {error}
                </div>
            )}

            {message && (
                <div className="dashboard-success" role="status">
                    <CheckCircle size={18} />
                    {message}
                </div>
            )}

            <div className="job-details-layout">

                {/* Main Content */}
                <main className="job-details-main">

                    <section className="job-details-section">
                        <h2>Job Overview</h2>

                        <div className="job-overview-grid">

                            <div className="job-overview-item">
                                <BriefcaseBusiness size={20} />
                                <div>
                                    <span>Job Type</span>
                                    <strong>{job.jobType || "Not specified"}</strong>
                                </div>
                            </div>

                            <div className="job-overview-item">
                                <MapPin size={20} />
                                <div>
                                    <span>Location</span>
                                    <strong>{job.location || "Not specified"}</strong>
                                </div>
                            </div>

                            <div className="job-overview-item">
                                <GraduationCap size={20} />
                                <div>
                                    <span>Experience</span>
                                    <strong>{job.experience || "Not specified"}</strong>
                                </div>
                            </div>

                            <div className="job-overview-item">
                                <Wallet size={20} />
                                <div>
                                    <span>Salary</span>
                                    <strong>{formatSalary(job.salary)}</strong>
                                </div>
                            </div>

                            <div className="job-overview-item">
                                <CalendarDays size={20} />
                                <div>
                                    <span>Posted On</span>
                                    <strong>{formatDate(job.createdAt)}</strong>
                                </div>
                            </div>

                            <div className="job-overview-item">
                                <Clock size={20} />
                                <div>
                                    <span>Employment</span>
                                    <strong>{job.jobType || "Not specified"}</strong>
                                </div>
                            </div>

                        </div>
                    </section>

                    {/* Description */}
                    <section className="job-details-section">
                        <h2>Job Description</h2>

                        <p className="job-description-text">
                            {job.description || "No job description available."}
                        </p>
                    </section>

                    {/* Requirements */}
                    <section className="job-details-section">
                        <h2>Job Requirements</h2>

                        {Array.isArray(job.requirements) &&
                        job.requirements.length > 0 ? (
                            <ul className="job-requirements-list">
                                {job.requirements.map((requirement, index) => (
                                    <li key={index}>{requirement}</li>
                                ))}
                            </ul>
                        ) : (
                            <p>No specific requirements provided.</p>
                        )}
                    </section>

                    {/* Skills */}
                    <section className="job-details-section">
                        <h2>Required Skills</h2>

                        {skills.length > 0 ? (
                            <div className="job-card-skills">
                                {skills.map((skill, index) => (
                                    <span key={`${skill}-${index}`}>
                                        {skill}
                                    </span>
                                ))}
                            </div>
                        ) : (
                            <p>No specific skills listed.</p>
                        )}
                    </section>

                </main>

                {/* Apply Sidebar */}
                <aside className="job-details-sidebar">

                    <div className="apply-job-card">
                        <h2>Interested in this job?</h2>

                        <p>
                            Submit your application and take the next
                            step in your career.
                        </p>

                        {user?.role === "candidate" ? (
                            <button
                                type="button"
                                className="apply-job-btn"
                                onClick={handleApply}
                                disabled={applying}
                            >
                                {applying
                                    ? "Submitting..."
                                    : "Apply Now"}
                            </button>
                        ) : !isAuthenticated ? (
                            <button
                                type="button"
                                className="apply-job-btn"
                                onClick={() => navigate("/login")}
                            >
                                Login to Apply
                            </button>
                        ) : (
                            <p>
                                Only candidate accounts can apply for jobs.
                            </p>
                        )}

                        <div className="apply-job-note">
                            <CheckCircle size={17} />
                            Make sure your profile is updated before applying.
                        </div>

                        <Link to="/profile" className="complete-profile-link">
                            Update Your Profile
                        </Link>
                    </div>

                </aside>

            </div>

        </div>
    );
}

export default JobDetails;
