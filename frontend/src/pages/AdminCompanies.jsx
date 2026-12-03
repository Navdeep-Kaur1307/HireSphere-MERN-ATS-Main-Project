
import { useEffect, useState } from "react";
import {
    Building2,
    Search,
    MapPin,
    Mail,
    Phone,
    Globe,
    Eye,
    CheckCircle,
    XCircle,
    RefreshCw,
    X,
    ShieldAlert
} from "lucide-react";

import API from "../api/axios";
import Loader from "../components/Loader";

function AdminCompanies() {
    const [companies, setCompanies] = useState([]);
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    const [selectedCompany, setSelectedCompany] = useState(null);
    const [showDetails, setShowDetails] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [processingId, setProcessingId] = useState(null);

    // Fetch companies
    const fetchCompanies = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/admin/companies");

            const companyList =
                response.data.companies ||
                response.data.data ||
                [];

            setCompanies(
                Array.isArray(companyList) ? companyList : []
            );

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to fetch companies."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCompanies();
    }, []);

    // Update company status
    const handleStatusChange = async (companyId, status) => {
        const action = status === "approved"
            ? "approve"
            : status === "rejected"
                ? "reject"
                : "suspend";

        const confirmed = window.confirm(
            `Are you sure you want to ${action} this company?`
        );

        if (!confirmed) return;

        try {
            setProcessingId(companyId);
            setError("");
            setSuccess("");

            const response = await API.patch(
                `/admin/companies/${companyId}/status`,
                { status }
            );

            setCompanies((previous) =>
                previous.map((company) =>
                    company._id === companyId
                        ? { ...company, status }
                        : company
                )
            );

            if (selectedCompany?._id === companyId) {
                setSelectedCompany((previous) => ({
                    ...previous,
                    status
                }));
            }

            setSuccess(
                response.data.message ||
                `Company ${action}d successfully.`
            );

        } catch (err) {
            setError(
                err.response?.data?.message ||
                `Unable to ${action} company.`
            );
        } finally {
            setProcessingId(null);
        }
    };

    // Normalize company status
    const getStatus = (company) => {
        return (
            company.status ||
            (company.isApproved ? "approved" : "pending")
        ).toLowerCase();
    };

    // Search and filter
    const filteredCompanies = companies.filter((company) => {
        const searchValue = search.toLowerCase();

        const matchesSearch =
            (company.name || "").toLowerCase().includes(searchValue) ||
            (company.industry || "").toLowerCase().includes(searchValue) ||
            (company.email || "").toLowerCase().includes(searchValue) ||
            (company.location || "").toLowerCase().includes(searchValue);

        const matchesStatus =
            statusFilter === "all" ||
            getStatus(company) === statusFilter;

        return matchesSearch && matchesStatus;
    });

    // Statistics
    const totalCompanies = companies.length;

    const approvedCompanies = companies.filter(
        (company) => getStatus(company) === "approved"
    ).length;

    const pendingCompanies = companies.filter(
        (company) => getStatus(company) === "pending"
    ).length;

    const rejectedCompanies = companies.filter(
        (company) => getStatus(company) === "rejected"
    ).length;

    const getStatusClass = (status) => {
        const classes = {
            approved: "admin-status-active",
            pending: "admin-status-pending",
            rejected: "admin-status-rejected",
            suspended: "admin-status-inactive"
        };

        return classes[status] || "admin-status-pending";
    };

    if (loading) {
        return (
            <Loader
                message="Loading companies..."
                fullScreen
            />
        );
    }

    return (
        <div className="admin-companies-page page-container">

            {/* Heading */}
            <div className="admin-page-heading">
                <div>
                    <span className="page-eyebrow">
                        ADMIN CONTROL PANEL
                    </span>

                    <h1>Company Management</h1>

                    <p>
                        Review company registrations and manage approvals.
                    </p>
                </div>

                <button
                    type="button"
                    className="admin-refresh-btn"
                    onClick={fetchCompanies}
                >
                    <RefreshCw size={17} />
                    Refresh
                </button>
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

            {/* Statistics */}
            <div className="admin-stats-grid">

                <div className="admin-stat-card">
                    <Building2 size={23} />
                    <div>
                        <span>Total Companies</span>
                        <h3>{totalCompanies}</h3>
                    </div>
                </div>

                <div className="admin-stat-card">
                    <CheckCircle size={23} />
                    <div>
                        <span>Approved</span>
                        <h3>{approvedCompanies}</h3>
                    </div>
                </div>

                <div className="admin-stat-card">
                    <ShieldAlert size={23} />
                    <div>
                        <span>Pending Approval</span>
                        <h3>{pendingCompanies}</h3>
                    </div>
                </div>

                <div className="admin-stat-card">
                    <XCircle size={23} />
                    <div>
                        <span>Rejected</span>
                        <h3>{rejectedCompanies}</h3>
                    </div>
                </div>

            </div>

            {/* Search and Filters */}
            <div className="admin-users-toolbar">

                <div className="admin-search-box">
                    <Search size={19} />

                    <input
                        type="text"
                        placeholder="Search company, industry or email..."
                        value={search}
                        onChange={(event) =>
                            setSearch(event.target.value)
                        }
                    />
                </div>

                <select
                    value={statusFilter}
                    onChange={(event) =>
                        setStatusFilter(event.target.value)
                    }
                >
                    <option value="all">All Companies</option>
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                    <option value="suspended">Suspended</option>
                </select>

            </div>

            {/* Companies List */}
            <div className="admin-table-container">

                <div className="admin-table-heading">
                    <div>
                        <h2>Registered Companies</h2>
                        <p>
                            Showing {filteredCompanies.length} of {totalCompanies} companies
                        </p>
                    </div>
                </div>

                {filteredCompanies.length > 0 ? (
                    <div className="admin-table-scroll">

                        <table className="admin-table">

                            <thead>
                                <tr>
                                    <th>Company</th>
                                    <th>Industry</th>
                                    <th>Contact</th>
                                    <th>Location</th>
                                    <th>Status</th>
                                    <th>Registered</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredCompanies.map((company) => {
                                    const status = getStatus(company);

                                    return (
                                        <tr key={company._id}>

                                            <td>
                                                <div className="admin-user-info">
                                                    <div className="admin-user-avatar">
                                                        {(company.name || "C")
                                                            .charAt(0)
                                                            .toUpperCase()}
                                                    </div>

                                                    <div>
                                                        <strong>
                                                            {company.name || "Unnamed Company"}
                                                        </strong>
                                                        <small>
                                                            {company.website || "Website not provided"}
                                                        </small>
                                                    </div>
                                                </div>
                                            </td>

                                            <td>
                                                {company.industry || "N/A"}
                                            </td>

                                            <td>
                                                <div className="admin-contact-info">
                                                    <span>
                                                        <Mail size={14} />
                                                        {company.email || "N/A"}
                                                    </span>

                                                    <span>
                                                        <Phone size={14} />
                                                        {company.phone || "N/A"}
                                                    </span>
                                                </div>
                                            </td>

                                            <td>
                                                <span className="admin-location">
                                                    <MapPin size={15} />
                                                    {company.location || "N/A"}
                                                </span>
                                            </td>

                                            <td>
                                                <span
                                                    className={`admin-status-badge ${getStatusClass(status)}`}
                                                >
                                                    {status}
                                                </span>
                                            </td>

                                            <td>
                                                {company.createdAt
                                                    ? new Date(company.createdAt).toLocaleDateString()
                                                    : "N/A"}
                                            </td>

                                            <td>
                                                <div className="admin-action-buttons">

                                                    <button
                                                        type="button"
                                                        title="View Details"
                                                        onClick={() => {
                                                            setSelectedCompany(company);
                                                            setShowDetails(true);
                                                        }}
                                                    >
                                                        <Eye size={17} />
                                                    </button>

                                                    {status === "pending" && (
                                                        <>
                                                            <button
                                                                type="button"
                                                                title="Approve"
                                                                disabled={processingId === company._id}
                                                                onClick={() =>
                                                                    handleStatusChange(
                                                                        company._id,
                                                                        "approved"
                                                                    )
                                                                }
                                                            >
                                                                <CheckCircle size={17} />
                                                            </button>

                                                            <button
                                                                type="button"
                                                                title="Reject"
                                                                disabled={processingId === company._id}
                                                                onClick={() =>
                                                                    handleStatusChange(
                                                                        company._id,
                                                                        "rejected"
                                                                    )
                                                                }
                                                            >
                                                                <XCircle size={17} />
                                                            </button>
                                                        </>
                                                    )}

                                                    {status === "approved" && (
                                                        <button
                                                            type="button"
                                                            title="Suspend"
                                                            disabled={processingId === company._id}
                                                            onClick={() =>
                                                                handleStatusChange(
                                                                    company._id,
                                                                    "suspended"
                                                                )
                                                            }
                                                        >
                                                            <ShieldAlert size={17} />
                                                        </button>
                                                    )}

                                                    {status === "suspended" && (
                                                        <button
                                                            type="button"
                                                            title="Approve again"
                                                            disabled={processingId === company._id}
                                                            onClick={() =>
                                                                handleStatusChange(
                                                                    company._id,
                                                                    "approved"
                                                                )
                                                            }
                                                        >
                                                            <CheckCircle size={17} />
                                                        </button>
                                                    )}

                                                </div>
                                            </td>

                                        </tr>
                                    );
                                })}
                            </tbody>

                        </table>

                    </div>
                ) : (
                    <div className="admin-empty-state">
                        <Building2 size={42} />
                        <h3>No companies found</h3>
                        <p>
                            Try changing your search or status filter.
                        </p>
                    </div>
                )}

            </div>

            {/* Company Details Modal */}
            {showDetails && selectedCompany && (
                <div className="admin-modal-overlay">

                    <div className="admin-details-modal">

                        <div className="admin-modal-heading">
                            <div>
                                <h2>Company Details</h2>
                                <p>Registration information</p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setShowDetails(false)}
                                aria-label="Close details"
                            >
                                <X size={21} />
                            </button>
                        </div>

                        <div className="admin-company-details">

                            <div className="admin-user-avatar large">
                                {(selectedCompany.name || "C")
                                    .charAt(0)
                                    .toUpperCase()}
                            </div>

                            <h3>{selectedCompany.name}</h3>

                            <span className={`admin-status-badge ${getStatusClass(getStatus(selectedCompany))}`}>
                                {getStatus(selectedCompany)}
                            </span>

                            <div className="admin-detail-section">
                                <h4>Industry</h4>
                                <p>{selectedCompany.industry || "N/A"}</p>
                            </div>

                            <div className="admin-detail-section">
                                <h4>Description</h4>
                                <p>{selectedCompany.description || "No description provided."}</p>
                            </div>

                            <div className="admin-detail-section">
                                <h4>Email</h4>
                                <p>{selectedCompany.email || "N/A"}</p>
                            </div>

                            <div className="admin-detail-section">
                                <h4>Phone</h4>
                                <p>{selectedCompany.phone || "N/A"}</p>
                            </div>

                            <div className="admin-detail-section">
                                <h4>Location</h4>
                                <p>{selectedCompany.location || "N/A"}</p>
                            </div>

                            <div className="admin-detail-section">
                                <h4>Website</h4>
                                {selectedCompany.website ? (
                                    <a
                                        href={selectedCompany.website}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        <Globe size={16} />
                                        Visit Website
                                    </a>
                                ) : (
                                    <p>Not provided</p>
                                )}
                            </div>

                            <div className="admin-detail-section">
                                <h4>Company Size</h4>
                                <p>{selectedCompany.companySize || "N/A"}</p>
                            </div>

                        </div>

                    </div>

                </div>
            )}

        </div>
    );
}

export default AdminCompanies;
