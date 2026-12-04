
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
    BriefcaseBusiness,
    Plus,
    Pencil,
    X
} from "lucide-react";

import API from "../api/axios";
import Loader from "../components/Loader";


const initialFormData = {
    name: "",
    industry: "",
    description: "",
    website: "",
    email: "",
    phone: "",
    location: "",
    companySize: "1-10"
};

function CompanyProfile() {
    const [companies, setCompanies] = useState([]);
    const [selectedCompanyId, setSelectedCompanyId] = useState("");

    const [formData, setFormData] = useState(initialFormData);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const selectedCompany =
        companies.find((item) => item._id === selectedCompanyId) || null;

    const fetchCompanies = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/companies/my-companies");

            const companyList = response.data.companies || [];

            setCompanies(companyList);

            if (companyList.length > 0) {
                const latestCompany = companyList[0];

                setSelectedCompanyId(latestCompany._id);
                setFormData({
                    ...initialFormData,
                    ...latestCompany
                });
            } else {
                setSelectedCompanyId("");
                setFormData(initialFormData);
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load company profiles."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCompanies();
    }, []);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));

        setError("");
        setSuccess("");
    };

    const handleSelectCompany = (company) => {
        setSelectedCompanyId(company._id);

        setFormData({
            ...initialFormData,
            ...company
        });

        setError("");
        setSuccess("");
    };

    const handleNewCompany = () => {
        setSelectedCompanyId("");
        setFormData(initialFormData);
        setError("");
        setSuccess("");
    };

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
                location: formData.location.trim(),
                companySize: formData.companySize
            };

            let response;

            if (selectedCompanyId) {
                response = await API.put(
                    `/companies/${selectedCompanyId}`,
                    payload
                );
            } else {
                response = await API.post("/companies", payload);
            }

            setSuccess(
                response.data.message ||
                "Company profile saved successfully."
            );

            await fetchCompanies();

            if (response.data.company?._id) {
                setSelectedCompanyId(response.data.company._id);
                setFormData({
                    ...initialFormData,
                    ...response.data.company
                });
            }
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
                message="Loading company profiles..."
                fullScreen
            />
        );
    }

    return (
        <div className="company-profile-page page-container">

            <div className="company-profile-heading">
                <div>
                    <span className="page-eyebrow">
                        RECRUITER WORKSPACE
                    </span>
                    <h1>Company Profiles</h1>
                    <p>
                        Manage multiple company profiles from one place.
                    </p>
                </div>

                <div className="company-heading-icon">
                    <Building2 size={38} />
                </div>
            </div>

            <div className="company-profile-layout">

                <aside className="company-list-card">
                    <div className="company-list-heading">
                        <div>
                            <h2>Your Companies</h2>
                            <p>{companies.length} registered companies</p>
                        </div>

                        <button
                            type="button"
                            className="company-add-btn"
                            onClick={handleNewCompany}
                        >
                            <Plus size={17} />
                            Add New
                        </button>
                    </div>

                    {companies.length === 0 ? (
                        <div className="company-list-empty">
                            <Building2 size={30} />
                            <p>No company profiles yet.</p>
                        </div>
                    ) : (
                        <div className="company-list">
                            {companies.map((item) => (
                                <button
                                    type="button"
                                    key={item._id}
                                    className={`company-list-item ${
                                        selectedCompanyId === item._id
                                            ? "selected"
                                            : ""
                                    }`}
                                    onClick={() =>
                                        handleSelectCompany(item)
                                    }
                                >
                                    <span className="company-list-icon">
                                        <Building2 size={21} />
                                    </span>

                                    <span className="company-list-info">
                                        <strong>{item.name}</strong>
                                        <small>{item.industry}</small>
                                    </span>

                                    <Pencil size={15} />
                                </button>
                            ))}
                        </div>
                    )}
                </aside>

                <section className="company-form-card">

                    <div className="company-form-heading">
                        <div>
                            <h2>
                                {selectedCompany
                                    ? "Update Company Information"
                                    : "Create New Company"}
                            </h2>
                            <p>
                                Add accurate details about your organization.
                            </p>
                        </div>

                        <FileText size={25} />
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

                    <form onSubmit={handleSubmit}>
                        <div className="company-form-grid">

                            <div className="form-group">
                                <label htmlFor="name">Company Name *</label>
                                <div className="company-input">
                                    <Building2 size={18} />
                                    <input
                                        id="name"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        placeholder="Enter company name"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label htmlFor="industry">Industry *</label>
                                <div className="company-input">
                                    <BriefcaseBusiness size={18} />
                                    <input
                                        id="industry"
                                        name="industry"
                                        value={formData.industry}
                                        onChange={handleChange}
                                        placeholder="e.g. Information Technology"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label htmlFor="email">Company Email</label>
                                <div className="company-input">
                                    <Mail size={18} />
                                    <input
                                        id="email"
                                        name="email"
                                        type="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        placeholder="company@example.com"
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label htmlFor="phone">Contact Number</label>
                                <div className="company-input">
                                    <Phone size={18} />
                                    <input
                                        id="phone"
                                        name="phone"
                                        type="tel"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        placeholder="Enter contact number"
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label htmlFor="website">Website</label>
                                <div className="company-input">
                                    <Globe size={18} />
                                    <input
                                        id="website"
                                        name="website"
                                        type="url"
                                        value={formData.website}
                                        onChange={handleChange}
                                        placeholder="https://example.com"
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label htmlFor="location">Location *</label>
                                <div className="company-input">
                                    <MapPin size={18} />
                                    <input
                                        id="location"
                                        name="location"
                                        value={formData.location}
                                        onChange={handleChange}
                                        placeholder="City, State, Country"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="form-group company-full-width">
                                <label htmlFor="companySize">Company Size</label>
                                <div className="company-input">
                                    <Users size={18} />
                                    <select
                                        id="companySize"
                                        name="companySize"
                                        value={formData.companySize}
                                        onChange={handleChange}
                                    >
                                        <option value="1-10">1-10 employees</option>
                                        <option value="11-50">11-50 employees</option>
                                        <option value="51-200">51-200 employees</option>
                                        <option value="201-500">201-500 employees</option>
                                        <option value="501-1000">501-1000 employees</option>
                                        <option value="1000+">1000+ employees</option>
                                    </select>
                                </div>
                            </div>

                            <div className="form-group company-full-width">
                                <label htmlFor="description">
                                    About Company *
                                </label>
                                <textarea
                                    id="description"
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    placeholder="Tell candidates about your company, mission and culture..."
                                    rows={6}
                                    required
                                />
                            </div>

                        </div>

                        <div className="company-form-actions">
                            {selectedCompany && (
                                <button
                                    type="button"
                                    className="company-cancel-btn"
                                    onClick={handleNewCompany}
                                >
                                    <Plus size={17} />
                                    New Company
                                </button>
                            )}

                            <button
                                type="submit"
                                className="company-save-btn"
                                disabled={saving}
                            >
                                <Save size={18} />
                                {saving
                                    ? "Saving..."
                                    : selectedCompany
                                        ? "Update Company"
                                        : "Create Company"}
                            </button>
                        </div>
                    </form>
                </section>
            </div>
        </div>
    );
}

export default CompanyProfile;
