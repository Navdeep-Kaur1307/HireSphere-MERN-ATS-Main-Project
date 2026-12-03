
import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
    Eye,
    EyeOff,
    LogIn,
    BriefcaseBusiness
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

function Login() {
    const navigate = useNavigate();
    const location = useLocation();

    const { login } = useAuth();

    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [successMessage] = useState(
        location.state?.message || ""
    );

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData(previous => ({
            ...previous,
            [name]: value
        }));

        setError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");

        if (!formData.email.trim() || !formData.password) {
            setError("Please enter email and password.");
            return;
        }

        try {
            setLoading(true);

            const response = await login({
                email: formData.email.trim().toLowerCase(),
                password: formData.password
            });

            const user = response?.user ||
                JSON.parse(localStorage.getItem("user") || "null");

            if (!user) {
                throw new Error("User data was not received.");
            }

            if (user.role === "admin") {
                navigate("/admin/dashboard", { replace: true });
            } else if (user.role === "recruiter") {
                navigate("/recruiter/dashboard", { replace: true });
            } else {
                navigate("/candidate/dashboard", { replace: true });
            }

        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Login failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-container">
                <div className="auth-card">

                    <div className="auth-header">
                        <div className="auth-logo">
                            <BriefcaseBusiness size={27} />
                        </div>

                        <h1>Welcome Back!</h1>
                        <p>Login to your HireSphere account</p>
                    </div>

                    {successMessage && (
                        <div className="auth-success" role="status">
                            {successMessage}
                        </div>
                    )}

                    {error && (
                        <div className="auth-error" role="alert">
                            {error}
                        </div>
                    )}

                    <form className="auth-form" onSubmit={handleSubmit}>

                        <div className="form-group">
                            <label htmlFor="email">Email Address</label>

                            <input
                                type="email"
                                id="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="Enter your email"
                                autoComplete="email"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="password">Password</label>

                            <div className="password-input-wrapper">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    id="password"
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="Enter your password"
                                    autoComplete="current-password"
                                    required
                                />

                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() =>
                                        setShowPassword(previous => !previous)
                                    }
                                    aria-label="Toggle password visibility"
                                >
                                    {showPassword
                                        ? <EyeOff size={18} />
                                        : <Eye size={18} />
                                    }
                                </button>
                            </div>
                        </div>

                        <div className="auth-options">
                            <span></span>

                            <Link
                                to="/forgot-password"
                                className="auth-link"
                            >
                                Forgot Password?
                            </Link>
                        </div>

                        <button
                            className="auth-submit-btn"
                            type="submit"
                            disabled={loading}
                        >
                            {loading ? (
                                "Logging in..."
                            ) : (
                                <>
                                    <LogIn size={18} />
                                    Login
                                </>
                            )}
                        </button>

                    </form>

                    <div className="auth-footer">
                        Don't have an account?
                        <Link to="/register">Register</Link>
                    </div>

                    <div className="auth-footer">
                        Connecting Talent with Opportunity.
                    </div>

                </div>
            </div>
        </div>
    );
}

export default Login;
