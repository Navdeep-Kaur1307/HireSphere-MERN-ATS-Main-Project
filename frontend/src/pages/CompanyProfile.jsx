
import { useEffect, useState } from "react";
import {
    Building2,
    Globe,
    Mail,
    MapPin,
    Phone,
    Users,
    FileText,
    Save,
    BriefcaseBusiness
} from "lucide-react";

import API from "../api/axios";
import Loader from "../components/Loader";

function CompanyProfile() {
    const [company, setCompany] = useState(null);

    const [formData, setFormData] = useState({
        name: "",
        industry: "",
        description: "",
        website: "",
        email: "",
        phone: "",
        location: "",
        companySize: ""
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Fetch company profile
    useEffect(() => {
        const fetchCompany = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await API.get("/companies/my-company");

                const companyData =
                    response.data.company ||
                    response.data.data ||
                    null;

                if (companyData) {
                    setCompany(companyData);

                    setFormData({
                        name: companyData.name || "",
                        industry: companyData.industry || "",
                        description: companyData.description || "",
                        website: companyData.website || "",
                        email: companyData.email || "",
                        phone: companyData.phone || "",
                        location: companyData.location || "",
                        companySize: companyData.companySize || ""
                    });
                }

            } catch (err) {
                if (err.response?.status !== 404) {
                    setError(
                        err.response?.data?.message ||
                        "Unable to load company profile."
                    );
                }
            } finally {
                setLoading(false);
            }
        };

        fetchCompany();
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

    // Save company profile
    const handleSubmit = async (event) => {
        event.preventDefault();

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            const payload = {
                name: formData.name.trim(),
                industry: formData.industry.trim(),
                description: formData.description.trim(),
                website: formData.website.trim(),
                email: formData.email.trim(),
                phone: formData.phone.trim(),
                location: formData.location.trim(),
                companySize: formData.companySize
            };

            let response;

            if (company?._id) {
                response = await API.put(
                    `/companies/${company._id}`,
                    payload
                );
            } else {
                response = await API.post("/companies", payload);
            }

            const updatedCompany =
                response.data.company ||
                response.data.data;

            if (updatedCompany) {
                setCompany(updatedCompany);
            } else {
                setCompany((previous) => ({
                    ...previous,
                    ...payload
                }));
            }

            setSuccess(
                response.data.message ||
                "Company profile saved successfully."
            );

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to save company profile."
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <Loader
                message="Loading company profile..."
                fullScreen
            />
        );
    }

    return (
        <div className="company-profile-page page-container">

            {/* Heading */}
            <div className="company-profile-heading">
                <div>
                    <span className="page-eyebrow">
                        RECRUITER WORKSPACE
                    </span>

                    <h1>Company Profile</h1>

                    <p>
                        Build your company's identity and attract
                        talented professionals.
                    </p>
                </div>

                <div className="company-heading-icon">
                    <Building2 size={38} />
                </div>
            </div>

            {/* Company Overview */}
            <div className="company-overview-card">

                <div className="company-overview-icon">
                    <Building2 size={38} />
                </div>

                <div className="company-overview-info">
                    <h2>{formData.name || "Your Company"}</h2>

                    <p>
                        {formData.industry || "Industry not specified"}
                    </p>

                    <span>
                        <MapPin size={15} />
                        {formData.location || "Location not added"}
                    </span>
                </div>

                {company?.status && (
                    <span
                        className={`company-approval-status ${
                            company.status.toLowerCase() === "approved"
                                ? "status-active"
                                : "status-pending"
                        }`}
                    >
                        {company.status}
                    </span>
                )}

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

            {/* Company Form */}
            <section className="company-form-card">

                <div className="company-form-heading">
                    <div>
                        <h2>Company Information</h2>
                        <p>
                            Add accurate details about your organization.
                        </p>
                    </div>

                    <FileText size={25} />
                </div>

                <form onSubmit={handleSubmit}>

                    <div className="company-form-grid">

                        {/* Company Name */}
                        <div className="form-group">
                            <label htmlFor="name">
                                Company Name *
                            </label>

                            <div className="company-input">
                                <Building2 size={18} />

                                <input
                                    type="text"
                                    id="name"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="Enter company name"
                                    required
                                />
                            </div>
                        </div>

                        {/* Industry */}
                        <div className="form-group">
                            <label htmlFor="industry">
                                Industry *
                            </label>

                            <div className="company-input">
                                <BriefcaseBusiness size={18} />

                                <input
                                    type="text"
                                    id="industry"
                                    name="industry"
                                    value={formData.industry}
                                    onChange={handleChange}
                                    placeholder="e.g. Information Technology"
                                    required
                                />
                            </div>
                        </div>

                        {/* Email */}
                        <div className="form-group">
                            <label htmlFor="email">
                                Company Email
                            </label>

                            <div className="company-input">
                                <Mail size={18} />

                                <input
                                    type="email"
                                    id="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="company@example.com"
                                />
                            </div>
                        </div>

                        {/* Phone */}
                        <div className="form-group">
                            <label htmlFor="phone">
                                Contact Number
                            </label>

                            <div className="company-input">
                                <Phone size={18} />

                                <input
                                    type="tel"
                                    id="phone"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    placeholder="Enter contact number"
                                />
                            </div>
                        </div>

                        {/* Website */}
                        <div className="form-group">
                            <label htmlFor="website">
                                Company Website
                            </label>

                            <div className="company-input">
                                <Globe size={18} />

                                <input
                                    type="url"
                                    id="website"
                                    name="website"
                                    value={formData.website}
                                    onChange={handleChange}
                                    placeholder="https://www.example.com"
                                />
                            </div>
                        </div>

                        {/* Location */}
                        <div className="form-group">
                            <label htmlFor="location">
                                Company Location *
                            </label>

                            <div className="company-input">
                                <MapPin size={18} />

                                <input
                                    type="text"
                                    id="location"
                                    name="location"
                                    value={formData.location}
                                    onChange={handleChange}
                                    placeholder="City, State, Country"
                                    required
                                />
                            </div>
                        </div>

                        {/* Company Size */}
                        <div className="form-group company-full-width">
                            <label htmlFor="companySize">
                                Company Size
                            </label>

                            <div className="company-input">
                                <Users size={18} />

                                <select
                                    id="companySize"
                                    name="companySize"
                                    value={formData.companySize}
                                    onChange={handleChange}
                                >
                                    <option value="">
                                        Select company size
                                    </option>

                                    <option value="1-10">
                                        1-10 employees
                                    </option>

                                    <option value="11-50">
                                        11-50 employees
                                    </option>

                                    <option value="51-200">
                                        51-200 employees
                                    </option>

                                    <option value="201-500">
                                        201-500 employees
                                    </option>

                                    <option value="501-1000">
                                        501-1000 employees
                                    </option>

                                    <option value="1000+">
                                        1000+ employees
                                    </option>
                                </select>
                            </div>
                        </div>

                        {/* Description */}
                        <div className="form-group company-full-width">
                            <label htmlFor="description">
                                About Company *
                            </label>

                            <textarea
                                id="description"
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                placeholder="Tell candidates about your company, its mission, culture and work environment..."
                                rows={6}
                                required
                            />
                        </div>

                    </div>

                    {/* Submit */}
                    <div className="company-form-actions">

                        <button
                            type="submit"
                            className="company-save-btn"
                            disabled={saving}
                        >
                            <Save size={18} />

                            {saving
                                ? "Saving..."
                                : company
                                    ? "Update Company Profile"
                                    : "Create Company Profile"}
                        </button>

                    </div>

                </form>

            </section>

        </div>
    );
}

export default CompanyProfile;
