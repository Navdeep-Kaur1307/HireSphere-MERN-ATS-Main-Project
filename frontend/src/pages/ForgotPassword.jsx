
import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, BriefcaseBusiness, Mail } from "lucide-react";

import API from "../api/axios";

function ForgotPassword() {
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!email.trim()) {
            setError("Please enter your registered email address.");
            return;
        }

        try {
            setLoading(true);
            setError("");
            setSuccess("");

            const response = await API.post("/auth/forgot-password", {
                email: email.trim()
            });

            setSuccess(
                response.data.message ||
                "Password reset instructions have been sent to your email."
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to process your request. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card forgot-card">

                <div className="auth-logo">
                    <BriefcaseBusiness size={30} />
                    <h1>HireSphere</h1>
                </div>

                <div className="auth-icon">
                    <Mail size={30} />
                </div>

                <div className="auth-heading">
                    <h2>Forgot Password?</h2>
                    <p>
                        Enter your registered email address to receive
                        password reset instructions.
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
                    <div className="form-group">
                        <label htmlFor="email">Email Address</label>

                        <input
                            type="email"
                            id="email"
                            placeholder="Enter your registered email"
                            value={email}
                            onChange={(event) => {
                                setEmail(event.target.value);
                                setError("");
                                setSuccess("");
                            }}
                            autoComplete="email"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="auth-submit-btn"
                        disabled={loading}
                    >
                        {loading
                            ? "Sending..."
                            : "Send Reset Instructions"}
                    </button>
                </form>

                <div className="auth-switch">
                    <Link to="/login">
                        <ArrowLeft size={16} />
                        Back to Login
                    </Link>
                </div>

                <p className="auth-tagline">
                    Connecting Talent with Opportunity.
                </p>
            </div>
        </div>
    );
}

export default ForgotPassword;
