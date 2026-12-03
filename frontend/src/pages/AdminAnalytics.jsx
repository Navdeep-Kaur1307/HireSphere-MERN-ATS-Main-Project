
import { useEffect, useState } from "react";
import {
    Users,
    Building2,
    BriefcaseBusiness,
    FileText,
    RefreshCw
} from "lucide-react";

import {
    ResponsiveContainer,
    BarChart,
    Bar,
    LineChart,
    Line,
    PieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend
} from "recharts";

import API from "../api/axios";
import Loader from "../components/Loader";

function AdminAnalytics() {
    const [analytics, setAnalytics] = useState({
        stats: {},
        monthlyJobs: [],
        monthlyApplications: [],
        applicationStatus: []
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch analytics
    const fetchAnalytics = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/admin/analytics");

            const data = response.data.analytics || response.data;

            setAnalytics({
                stats: data.stats || {},
                monthlyJobs: Array.isArray(data.monthlyJobs)
                    ? data.monthlyJobs
                    : [],
                monthlyApplications: Array.isArray(data.monthlyApplications)
                    ? data.monthlyApplications
                    : [],
                applicationStatus: Array.isArray(data.applicationStatus)
                    ? data.applicationStatus
                    : []
            });

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load analytics."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAnalytics();
    }, []);

    const stats = analytics.stats;

    const statCards = [
        {
            title: "Total Users",
            value: stats.totalUsers ?? 0,
            icon: Users
        },
        {
            title: "Companies",
            value: stats.totalCompanies ?? 0,
            icon: Building2
        },
        {
            title: "Total Jobs",
            value: stats.totalJobs ?? 0,
            icon: BriefcaseBusiness
        },
        {
            title: "Applications",
            value: stats.totalApplications ?? 0,
            icon: FileText
        }
    ];

    const statusColors = [
        "#8054D9",
        "#22A06B",
        "#E6A23C",
        "#E05252",
        "#64748B"
    ];

    if (loading) {
        return (
            <Loader
                message="Loading platform analytics..."
                fullScreen
            />
        );
    }

    return (
        <div className="admin-analytics-page page-container">

            {/* Header */}
            <div className="dashboard-welcome-section">
                <div>
                    <span className="page-eyebrow">
                        ADMIN CONTROL PANEL
                    </span>

                    <h1>Platform Analytics</h1>

                    <p>
                        Track recruitment activity and platform performance.
                    </p>
                </div>

                <button
                    type="button"
                    className="admin-refresh-btn"
                    onClick={fetchAnalytics}
                >
                    <RefreshCw size={17} />
                    Refresh
                </button>
            </div>

            {error && (
                <div className="dashboard-error" role="alert">
                    {error}
                </div>
            )}

            {/* Statistics */}
            <div className="analytics-stats-grid">

                {statCards.map((item) => {
                    const Icon = item.icon;

                    return (
                        <div
                            className="analytics-stat-card"
                            key={item.title}
                        >
                            <div className="analytics-stat-icon">
                                <Icon size={23} />
                            </div>

                            <div>
                                <span>{item.title}</span>
                                <h2>{item.value}</h2>
                            </div>
                        </div>
                    );
                })}

            </div>

            {/* Job Trends */}
            <div className="analytics-charts-grid">

                <section className="analytics-chart-card">

                    <div className="analytics-chart-heading">
                        <div>
                            <h2>Monthly Job Postings</h2>
                            <p>Job posting activity over time</p>
                        </div>
                    </div>

                    <div className="analytics-chart">
                        {analytics.monthlyJobs.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={analytics.monthlyJobs}>
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        vertical={false}
                                    />

                                    <XAxis dataKey="month" />
                                    <YAxis allowDecimals={false} />

                                    <Tooltip />
                                    <Legend />

                                    <Bar
                                        dataKey="jobs"
                                        name="Jobs Posted"
                                        fill="#8054D9"
                                        radius={[6, 6, 0, 0]}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="analytics-empty">
                                No job posting data available.
                            </div>
                        )}
                    </div>

                </section>

                {/* Application Trends */}
                <section className="analytics-chart-card">

                    <div className="analytics-chart-heading">
                        <div>
                            <h2>Monthly Applications</h2>
                            <p>Candidate application trends</p>
                        </div>
                    </div>

                    <div className="analytics-chart">
                        {analytics.monthlyApplications.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={analytics.monthlyApplications}>
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        vertical={false}
                                    />

                                    <XAxis dataKey="month" />
                                    <YAxis allowDecimals={false} />

                                    <Tooltip />
                                    <Legend />

                                    <Line
                                        type="monotone"
                                        dataKey="applications"
                                        name="Applications"
                                        stroke="#8054D9"
                                        strokeWidth={3}
                                        dot={{ r: 4 }}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="analytics-empty">
                                No application data available.
                            </div>
                        )}
                    </div>

                </section>

            </div>

            {/* Application Status */}
            <section className="analytics-chart-card analytics-status-card">

                <div className="analytics-chart-heading">
                    <div>
                        <h2>Application Status Breakdown</h2>
                        <p>Distribution of candidate applications</p>
                    </div>
                </div>

                <div className="analytics-status-content">

                    <div className="analytics-pie-chart">
                        {analytics.applicationStatus.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={analytics.applicationStatus}
                                        dataKey="count"
                                        nameKey="status"
                                        cx="50%"
                                        cy="50%"
                                        outerRadius={110}
                                        innerRadius={65}
                                        paddingAngle={3}
                                    >
                                        {analytics.applicationStatus.map(
                                            (item, index) => (
                                                <Cell
                                                    key={`${item.status}-${index}`}
                                                    fill={statusColors[index % statusColors.length]}
                                                />
                                            )
                                        )}
                                    </Pie>

                                    <Tooltip />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="analytics-empty">
                                No application status data available.
                            </div>
                        )}
                    </div>

                    <div className="analytics-status-list">
                        {analytics.applicationStatus.map((item, index) => (
                            <div
                                className="analytics-status-item"
                                key={`${item.status}-${index}`}
                            >
                                <span
                                    className="analytics-status-dot"
                                    style={{
                                        backgroundColor:
                                            statusColors[index % statusColors.length]
                                    }}
                                />

                                <span>{item.status}</span>

                                <strong>{item.count}</strong>
                            </div>
                        ))}
                    </div>

                </div>

            </section>

        </div>
    );
}

export default AdminAnalytics;
