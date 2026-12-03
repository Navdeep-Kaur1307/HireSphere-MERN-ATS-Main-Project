
import {
    BriefcaseBusiness,
    Mail,
    MapPin,
    ArrowUpRight
} from "lucide-react";

import {
    FaLinkedinIn,
    FaInstagram,
    FaGithub
} from "react-icons/fa";

import { FaXTwitter } from "react-icons/fa6";

import { Link } from "react-router-dom";

function Footer() {
    const currentYear = new Date().getFullYear();

    // Quick Navigation Links
    const quickLinks = [
        { name: "Home", path: "/" },
        { name: "Find Jobs", path: "/jobs" },
        { name: "Login", path: "/login" },
        { name: "Register", path: "/register" }
    ];

    // Candidate Navigation Links
    const candidateLinks = [
        { name: "My Dashboard", path: "/candidate/dashboard" },
        { name: "My Applications", path: "/my-applications" },
        { name: "Saved Jobs", path: "/saved-jobs" },
        { name: "My Interviews", path: "/my-interviews" }
    ];

    // Recruiter Navigation Links
    const recruiterLinks = [
        { name: "Recruiter Dashboard", path: "/recruiter/dashboard" },
        { name: "Manage Jobs", path: "/manage-jobs" },
        { name: "Applicants", path: "/applicants" },
        { name: "Company Profile", path: "/company-profile" }
    ];

    // Social Media Links
    const socialLinks = [
        {
            url: "https://www.linkedin.com/",
            label: "LinkedIn",
            icon: FaLinkedinIn
        },
        {
            url: "https://www.instagram.com/",
            label: "Instagram",
            icon: FaInstagram
        },
        {
            url: "https://github.com/",
            label: "GitHub",
            icon: FaGithub
        },
        {
            url: "https://x.com/",
            label: "X",
            icon: FaXTwitter
        }
    ];

    return (
        <footer className="footer" id="top">

            <div className="footer-container">

                {/* Footer Main Content */}

                <div className="footer-main">

                    {/* Brand Section */}

                    <div className="footer-brand">

                        <Link to="/" className="footer-logo">

                            <span className="footer-logo-icon">
                                <BriefcaseBusiness size={24} />
                            </span>

                            <span>
                                Hire<span>Sphere</span>
                            </span>

                        </Link>

                        <p className="footer-description">
                            Connecting Talent with Opportunity.
                            Discover career opportunities and connect
                            with the right people.
                        </p>

                        {/* Social Media Icons */}

                        <div className="footer-socials">

                            {socialLinks.map((social) => {
                                const SocialIcon = social.icon;

                                return (
                                    <a
                                        key={social.label}
                                        href={social.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label={social.label}
                                        title={social.label}
                                    >
                                        <SocialIcon size={20} />
                                    </a>
                                );
                            })}

                        </div>

                    </div>

                    {/* Quick Links */}

                    <div className="footer-column">

                        <h3>Quick Links</h3>

                        {quickLinks.map((link) => (
                            <Link
                                key={link.path}
                                to={link.path}
                            >
                                {link.name}
                            </Link>
                        ))}

                    </div>

                    {/* Candidate Links */}

                    <div className="footer-column">

                        <h3>For Candidates</h3>

                        {candidateLinks.map((link) => (
                            <Link
                                key={link.path}
                                to={link.path}
                            >
                                {link.name}
                            </Link>
                        ))}

                    </div>

                    {/* Recruiter Links */}

                    <div className="footer-column">

                        <h3>For Recruiters</h3>

                        {recruiterLinks.map((link) => (
                            <Link
                                key={link.path}
                                to={link.path}
                            >
                                {link.name}
                            </Link>
                        ))}

                    </div>

                </div>

                {/* Contact Section */}

                <div className="footer-contact">

                    <div>
                        <Mail size={18} />
                        <span>
                            Contact us through our support team
                        </span>
                    </div>

                    <div>
                        <MapPin size={18} />
                        <span>
                            Connecting opportunities worldwide
                        </span>
                    </div>

                </div>

                {/* Footer Bottom */}

                <div className="footer-bottom">

                    <p>
                        © {currentYear} HireSphere.
                        All rights reserved.
                    </p>

                    <div className="footer-bottom-links">

                        <Link to="/privacy-policy">
                            Privacy Policy
                        </Link>

                        <Link to="/terms">
                            Terms & Conditions
                        </Link>

                        <a href="#top">
                            Back to Top
                            <ArrowUpRight size={15} />
                        </a>

                    </div>

                </div>

            </div>

        </footer>
    );
}

export default Footer;
