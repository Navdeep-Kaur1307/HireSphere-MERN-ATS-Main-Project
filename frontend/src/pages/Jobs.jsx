
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    BriefcaseBusiness,
    MapPin,
    SlidersHorizontal,
    X
} from "lucide-react";
import "./styles/FindJobs.css";
import API from "../api/axios";
import JobCard from "../components/JobCard";
import Loader from "../components/Loader";
import SearchBar from "../components/SearchBar";
import { useAuth } from "../context/AuthContext";

function Jobs() {
    const { user, isAuthenticated } = useAuth();
    const navigate = useNavigate();

    const [jobs, setJobs] = useState([]);
    const [savedJobs, setSavedJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [filters, setFilters] = useState({
        keyword: "",
        location: "",
        jobType: "",
        experience: ""
    });

    const [showFilters, setShowFilters] = useState(false);

    // Fetch all jobs with dynamic filters
    const fetchJobs = async (searchFilters = filters) => {
        try {
            setLoading(true);
            setError("");

            const params = Object.fromEntries(
                Object.entries(searchFilters).filter(
                    ([, value]) => value.trim() !== ""
                )
            );

            const response = await API.get("/jobs", { params });

            const jobData =
                response.data.jobs ||
                response.data.data ||
                [];

            setJobs(Array.isArray(jobData) ? jobData : []);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load jobs. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    // Fetch candidate's saved jobs
    const fetchSavedJobs = async () => {
        if (!isAuthenticated || user?.role !== "candidate") {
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

            setSavedJobs(savedIds.filter(Boolean));

        } catch (err) {
            console.error("Unable to load saved jobs:", err);
        }
    };

    useEffect(() => {
        fetchJobs();
    }, []);

    useEffect(() => {
        fetchSavedJobs();
    }, [isAuthenticated, user?.role]);

    // Handle keyword and location search
    const handleSearch = (searchData) => {
        const updatedFilters = {
            ...filters,
            keyword: searchData.keyword,
            location: searchData.location
        };

        setFilters(updatedFilters);
        fetchJobs(updatedFilters);
    };

    // Handle dropdown filters
    const handleFilterChange = (event) => {
        const { name, value } = event.target;

        setFilters((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // Apply selected filters
    const applyFilters = () => {
        fetchJobs(filters);
        setShowFilters(false);
    };

    // Clear all filters
    const clearFilters = () => {
        const emptyFilters = {
            keyword: "",
            location: "",
            jobType: "",
            experience: ""
        };

        setFilters(emptyFilters);
        fetchJobs(emptyFilters);
    };

    // Save or remove a job
    const handleSaveJob = async (job) => {
        if (!isAuthenticated) {
            navigate("/login");
            return;
        }

        if (user?.role !== "candidate") {
            return;
        }

        try {
            const isSaved = savedJobs.includes(job._id);

            if (isSaved) {
                await API.delete(`/users/saved-jobs/${job._id}`);

                setSavedJobs((previous) =>
                    previous.filter((id) => id !== job._id)
                );

            } else {
                await API.post("/users/saved-jobs", {
                    jobId: job._id
                });

                setSavedJobs((previous) => [
                    ...previous,
                    job._id
                ]);
            }

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update saved job."
            );
        }
    };

    return (
        <div className="search-jobs-page page-container">

            {/* Page Heading */}
            <div className="jobs-page-heading">
                <div>
                    <span className="page-eyebrow">
                        FIND YOUR NEXT OPPORTUNITY
                    </span>

                    <h1>Explore Jobs</h1>

                    <p>
                        Discover opportunities that match your skills
                        and career goals.
                    </p>
                </div>

                <div className="jobs-heading-icon">
                    <BriefcaseBusiness size={38} />
                </div>
            </div>

            {/* Search Section */}
            <div className="jobs-search-container">
                <SearchBar
                    initialKeyword={filters.keyword}
                    initialLocation={filters.location}
                    onSearch={handleSearch}
                />

                <button
                    type="button"
                    className="filter-toggle-btn"
                    onClick={() =>
                        setShowFilters((previous) => !previous)
                    }
                >
                    <SlidersHorizontal size={18} />
                    Filters
                </button>
            </div>

            {/* Filter Panel */}
            {showFilters && (
                <div className="jobs-filter-panel">

                    <div className="filter-panel-heading">
                        <h3>Filter Jobs</h3>

                        <button
                            type="button"
                            onClick={() => setShowFilters(false)}
                            aria-label="Close filters"
                        >
                            <X size={19} />
                        </button>
                    </div>

                    <div className="filter-fields">

                        <div className="form-group">
                            <label htmlFor="jobType">
                                Job Type
                            </label>

                            <select
                                id="jobType"
                                name="jobType"
                                value={filters.jobType}
                                onChange={handleFilterChange}
                            >
                                <option value="">All Job Types</option>
                                <option value="Full-time">Full-time</option>
                                <option value="Part-time">Part-time</option>
                                <option value="Internship">Internship</option>
                                <option value="Contract">Contract</option>
                                <option value="Remote">Remote</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label htmlFor="experience">
                                Experience
                            </label>

                            <select
                                id="experience"
                                name="experience"
                                value={filters.experience}
                                onChange={handleFilterChange}
                            >
                                <option value="">All Experience Levels</option>
                                <option value="Fresher">Fresher</option>
                                <option value="Entry Level">Entry Level</option>
                                <option value="Mid Level">Mid Level</option>
                                <option value="Senior Level">Senior Level</option>
                            </select>
                        </div>

                    </div>

                    <div className="filter-actions">
                        <button
                            type="button"
                            className="filter-clear-btn"
                            onClick={clearFilters}
                        >
                            Clear All
                        </button>

                        <button
                            type="button"
                            className="filter-apply-btn"
                            onClick={applyFilters}
                        >
                            Apply Filters
                        </button>
                    </div>

                </div>
            )}

            {/* Results Heading */}
            <div className="jobs-results-heading">
                <div>
                    <h2>Available Opportunities</h2>

                    <p>
                        {loading
                            ? "Finding jobs..."
                            : `${jobs.length} jobs found`}
                    </p>
                </div>

                <div className="jobs-location-label">
                    <MapPin size={16} />
                    Explore opportunities
                </div>
            </div>

            {error && (
                <div className="dashboard-error" role="alert">
                    {error}
                </div>
            )}

            {/* Jobs Listing */}
            {loading ? (
                <Loader message="Finding suitable jobs..." />

            ) : jobs.length === 0 ? (
                <div className="jobs-empty-state">
                    <BriefcaseBusiness size={42} />

                    <h3>No Jobs Found</h3>

                    <p>
                        Try changing your search keyword or filters.
                    </p>

                    <button
                        type="button"
                        onClick={clearFilters}
                    >
                        Clear Filters
                    </button>
                </div>

            ) : (
                <div className="jobs-grid">
                    {jobs.map((job) => (
                        <JobCard
                            key={job._id}
                            job={job}
                            isSaved={savedJobs.includes(job._id)}
                            onSave={
                                user?.role === "candidate"
                                    ? handleSaveJob
                                    : undefined
                            }
                        />
                    ))}
                </div>
            )}

        </div>
    );
}

export default Jobs;
