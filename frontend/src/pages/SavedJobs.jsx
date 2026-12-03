
import { useEffect, useState } from "react";
import { Bookmark, BriefcaseBusiness } from "lucide-react";
import { Link } from "react-router-dom";

import API from "../api/axios";
import JobCard from "../components/JobCard";
import Loader from "../components/Loader";

function SavedJobs() {
    const [savedJobs, setSavedJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch saved jobs
    const fetchSavedJobs = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/users/saved-jobs");

            const data =
                response.data.savedJobs ||
                response.data.data ||
                [];

            // Support populated and unpopulated saved-job responses
            const jobs = data
                .map((item) => item.job || item)
                .filter((job) => job && job._id);

            setSavedJobs(jobs);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load saved jobs."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSavedJobs();
    }, []);

    // Remove job from saved list
    const handleRemoveJob = async (job) => {
        try {
            setError("");

            await API.delete(`/users/saved-jobs/${job._id}`);

            setSavedJobs((previous) =>
                previous.filter((item) => item._id !== job._id)
            );

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to remove this saved job."
            );
        }
    };

    if (loading) {
        return (
            <Loader
                message="Loading your saved jobs..."
                fullScreen
            />
        );
    }

    return (
        <div className="saved-jobs-page page-container">

            {/* Page Heading */}
            <div className="saved-jobs-heading">
                <div>
                    <span className="page-eyebrow">
                        YOUR FAVORITE OPPORTUNITIES
                    </span>

                    <h1>Saved Jobs</h1>

                    <p>
                        Keep track of opportunities you are interested in
                        and apply whenever you are ready.
                    </p>
                </div>

                <div className="saved-jobs-heading-icon">
                    <Bookmark size={36} />
                </div>
            </div>

            {/* Error Message */}
            {error && (
                <div className="dashboard-error" role="alert">
                    {error}
                </div>
            )}

            {/* Saved Jobs Count */}
            <div className="saved-jobs-summary">
                <div>
                    <BriefcaseBusiness size={21} />

                    <span>
                        {savedJobs.length} Saved{" "}
                        {savedJobs.length === 1 ? "Job" : "Jobs"}
                    </span>
                </div>
            </div>

            {/* Jobs Listing */}
            {savedJobs.length === 0 ? (
                <div className="saved-jobs-empty">

                    <div className="saved-empty-icon">
                        <Bookmark size={42} />
                    </div>

                    <h2>No Saved Jobs Yet</h2>

                    <p>
                        You haven't saved any jobs. Explore opportunities
                        and bookmark the jobs you like.
                    </p>

                    <Link to="/jobs" className="saved-explore-btn">
                        Explore Jobs
                    </Link>

                </div>
            ) : (
                <div className="jobs-grid">
                    {savedJobs.map((job) => (
                        <JobCard
                            key={job._id}
                            job={job}
                            isSaved={true}
                            onSave={handleRemoveJob}
                        />
                    ))}
                </div>
            )}

        </div>
    );
}

export default SavedJobs;
