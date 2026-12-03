
import {
    MapPin,
    BriefcaseBusiness,
    Clock,
    IndianRupee,
    Bookmark,
    Building2,
    ArrowUpRight
} from "lucide-react";

import { Link } from "react-router-dom";

function JobCard({
    job,
    onSave,
    isSaved = false
}) {

    if (!job) return null;

    const {
        _id,
        title,
        company,
        location,
        jobType,
        experience,
        salary,
        skills,
        createdAt
    } = job;

    const companyName =
        typeof company === "object"
            ? company?.name
            : company || "Company";

    const companyLogo =
        typeof company === "object"
            ? company?.logo
            : null;

    // Format salary dynamically
    const formatSalary = () => {

        if (!salary) return "Salary not disclosed";

        const currency = salary.currency || "INR";

        const formatter = new Intl.NumberFormat("en-IN", {
            maximumFractionDigits: 0
        });

        const formatAmount = (amount) =>
            `${currency} ${formatter.format(amount)}`;

        if (salary.min && salary.max) {
            return `${formatAmount(salary.min)} - ${formatAmount(salary.max)}`;
        }

        if (salary.min) {
            return `From ${formatAmount(salary.min)}`;
        }

        if (salary.max) {
            return `Up to ${formatAmount(salary.max)}`;
        }

        return "Salary not disclosed";
    };

    // Calculate posting time
    const getPostedDate = () => {

        if (!createdAt) return "Recently posted";

        const postedDate = new Date(createdAt);

        if (Number.isNaN(postedDate.getTime())) {
            return "Recently posted";
        }

        const days = Math.floor(
            (Date.now() - postedDate.getTime()) /
            (1000 * 60 * 60 * 24)
        );

        if (days === 0) return "Posted today";
        if (days === 1) return "Posted yesterday";

        return `Posted ${days} days ago`;
    };

    return (
        <article className="job-card">

            {/* Card Header */}
            <div className="job-card-header">

                <div className="job-company-logo">

                    {companyLogo ? (
                        <img
                            src={companyLogo}
                            alt={`${companyName} logo`}
                        />
                    ) : (
                        <Building2 size={27} />
                    )}

                </div>

                <button
                    type="button"
                    className={`job-save-btn ${isSaved ? "saved" : ""}`}
                    onClick={() => onSave?.(job)}
                    aria-label={isSaved ? "Remove saved job" : "Save job"}
                    aria-pressed={isSaved}
                    disabled={!onSave}
                >
                    <Bookmark
                        size={20}
                        fill={isSaved ? "currentColor" : "none"}
                    />
                </button>

            </div>

            {/* Job Information */}
            <div className="job-card-content">

                <h3 className="job-card-title">
                    {title || "Untitled Position"}
                </h3>

                <p className="job-company-name">
                    {companyName}
                </p>

                {/* Job Details */}
                <div className="job-card-meta">

                    {location && (
                        <span>
                            <MapPin size={16} />
                            {location}
                        </span>
                    )}

                    {jobType && (
                        <span>
                            <BriefcaseBusiness size={16} />
                            {jobType}
                        </span>
                    )}

                    {experience && (
                        <span>
                            <Clock size={16} />
                            {experience}
                        </span>
                    )}

                </div>

                {/* Salary */}
                <div className="job-card-salary">
                    <IndianRupee size={17} />
                    <span>{formatSalary()}</span>
                </div>

                {/* Skills */}
                {Array.isArray(skills) && skills.length > 0 && (
                    <div className="job-card-skills">

                        {skills.slice(0, 4).map((skill, index) => (
                            <span key={`${skill}-${index}`}>
                                {skill}
                            </span>
                        ))}

                        {skills.length > 4 && (
                            <span className="more-skills">
                                +{skills.length - 4} more
                            </span>
                        )}

                    </div>
                )}

            </div>

            {/* Card Footer */}
            <div className="job-card-footer">

                <span className="job-posted-date">
                    {getPostedDate()}
                </span>

                {_id ? (
                    <Link
                        to={`/jobs/${_id}`}
                        className="job-details-btn"
                    >
                        View Details
                        <ArrowUpRight size={17} />
                    </Link>
                ) : (
                    <span className="job-details-btn disabled">
                        Details unavailable
                    </span>
                )}

            </div>

        </article>
    );
}

export default JobCard;
