
import { useEffect, useState } from "react";
import {
    BriefcaseBusiness,
    MapPin,
    Building2,
    IndianRupee,
    Clock,
    FileText,
    Plus,
    X,
    Send,
    Calendar
} from "lucide-react";

import API from "../api/axios";
import Loader from "../components/Loader";

function PostJob() {
    const [companies, setCompanies] = useState([]);

    const [formData, setFormData] = useState({
        title: "",
        company: "",
        description: "",
        location: "",
        jobType: "full-time",
        experience: "",
        salaryMin: "",
        salaryMax: "",
        currency: "INR",
        deadline: "",
        skills: [],
        requirements: ""
    });

    const [skillInput, setSkillInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [fetchingCompanies, setFetchingCompanies] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Fetch recruiter companies
    useEffect(() => {
        const fetchCompanies = async () => {
            try {
                const response = await API.get("/companies/my-company");

                const companyList =
                    response.data.companies ||
                    response.data.data ||
                    (response.data.company
                        ? [response.data.company]
                        : []);

                setCompanies(
                    Array.isArray(companyList) ? companyList : []
                );

                if (companyList.length === 1) {
                    setFormData((previous) => ({
                        ...previous,
                        company: companyList[0]._id
                    }));
                }

            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load your company information."
                );
            } finally {
                setFetchingCompanies(false);
            }
        };

        fetchCompanies();
    }, []);

    // Handle input changes
    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));

        setError("");
        setSuccess("");
    };

    // Add required skill
    const handleAddSkill = () => {
        const skill = skillInput.trim();

        if (!skill) return;

        const exists = formData.skills.some(
            (item) => item.toLowerCase() === skill.toLowerCase()
        );

        if (exists) {
            setError("This skill is already added.");
            return;
        }

        setFormData((previous) => ({
            ...previous,
            skills: [...previous.skills, skill]
        }));

        setSkillInput("");
        setError("");
    };

    // Remove skill
    const handleRemoveSkill = (skillToRemove) => {
        setFormData((previous) => ({
            ...previous,
            skills: previous.skills.filter(
                (skill) => skill !== skillToRemove
            )
        }));
    };

    // Submit job
    const handleSubmit = async (event) => {
        event.preventDefault();

        setError("");
        setSuccess("");

        if (!formData.company) {
            setError("Please select a company.");
            return;
        }

        if (formData.skills.length === 0) {
            setError("Please add at least one required skill.");
            return;
        }

        if (!formData.deadline) {
            setError("Please select an application deadline.");
            return;
        }

        if (
            formData.salaryMin &&
            formData.salaryMax &&
            Number(formData.salaryMin) > Number(formData.salaryMax)
        ) {
            setError("Minimum salary cannot be greater than maximum salary.");
            return;
        }

        try {
            setLoading(true);

            const payload = {
                title: formData.title.trim(),
                company: formData.company,
                description: formData.description.trim(),
                location: formData.location.trim(),
                jobType: formData.jobType,
                experience: formData.experience,
                salary: {
                    min: Number(formData.salaryMin) || 0,
                    max: Number(formData.salaryMax) || 0,
                    currency: formData.currency
                },
                skills: formData.skills,
                deadline: formData.deadline,
                requirements: formData.requirements
                    .split("\n")
                    .map((item) => item.trim())
                    .filter(Boolean)
            };

            const response = await API.post("/jobs", payload);

            setSuccess(
                response.data.message ||
                "Job has been published successfully!"
            );

            setFormData({
                title: "",
                company: companies.length === 1
                    ? companies[0]._id
                    : "",
                description: "",
                location: "",
                jobType: "full-time",
                experience: "",
                salaryMin: "",
                salaryMax: "",
                currency: "INR",
                deadline: "",
                skills: [],
                requirements: ""
            });

            setSkillInput("");

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to publish job. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    if (fetchingCompanies) {
        return (
            <Loader
                message="Loading company details..."
                fullScreen
            />
        );
    }

    return (
        <div className="post-job-page page-container">

            {/* Heading */}
            <div className="post-job-heading">
                <div>
                    <span className="page-eyebrow">
                        RECRUITER WORKSPACE
                    </span>

                    <h1>Post a New Job</h1>

                    <p>
                        Find the right talent by creating a detailed job
                        opportunity.
                    </p>
                </div>

                <div className="post-job-heading-icon">
                    <BriefcaseBusiness size={38} />
                </div>
            </div>

            {/* Form */}
            <div className="post-job-card">

                <div className="post-job-card-heading">
                    <div>
                        <h2>Job Information</h2>
                        <p>
                            Fill in the details below to publish your job.
                        </p>
                    </div>

                    <FileText size={26} />
                </div>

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

                {companies.length === 0 ? (
                    <div className="dashboard-error">
                        No company profile found. Please create or complete
                        your company profile before posting a job.
                    </div>
                ) : (

                    <form onSubmit={handleSubmit}>

                        <div className="post-job-form-grid">

                            {/* Job Title */}
                            <div className="form-group">
                                <label htmlFor="title">
                                    Job Title *
                                </label>

                                <div className="post-job-input">
                                    <BriefcaseBusiness size={18} />

                                    <input
                                        type="text"
                                        id="title"
                                        name="title"
                                        value={formData.title}
                                        onChange={handleChange}
                                        placeholder="e.g. MERN Stack Developer"
                                        required
                                    />
                                </div>
                            </div>

                            {/* Company */}
                            <div className="form-group">
                                <label htmlFor="company">
                                    Company *
                                </label>

                                <div className="post-job-input">
                                    <Building2 size={18} />

                                    <select
                                        id="company"
                                        name="company"
                                        value={formData.company}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="">
                                            Select company
                                        </option>

                                        {companies.map((company) => (
                                            <option
                                                key={company._id}
                                                value={company._id}
                                            >
                                                {company.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* Location */}
                            <div className="form-group">
                                <label htmlFor="location">
                                    Job Location *
                                </label>

                                <div className="post-job-input">
                                    <MapPin size={18} />

                                    <input
                                        type="text"
                                        id="location"
                                        name="location"
                                        value={formData.location}
                                        onChange={handleChange}
                                        placeholder="e.g. Ludhiana, Punjab"
                                        required
                                    />
                                </div>
                            </div>

                            {/* Job Type */}
                            <div className="form-group">
                                <label htmlFor="jobType">
                                    Employment Type *
                                </label>

                                <div className="post-job-input">
                                    <Clock size={18} />

                                    <select
                                        id="jobType"
                                        name="jobType"
                                        value={formData.jobType}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="full-time">
                                            Full-time
                                        </option>

                                        <option value="part-time">
                                            Part-time
                                        </option>

                                        <option value="internship">
                                            Internship
                                        </option>

                                        <option value="contract">
                                            Contract
                                        </option>

                                        <option value="remote">
                                            Remote
                                        </option>
                                    </select>
                                </div>
                            </div>

                            {/* Experience */}
                            <div className="form-group">
                                <label htmlFor="experience">
                                    Experience Required *
                                </label>

                                <select
                                    id="experience"
                                    name="experience"
                                    value={formData.experience}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">
                                        Select experience
                                    </option>

                                    <option value="fresher">
                                        Fresher
                                    </option>

                                    <option value="0-1 years">
                                        0-1 years
                                    </option>

                                    <option value="1-3 years">
                                        1-3 years
                                    </option>

                                    <option value="3-5 years">
                                        3-5 years
                                    </option>

                                    <option value="5-8 years">
                                        5-8 years
                                    </option>

                                    <option value="8+ years">
                                        8+ years
                                    </option>
                                </select>
                            </div>

                            {/* Deadline */}
                            <div className="form-group">
                                <label htmlFor="deadline">
                                    Application Deadline *
                                </label>

                                <div className="post-job-input">
                                    <Calendar size={18} />

                                    <input
                                        type="date"
                                        id="deadline"
                                        name="deadline"
                                        value={formData.deadline}
                                        onChange={handleChange}
                                        min={new Date().toISOString().split("T")[0]}
                                        required
                                    />
                                </div>
                            </div>

                            {/* Currency */}
                            <div className="form-group">
                                <label htmlFor="currency">
                                    Salary Currency
                                </label>

                                <select
                                    id="currency"
                                    name="currency"
                                    value={formData.currency}
                                    onChange={handleChange}
                                >
                                    <option value="INR">INR (₹)</option>
                                    <option value="USD">USD ($)</option>
                                    <option value="EUR">EUR (€)</option>
                                </select>
                            </div>

                            {/* Salary Min */}
                            <div className="form-group">
                                <label htmlFor="salaryMin">
                                    Minimum Salary
                                </label>

                                <div className="post-job-input">
                                    <IndianRupee size={18} />

                                    <input
                                        type="number"
                                        id="salaryMin"
                                        name="salaryMin"
                                        value={formData.salaryMin}
                                        onChange={handleChange}
                                        placeholder="Minimum salary"
                                        min="0"
                                    />
                                </div>
                            </div>

                            {/* Salary Max */}
                            <div className="form-group">
                                <label htmlFor="salaryMax">
                                    Maximum Salary
                                </label>

                                <div className="post-job-input">
                                    <IndianRupee size={18} />

                                    <input
                                        type="number"
                                        id="salaryMax"
                                        name="salaryMax"
                                        value={formData.salaryMax}
                                        onChange={handleChange}
                                        placeholder="Maximum salary"
                                        min="0"
                                    />
                                </div>
                            </div>

                            {/* Description */}
                            <div className="form-group post-job-full-width">
                                <label htmlFor="description">
                                    Job Description *
                                </label>

                                <textarea
                                    id="description"
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    placeholder="Describe the job role, responsibilities and expectations..."
                                    rows={6}
                                    required
                                />
                            </div>

                            {/* Requirements */}
                            <div className="form-group post-job-full-width">
                                <label htmlFor="requirements">
                                    Job Requirements
                                </label>

                                <textarea
                                    id="requirements"
                                    name="requirements"
                                    value={formData.requirements}
                                    onChange={handleChange}
                                    placeholder={"Enter each requirement on a new line.\nExample:\nGood communication skills\nKnowledge of React.js"}
                                    rows={5}
                                />

                                <small>
                                    Enter each requirement on a separate line.
                                </small>
                            </div>

                            {/* Skills */}
                            <div className="form-group post-job-full-width">
                                <label htmlFor="skillInput">
                                    Required Skills *
                                </label>

                                <div className="post-job-skill-input">
                                    <input
                                        type="text"
                                        id="skillInput"
                                        value={skillInput}
                                        onChange={(event) =>
                                            setSkillInput(event.target.value)
                                        }
                                        onKeyDown={(event) => {
                                            if (event.key === "Enter") {
                                                event.preventDefault();
                                                handleAddSkill();
                                            }
                                        }}
                                        placeholder="Add a skill e.g. React.js"
                                    />

                                    <button
                                        type="button"
                                        onClick={handleAddSkill}
                                    >
                                        <Plus size={18} />
                                        Add Skill
                                    </button>
                                </div>

                                <div className="post-job-skills">
                                    {formData.skills.map((skill) => (
                                        <span key={skill}>
                                            {skill}

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleRemoveSkill(skill)
                                                }
                                                aria-label={`Remove ${skill}`}
                                            >
                                                <X size={14} />
                                            </button>
                                        </span>
                                    ))}
                                </div>
                            </div>

                        </div>

                        {/* Submit */}
                        <div className="post-job-actions">
                            <button
                                type="submit"
                                className="post-job-submit"
                                disabled={loading}
                            >
                                <Send size={18} />

                                {loading
                                    ? "Publishing..."
                                    : "Publish Job"}
                            </button>
                        </div>

                    </form>
                )}

            </div>

        </div>
    );
}

export default PostJob;
