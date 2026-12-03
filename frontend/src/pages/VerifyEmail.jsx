
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { MailCheck, BriefcaseBusiness } from "lucide-react";
import API from "../api/axios";

const VerifyEmail = () => {

    const navigate = useNavigate();
    const location = useLocation();

    const [email, setEmail] = useState(
        location.state?.email || ""
    );

    const [otp, setOtp] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        const normalizedEmail = email.trim().toLowerCase();

        if (!normalizedEmail || !/^\d{6}$/.test(otp)) {
            setError("Please enter a valid email and 6-digit OTP.");
            return;
        }

        try {
            setLoading(true);

            const response = await API.post("/auth/verify-email", {
                email: normalizedEmail,
                otp: otp.trim()
            });

            setSuccess(response.data.message || "Email verified successfully!");

            navigate("/login", {
                replace: true,
                state: {
                    message: "Email verified successfully! Please login."
                }
            });

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Email verification failed. Please try again."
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
                            <BriefcaseBusiness size={28} />
                        </div>

                        <h1>Verify Your Email</h1>

                        <p>
                            Enter the 6-digit OTP sent to your email address.
                        </p>
                    </div>

                    {error && (
                        <div className="auth-error">
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="auth-success">
                            {success}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="auth-form">

                        <div className="form-group">
                            <label>Email Address</label>

                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Enter your registered email"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Verification OTP</label>

                            <input
                                type="text"
                                inputMode="numeric"
                                maxLength={6}
                                value={otp}
                                onChange={(e) =>
                                    setOtp(e.target.value.replace(/\D/g, ""))
                                }
                                placeholder="Enter 6-digit OTP"
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            className="auth-submit-btn"
                            disabled={loading}
                        >
                            <MailCheck size={18} />

                            {loading ? "Verifying..." : "Verify Email"}
                        </button>

                    </form>

                    <div className="auth-footer">
                        Already verified? <Link to="/login">Login</Link>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default VerifyEmail;
