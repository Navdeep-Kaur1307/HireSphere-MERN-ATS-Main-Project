
import { useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import {
    LockKeyhole,
    Mail,
    ShieldCheck,
    Eye,
    EyeOff,
    ArrowLeft
} from "lucide-react";

import API from "../api/axios";

function ResetPassword() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    const [formData, setFormData] = useState({
        email: searchParams.get("email") || "",
        otp: "",
        password: "",
        confirmPassword: ""
    });

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));

        setError("");
        setSuccess("");
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setError("");
        setSuccess("");

        if (!/^\d{6}$/.test(formData.otp)) {
            setError("Please enter a valid 6-digit OTP.");
            return;
        }

        if (formData.password.length < 8) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        try {
            setLoading(true);

            const response = await API.post("/auth/reset-password", {
                email: formData.email.trim(),
                otp: formData.otp.trim(),
                password: formData.password
            });

            setSuccess(
                response.data.message ||
                "Password reset successfully!"
            );

            setTimeout(() => {
                navigate("/login");
            }, 1500);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to reset password. Please check your OTP."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">

            <div className="auth-container">

                {/* Left Section */}
                <div className="auth-info-panel">

                    <div className="auth-brand">
                        <LockKeyhole size={28} />
                        <span>HireSphere</span>
                    </div>

                    <div className="auth-info-content">
                        <span className="auth-eyebrow">
                            ACCOUNT SECURITY
                        </span>

                        <h1>
                            Create a new password and get back to work.
                        </h1>

                        <p>
                            Secure your account with a new password
                            and continue connecting talent with opportunity.
                        </p>

                        <div className="auth-feature">
                            <ShieldCheck size={22} />
                            <span>Secure password reset</span>
                        </div>

                        <div className="auth-feature">
                            <LockKeyhole size={22} />
                            <span>Protected account access</span>
                        </div>
                    </div>

                </div>

                {/* Right Section */}
                <div className="auth-form-panel">

                    <div className="auth-form-header">
                        <h2>Reset Password</h2>
                        <p>
                            Enter your OTP and create your new password.
                        </p>
                    </div>

                    {error && (
                        <div className="auth-error" role="alert">
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="auth-success" role="status">
                            {success}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>

                        {/* Email */}
                        <div className="form-group">
                            <label htmlFor="email">Email Address</label>

                            <div className="auth-input-wrapper">
                                <Mail size={19} />

                                <input
                                    type="email"
                                    id="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="Enter your registered email"
                                    required
                                />
                            </div>
                        </div>

                        {/* OTP */}
                        <div className="form-group">
                            <label htmlFor="otp">Verification OTP</label>

                            <div className="auth-input-wrapper">
                                <ShieldCheck size={19} />

                                <input
                                    type="text"
                                    id="otp"
                                    name="otp"
                                    value={formData.otp}
                                    onChange={handleChange}
                                    placeholder="Enter 6-digit OTP"
                                    maxLength={6}
                                    inputMode="numeric"
                                    autoComplete="one-time-code"
                                    required
                                />
                            </div>
                        </div>

                        {/* New Password */}
                        <div className="form-group">
                            <label htmlFor="password">New Password</label>

                            <div className="auth-input-wrapper">
                                <LockKeyhole size={19} />

                                <input
                                    type={showPassword ? "text" : "password"}
                                    id="password"
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="Enter new password"
                                    minLength={8}
                                    required
                                />

                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() =>
                                        setShowPassword(!showPassword)
                                    }
                                    aria-label={
                                        showPassword
                                            ? "Hide password"
                                            : "Show password"
                                    }
                                >
                                    {showPassword
                                        ? <EyeOff size={19} />
                                        : <Eye size={19} />
                                    }
                                </button>
                            </div>
                        </div>

                        {/* Confirm Password */}
                        <div className="form-group">
                            <label htmlFor="confirmPassword">
                                Confirm New Password
                            </label>

                            <div className="auth-input-wrapper">
                                <LockKeyhole size={19} />

                                <input
                                    type={
                                        showConfirmPassword
                                            ? "text"
                                            : "password"
                                    }
                                    id="confirmPassword"
                                    name="confirmPassword"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    placeholder="Confirm new password"
                                    minLength={8}
                                    required
                                />

                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() =>
                                        setShowConfirmPassword(
                                            !showConfirmPassword
                                        )
                                    }
                                    aria-label={
                                        showConfirmPassword
                                            ? "Hide password"
                                            : "Show password"
                                    }
                                >
                                    {showConfirmPassword
                                        ? <EyeOff size={19} />
                                        : <Eye size={19} />
                                    }
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="auth-submit-btn"
                            disabled={loading}
                        >
                            {loading
                                ? "Resetting Password..."
                                : "Reset Password"}
                        </button>

                    </form>

                    <div className="auth-bottom-link">
                        <Link to="/login">
                            <ArrowLeft size={16} />
                            Back to Login
                        </Link>
                    </div>

                </div>

            </div>

        </div>
    );
}

export default ResetPassword;
