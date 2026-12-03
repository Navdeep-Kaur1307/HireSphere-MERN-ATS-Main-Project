
import { useEffect, useState } from "react";
import {
    UserCircle,
    Mail,
    Phone,
    MapPin,
    BriefcaseBusiness,
    FileText,
    Save,
    Plus,
    X
} from "lucide-react";

import API from "../api/axios";
import Loader from "../components/Loader";
import { useAuth } from "../context/AuthContext";

function Profile() {
    const { user, updateUser } = useAuth();

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        location: "",
        headline: "",
        bio: "",
        skills: []
    });

    const [skillInput, setSkillInput] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Fetch candidate profile
    useEffect(() => {
        const fetchProfile = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await API.get("/users/profile");

                const profile =
                    response.data.user ||
                    response.data.profile ||
                    response.data.data ||
                    response.data;

                setFormData({
                    name: profile.name || "",
                    email: profile.email || "",
                    phone: profile.phone || "",
                    location: profile.location || "",
                    headline: profile.headline || "",
                    bio: profile.bio || "",
                    skills: Array.isArray(profile.skills)
                        ? profile.skills
                        : []
                });

            } catch (err) {
                // Use available authenticated user information as fallback
                setFormData((previous) => ({
                    ...previous,
                    name: user?.name || "",
                    email: user?.email || "",
                    phone: user?.phone || ""
                }));

                setError(
                    err.response?.data?.message ||
                    "Unable to load complete profile information."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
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

    // Add skill
    const handleAddSkill = () => {
        const skill = skillInput.trim();

        if (!skill) return;

        const alreadyExists = formData.skills.some(
            (item) => item.toLowerCase() === skill.toLowerCase()
        );

        if (alreadyExists) {
            setError("This skill has already been added.");
            return;
        }

        setFormData((previous) => ({
            ...previous,
            skills: [...previous.skills, skill]
        }));

        setSkillInput("");
        setError("");
        setSuccess("");
    };

    // Remove skill
    const handleRemoveSkill = (skillToRemove) => {
        setFormData((previous) => ({
            ...previous,
            skills: previous.skills.filter(
                (skill) => skill !== skillToRemove
            )
        }));
    };

    // Update profile
    const handleSubmit = async (event) => {
        event.preventDefault();

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            const response = await API.put("/users/profile", {
                name: formData.name.trim(),
                phone: formData.phone.trim(),
                location: formData.location.trim(),
                headline: formData.headline.trim(),
                bio: formData.bio.trim(),
                skills: formData.skills
            });

            const updatedProfile =
                response.data.user ||
                response.data.profile ||
                response.data.data;

            if (updatedProfile) {
                updateUser(updatedProfile);
            } else {
                updateUser({
                    name: formData.name.trim(),
                    phone: formData.phone.trim()
                });
            }

            setSuccess(
                response.data.message ||
                "Your profile has been updated successfully."
            );

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update your profile."
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <Loader
                message="Loading your profile..."
                fullScreen
            />
        );
    }

    return (
        <div className="profile-page page-container">

            {/* Page Heading */}
            <div className="profile-page-heading">
                <div>
                    <span className="page-eyebrow">
                        YOUR PROFESSIONAL IDENTITY
                    </span>

                    <h1>My Profile</h1>

                    <p>
                        Keep your professional information updated
                        to improve your hiring opportunities.
                    </p>
                </div>

                <div className="profile-heading-icon">
                    <UserCircle size={38} />
                </div>
            </div>

            {/* Profile Content */}
            <div className="profile-layout">

                {/* Profile Summary */}
                <aside className="profile-summary-card">
                    <div className="profile-avatar">
                        <UserCircle size={65} />
                    </div>

                    <h2>{formData.name || "Your Name"}</h2>

                    <p>
                        {formData.headline || "Candidate"}
                    </p>

                    <div className="profile-summary-divider"></div>

                    <div className="profile-summary-detail">
                        <Mail size={17} />
                        <span>{formData.email || "Email unavailable"}</span>
                    </div>

                    <div className="profile-summary-detail">
                        <Phone size={17} />
                        <span>{formData.phone || "Phone not added"}</span>
                    </div>

                    <div className="profile-summary-detail">
                        <MapPin size={17} />
                        <span>{formData.location || "Location not added"}</span>
                    </div>

                    <div className="profile-skills-summary">
                        <h3>Your Skills</h3>

                        {formData.skills.length > 0 ? (
                            <div className="profile-skills">
                                {formData.skills.map((skill) => (
                                    <span key={skill}>{skill}</span>
                                ))}
                            </div>
                        ) : (
                            <p>No skills added yet.</p>
                        )}
                    </div>
                </aside>

                {/* Edit Profile Form */}
                <section className="profile-form-card">

                    <div className="profile-form-heading">
                        <div>
                            <h2>Personal Information</h2>
                            <p>Update your account and professional details.</p>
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

                        <div className="profile-form-grid">

                            <div className="form-group">
                                <label htmlFor="name">Full Name</label>

                                <input
                                    type="text"
                                    id="name"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="Enter your full name"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="email">Email Address</label>

                                <input
                                    type="email"
                                    id="email"
                                    name="email"
                                    value={formData.email}
                                    disabled
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="phone">Phone Number</label>

                                <input
                                    type="tel"
                                    id="phone"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    placeholder="Enter phone number"
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="location">Location</label>

                                <input
                                    type="text"
                                    id="location"
                                    name="location"
                                    value={formData.location}
                                    onChange={handleChange}
                                    placeholder="Enter your location"
                                />
                            </div>

                            <div className="form-group profile-full-width">
                                <label htmlFor="headline">
                                    Professional Headline
                                </label>

                                <input
                                    type="text"
                                    id="headline"
                                    name="headline"
                                    value={formData.headline}
                                    onChange={handleChange}
                                    placeholder="Example: MERN Stack Developer"
                                />
                            </div>

                            <div className="form-group profile-full-width">
                                <label htmlFor="bio">About Me</label>

                                <textarea
                                    id="bio"
                                    name="bio"
                                    value={formData.bio}
                                    onChange={handleChange}
                                    placeholder="Write something about your experience and career goals..."
                                    rows={5}
                                />
                            </div>

                            {/* Skills */}
                            <div className="form-group profile-full-width">
                                <label htmlFor="skillInput">
                                    Professional Skills
                                </label>

                                <div className="profile-skill-input">
                                    <input
                                        type="text"
                                        id="skillInput"
                                        placeholder="Enter a skill"
                                        value={skillInput}
                                        onChange={(event) =>
                                            setSkillInput(event.target.value)
                                        }
                                        onKeyDown={(event) => {
                                            if (event.key === "Enter") {
                                                event.preventDefault();
                                                handleAddSkill();
                                            }
                                        }}
                                    />

                                    <button
                                        type="button"
                                        onClick={handleAddSkill}
                                    >
                                        <Plus size={18} />
                                        Add
                                    </button>
                                </div>

                                <div className="profile-skills">
                                    {formData.skills.map((skill) => (
                                        <span key={skill}>
                                            {skill}

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleRemoveSkill(skill)
                                                }
                                                aria-label={`Remove ${skill}`}
                                            >
                                                <X size={14} />
                                            </button>
                                        </span>
                                    ))}
                                </div>
                            </div>

                        </div>

                        <div className="profile-form-actions">
                            <button
                                type="submit"
                                className="profile-save-btn"
                                disabled={saving}
                            >
                                <Save size={18} />

                                {saving
                                    ? "Saving..."
                                    : "Save Changes"}
                            </button>
                        </div>

                    </form>

                </section>

            </div>

        </div>
    );
}

export default Profile;
