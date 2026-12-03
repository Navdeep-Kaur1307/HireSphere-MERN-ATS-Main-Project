
import { useEffect, useState } from "react";
import {
    Users,
    Search,
    UserRound,
    Mail,
    Phone,
    ShieldCheck,
    ShieldAlert,
    Eye,
    RefreshCw,
    X
} from "lucide-react";

import API from "../api/axios";
import Loader from "../components/Loader";

function AdminUsers() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("all");
    const [statusFilter, setStatusFilter] = useState("all");

    const [selectedUser, setSelectedUser] = useState(null);
    const [showDetails, setShowDetails] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Fetch all users
    const fetchUsers = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/admin/users");

            const userList =
                response.data.users ||
                response.data.data ||
                [];

            setUsers(Array.isArray(userList) ? userList : []);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to fetch users."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    // Update account status
    const handleStatusChange = async (userId, currentStatus) => {
        const newStatus =
            currentStatus === "active" ? "suspended" : "active";

        const confirmed = window.confirm(
            `Are you sure you want to ${newStatus === "suspended" ? "suspend" : "activate"} this account?`
        );

        if (!confirmed) return;

        try {
            setError("");
            setSuccess("");

            const response = await API.patch(
                `/admin/users/${userId}/status`,
                { status: newStatus }
            );

            setUsers((previous) =>
                previous.map((user) =>
                    user._id === userId
                        ? {
                            ...user,
                            status: newStatus,
                            isSuspended: newStatus === "suspended"
                        }
                        : user
                )
            );

            setSuccess(
                response.data.message ||
                `User account ${newStatus} successfully.`
            );

            if (selectedUser?._id === userId) {
                setSelectedUser((previous) => ({
                    ...previous,
                    status: newStatus,
                    isSuspended: newStatus === "suspended"
                }));
            }

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update user status."
            );
        }
    };

    // Search and filters
    const filteredUsers = users.filter((user) => {
        const searchValue = search.toLowerCase();

        const matchesSearch =
            (user.name || "").toLowerCase().includes(searchValue) ||
            (user.email || "").toLowerCase().includes(searchValue) ||
            (user.phone || "").toLowerCase().includes(searchValue);

        const matchesRole =
            roleFilter === "all" ||
            (user.role || "").toLowerCase() === roleFilter;

        const userStatus =
            user.isSuspended || user.status === "suspended"
                ? "suspended"
                : "active";

        const matchesStatus =
            statusFilter === "all" ||
            userStatus === statusFilter;

        return matchesSearch && matchesRole && matchesStatus;
    });

    // Statistics
    const totalUsers = users.length;

    const candidates = users.filter(
        (user) => user.role === "candidate" || user.role === "user"
    ).length;

    const recruiters = users.filter(
        (user) => user.role === "recruiter"
    ).length;

    const suspendedUsers = users.filter(
        (user) =>
            user.isSuspended || user.status === "suspended"
    ).length;

    const getUserStatus = (user) => {
        return user.isSuspended || user.status === "suspended"
            ? "suspended"
            : "active";
    };

    if (loading) {
        return (
            <Loader
                message="Loading users..."
                fullScreen
            />
        );
    }

    return (
        <div className="admin-users-page page-container">

            {/* Heading */}
            <div className="admin-page-heading">
                <div>
                    <span className="page-eyebrow">
                        ADMIN CONTROL PANEL
                    </span>

                    <h1>User Management</h1>

                    <p>
                        Manage candidate and recruiter accounts on HireSphere.
                    </p>
                </div>

                <button
                    type="button"
                    className="admin-refresh-btn"
                    onClick={fetchUsers}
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
                    <div className="admin-stat-icon">
                        <Users size={23} />
                    </div>

                    <div>
                        <span>Total Users</span>
                        <h3>{totalUsers}</h3>
                    </div>
                </div>

                <div className="admin-stat-card">
                    <div className="admin-stat-icon">
                        <UserRound size={23} />
                    </div>

                    <div>
                        <span>Candidates</span>
                        <h3>{candidates}</h3>
                    </div>
                </div>

                <div className="admin-stat-card">
                    <div className="admin-stat-icon">
                        <ShieldCheck size={23} />
                    </div>

                    <div>
                        <span>Recruiters</span>
                        <h3>{recruiters}</h3>
                    </div>
                </div>

                <div className="admin-stat-card">
                    <div className="admin-stat-icon">
                        <ShieldAlert size={23} />
                    </div>

                    <div>
                        <span>Suspended</span>
                        <h3>{suspendedUsers}</h3>
                    </div>
                </div>

            </div>

            {/* Filters */}
            <div className="admin-users-toolbar">

                <div className="admin-search-box">
                    <Search size={19} />

                    <input
                        type="text"
                        placeholder="Search by name, email or phone..."
                        value={search}
                        onChange={(event) =>
                            setSearch(event.target.value)
                        }
                    />
                </div>

                <select
                    value={roleFilter}
                    onChange={(event) =>
                        setRoleFilter(event.target.value)
                    }
                >
                    <option value="all">All Roles</option>
                    <option value="candidate">Candidates</option>
                    <option value="user">Users</option>
                    <option value="recruiter">Recruiters</option>
                    <option value="admin">Admins</option>
                </select>

                <select
                    value={statusFilter}
                    onChange={(event) =>
                        setStatusFilter(event.target.value)
                    }
                >
                    <option value="all">All Status</option>
                    <option value="active">Active</option>
                    <option value="suspended">Suspended</option>
                </select>

            </div>

            {/* Users Table */}
            <div className="admin-table-container">

                <div className="admin-table-heading">
                    <div>
                        <h2>Platform Users</h2>
                        <p>
                            Showing {filteredUsers.length} of {totalUsers} users
                        </p>
                    </div>
                </div>

                {filteredUsers.length > 0 ? (
                    <div className="admin-table-scroll">

                        <table className="admin-table">

                            <thead>
                                <tr>
                                    <th>User</th>
                                    <th>Contact</th>
                                    <th>Role</th>
                                    <th>Verification</th>
                                    <th>Status</th>
                                    <th>Joined</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredUsers.map((user) => {
                                    const status = getUserStatus(user);

                                    return (
                                        <tr key={user._id}>

                                            <td>
                                                <div className="admin-user-info">

                                                    <div className="admin-user-avatar">
                                                        {(user.name || "U")
                                                            .charAt(0)
                                                            .toUpperCase()}
                                                    </div>

                                                    <div>
                                                        <strong>
                                                            {user.name || "Unknown User"}
                                                        </strong>

                                                        <small>
                                                            ID: {user._id}
                                                        </small>
                                                    </div>

                                                </div>
                                            </td>

                                            <td>
                                                <div className="admin-contact-info">
                                                    <span>
                                                        <Mail size={14} />
                                                        {user.email || "N/A"}
                                                    </span>

                                                    <span>
                                                        <Phone size={14} />
                                                        {user.phone || "N/A"}
                                                    </span>
                                                </div>
                                            </td>

                                            <td>
                                                <span className={`admin-role-badge role-${user.role}`}>
                                                    {user.role || "N/A"}
                                                </span>
                                            </td>

                                            <td>
                                                <span className={
                                                    user.isVerified
                                                        ? "admin-verification verified"
                                                        : "admin-verification unverified"
                                                }>
                                                    {user.isVerified
                                                        ? "Verified"
                                                        : "Unverified"}
                                                </span>
                                            </td>

                                            <td>
                                                <span className={`admin-status-badge admin-status-${status}`}>
                                                    {status}
                                                </span>
                                            </td>

                                            <td>
                                                {user.createdAt
                                                    ? new Date(
                                                        user.createdAt
                                                    ).toLocaleDateString()
                                                    : "N/A"}
                                            </td>

                                            <td>
                                                <div className="admin-action-buttons">

                                                    <button
                                                        type="button"
                                                        title="View User"
                                                        onClick={() => {
                                                            setSelectedUser(user);
                                                            setShowDetails(true);
                                                        }}
                                                    >
                                                        <Eye size={17} />
                                                    </button>

                                                    {user.role !== "admin" && (
                                                        <button
                                                            type="button"
                                                            title={
                                                                status === "active"
                                                                    ? "Suspend User"
                                                                    : "Activate User"
                                                            }
                                                            onClick={() =>
                                                                handleStatusChange(
                                                                    user._id,
                                                                    status
                                                                )
                                                            }
                                                        >
                                                            {status === "active" ? (
                                                                <ShieldAlert size={17} />
                                                            ) : (
                                                                <ShieldCheck size={17} />
                                                            )}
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
                        <Users size={42} />
                        <h3>No users found</h3>
                        <p>
                            Try changing your search or filters.
                        </p>
                    </div>
                )}

            </div>

            {/* User Details Modal */}
            {showDetails && selectedUser && (
                <div className="admin-modal-overlay">

                    <div className="admin-details-modal">

                        <div className="admin-modal-heading">
                            <div>
                                <h2>User Details</h2>
                                <p>Account information</p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setShowDetails(false)}
                                aria-label="Close details"
                            >
                                <X size={21} />
                            </button>
                        </div>

                        <div className="admin-user-details">

                            <div className="admin-user-avatar large">
                                {(selectedUser.name || "U")
                                    .charAt(0)
                                    .toUpperCase()}
                            </div>

                            <h3>{selectedUser.name || "Unknown User"}</h3>

                            <span className={`admin-role-badge role-${selectedUser.role}`}>
                                {selectedUser.role}
                            </span>

                            <div className="admin-detail-section">
                                <h4>Email</h4>
                                <p>{selectedUser.email || "N/A"}</p>
                            </div>

                            <div className="admin-detail-section">
                                <h4>Phone</h4>
                                <p>{selectedUser.phone || "N/A"}</p>
                            </div>

                            <div className="admin-detail-section">
                                <h4>Account Verification</h4>
                                <p>
                                    {selectedUser.isVerified
                                        ? "Email verified"
                                        : "Email not verified"}
                                </p>
                            </div>

                            <div className="admin-detail-section">
                                <h4>Account Status</h4>
                                <p>{getUserStatus(selectedUser)}</p>
                            </div>

                            <div className="admin-detail-section">
                                <h4>Joined Date</h4>
                                <p>
                                    {selectedUser.createdAt
                                        ? new Date(
                                            selectedUser.createdAt
                                        ).toLocaleString()
                                        : "N/A"}
                                </p>
                            </div>

                        </div>

                    </div>

                </div>
            )}

        </div>
    );
}

export default AdminUsers;
