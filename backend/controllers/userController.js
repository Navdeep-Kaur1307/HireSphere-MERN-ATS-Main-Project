
const User = require("../models/userModel");
const Job = require("../models/jobModel");
const bcrypt = require("bcryptjs");

// Get Logged-in User Profile
const getMyProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Profile fetched successfully",
            user
        });

    } catch (error) {
        console.error("Get Profile Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch profile"
        });
    }
};

// Update User Profile
const updateMyProfile = async (req, res) => {
    try {
        const {
            name,
            phone,
            bio,
            skills,
            experience,
            profileImage
        } = req.body;

        const allowedUpdates = {};

        if (name !== undefined) allowedUpdates.name = name.trim();
        if (phone !== undefined) allowedUpdates.phone = phone.trim();
        if (bio !== undefined) allowedUpdates.bio = bio;

        if (skills !== undefined) {
            if (!Array.isArray(skills)) {
                return res.status(400).json({
                    success: false,
                    message: "Skills must be an array"
                });
            }
            allowedUpdates.skills = skills;
        }

        if (experience !== undefined) {
            const years = Number(experience);

            if (!Number.isFinite(years) || years < 0) {
                return res.status(400).json({
                    success: false,
                    message: "Experience must be a valid non-negative number"
                });
            }
            allowedUpdates.experience = years;
        }

        if (profileImage !== undefined) {
            allowedUpdates.profileImage = profileImage;
        }

        if (Object.keys(allowedUpdates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "Please provide profile details to update"
            });
        }

        const user = await User.findByIdAndUpdate(
            req.user.id,
            { $set: allowedUpdates },
            { new: true, runValidators: true }
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            user
        });

    } catch (error) {
        console.error("Update Profile Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to update profile"
        });
    }
};

// Change Password
const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                success: false,
                message: "Current and new passwords are required"
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                success: false,
                message: "New password must be at least 8 characters"
            });
        }

        const user = await User.findById(req.user.id)
            .select("+password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const isMatch = await bcrypt.compare(
            currentPassword,
            user.password
        );

        if (!isMatch) {
            return res.status(400).json({
                success: false,
                message: "Current password is incorrect"
            });
        }

        user.password = await bcrypt.hash(newPassword, 12);
        await user.save();

        return res.status(200).json({
            success: true,
            message: "Password changed successfully"
        });

    } catch (error) {
        console.error("Change Password Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to change password"
        });
    }
};

// Get Saved Jobs
const getSavedJobs = async (req, res) => {
    try {
        const user = await User.findById(req.user.id)
            .populate("savedJobs");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Saved jobs fetched successfully",
            savedJobs: user.savedJobs
        });

    } catch (error) {
        console.error("Get Saved Jobs Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch saved jobs"
        });
    }
};

// Save Job
const saveJob = async (req, res) => {
    try {
        const { jobId } = req.body;

        if (!jobId) {
            return res.status(400).json({
                success: false,
                message: "Job ID is required"
            });
        }

        const job = await Job.findById(jobId);

        if (!job) {
            return res.status(404).json({
                success: false,
                message: "Job not found"
            });
        }

        const user = await User.findByIdAndUpdate(
            req.user.id,
            { $addToSet: { savedJobs: jobId } },
            { new: true }
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Job saved successfully"
        });

    } catch (error) {
        console.error("Save Job Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to save job"
        });
    }
};

// Remove Saved Job
const removeSavedJob = async (req, res) => {
    try {
        const { jobId } = req.params;

        const user = await User.findByIdAndUpdate(
            req.user.id,
            { $pull: { savedJobs: jobId } },
            { new: true }
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Job removed from saved jobs"
        });

    } catch (error) {
        console.error("Remove Saved Job Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to remove saved job"
        });
    }
};

module.exports = {
    getMyProfile,
    updateMyProfile,
    changePassword,
    getSavedJobs,
    saveJob,
    removeSavedJob
};
