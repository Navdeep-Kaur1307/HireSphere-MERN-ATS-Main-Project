
const Job = require("../models/jobModel");
const User = require("../models/userModel");
const mongoose = require("mongoose");

const getAllJobs = async (req, res) => {
    try {
        const jobs = await Job.find()
            .populate("company", "name logo")
            .populate("recruiter", "name email")
            .sort({ createdAt: -1 });

        const formattedJobs = jobs.map((job) => {
            const jobData = job.toObject();

            let status = "active";

            if (!job.isActive) {
                status = "inactive";
            } else if (
                job.deadline &&
                new Date(job.deadline) < new Date()
            ) {
                status = "closed";
            }

            return {
                ...jobData,
                status
            };
        });

        return res.status(200).json({
            success: true,
            message: "Jobs fetched successfully",
            jobs: formattedJobs
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const updateJobStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid job ID"
            });
        }

        if (!["active", "inactive"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be active or inactive"
            });
        }

        const job = await Job.findById(id);

        if (!job) {
            return res.status(404).json({
                success: false,
                message: "Job not found"
            });
        }

        job.isActive = status === "active";
        await job.save();

        return res.status(200).json({
            success: true,
            message: `Job ${status} successfully`,
            job: {
                ...job.toObject(),
                status
            }
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const deleteJob = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid job ID"
            });
        }

        const job = await Job.findByIdAndDelete(id);

        if (!job) {
            return res.status(404).json({
                success: false,
                message: "Job not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Job deleted successfully"
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const getAllUsers = async (req, res) => {
    try {
        const users = await User.find()
            .select("-password -verificationOTP -resetPasswordOTP")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: users.length,
            users
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const updateUserStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
        }

        if (!["active", "suspended"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be active or suspended"
            });
        }

        const user = await User.findById(id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        if (user.role === "admin") {
            return res.status(403).json({
                success: false,
                message: "Admin account status cannot be changed"
            });
        }

        user.isActive = status === "active";
        await user.save();

        return res.status(200).json({
            success: true,
            message: `User ${status} successfully`,
            user
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
        }

        if (req.user._id.toString() === id) {
            return res.status(400).json({
                success: false,
                message: "You cannot delete your own account"
            });
        }

        const user = await User.findById(id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        if (user.role === "admin") {
            return res.status(403).json({
                success: false,
                message: "Admin account cannot be deleted"
            });
        }

        await User.findByIdAndDelete(id);

        return res.status(200).json({
            success: true,
            message: "User deleted successfully"
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    getAllJobs,
    updateJobStatus,
    deleteJob,
    getAllUsers,
    updateUserStatus,
    deleteUser
};
