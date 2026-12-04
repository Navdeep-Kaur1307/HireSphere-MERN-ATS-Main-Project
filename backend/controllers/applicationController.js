
const mongoose = require("mongoose");

const Application = require("../models/applicationModel");
const Job = require("../models/jobModel");
const User = require("../models/userModel");
const Notification = require("../models/notificationModel");

// ==========================================
// HELPER FUNCTIONS
// ==========================================

// Pagination
const getPagination = (page, limit) => {
    const currentPage = Math.max(1, Number(page) || 1);
    const pageLimit = Math.min(100, Math.max(1, Number(limit) || 10));

    return {
        currentPage,
        pageLimit,
        skip: (currentPage - 1) * pageLimit
    };
};

// Validate MongoDB ID
const isValidId = (id) => mongoose.isValidObjectId(id);

// Create notification
// Notification failure should not cancel the main operation
const createNotification = async ({
    user,
    title,
    message,
    type = "application",
    link = ""
}) => {
    try {
        await Notification.create({
            user,
            title,
            message,
            type,
            link
        });
    } catch (error) {
        console.error("Notification Error:", error.message);
    }
};

// Handle errors
const handleError = (error, res, defaultMessage) => {
    console.error(defaultMessage, error);

    if (error.name === "ValidationError") {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }

    if (error.name === "CastError") {
        return res.status(400).json({
            success: false,
            message: "Invalid ID or data format"
        });
    }

    if (error.code === 11000) {
        return res.status(409).json({
            success: false,
            message: "You have already applied for this job"
        });
    }

    return res.status(500).json({
        success: false,
        message: defaultMessage
    });
};


// ==========================================
// APPLY FOR JOB
// ==========================================

const applyForJob = async (req, res) => {
    try {
        const { jobId } = req.params;
        const candidateId = req.user.id;
        const { coverLetter } = req.body;

        if (!isValidId(jobId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid job ID"
            });
        }

        // Find active job
        const job = await Job.findById(jobId);

        if (!job || !job.isActive) {
            return res.status(404).json({
                success: false,
                message: "Job not found or no longer available"
            });
        }

        // Check job deadline
        if (new Date(job.deadline) < new Date()) {
            return res.status(400).json({
                success: false,
                message: "Application deadline has expired"
            });
        }

        // Prevent recruiter from applying to own job
        if (job.recruiter.toString() === candidateId) {
            return res.status(403).json({
                success: false,
                message: "You cannot apply to your own job"
            });
        }

        // Check candidate
        const candidate = await User.findById(candidateId)
            .select("name email resume isActive isVerified");

        if (!candidate) {
            return res.status(404).json({
                success: false,
                message: "Candidate account not found"
            });
        }

        // Check duplicate application
        const existingApplication = await Application.findOne({
            job: jobId,
            candidate: candidateId
        });

        if (existingApplication) {
            return res.status(409).json({
                success: false,
                message: "You have already applied for this job"
            });
        }

        // Create application
        const application = await Application.create({
            job: jobId,
            candidate: candidateId,
            recruiter: job.recruiter,
            coverLetter: coverLetter || "",
            resume: candidate.resume || "",
            status: "applied"
        });

        // Notify recruiter
        await createNotification({
            user: job.recruiter,
            title: "New Job Application",
            message: `${candidate.name} has applied for ${job.title}`,
            type: "application",
            link: "/recruiter/applicants"
        });

        return res.status(201).json({
            success: true,
            message: "Job application submitted successfully",
            application
        });

    } catch (error) {
        return handleError(
            error,
            res,
            "Unable to submit job application"
        );
    }
};


// ==========================================
// GET CANDIDATE'S OWN APPLICATIONS
// ==========================================

const getMyApplications = async (req, res) => {
    try {
        const {
            page = 1,
            limit = 10,
            status
        } = req.query;

        const filter = {
            candidate: req.user.id
        };

        if (status) {
            filter.status = status;
        }

        const {
            currentPage,
            pageLimit,
            skip
        } = getPagination(page, limit);

        const [applications, totalApplications] = await Promise.all([
            Application.find(filter)
                .populate({
                    path: "job",
                    populate: {
                        path: "company"
                    }
                })
                .populate("recruiter", "name email")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(pageLimit),

            Application.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            totalApplications,
            currentPage,
            totalPages: Math.ceil(totalApplications / pageLimit),
            applications
        });

    } catch (error) {
        return handleError(
            error,
            res,
            "Unable to fetch your applications"
        );
    }
};


// ==========================================
// GET ALL RECRUITER APPLICATIONS
// ==========================================

const getRecruiterApplications = async (req, res) => {
    try {
        const {
            page = 1,
            limit = 10,
            status
        } = req.query;

        const filter = {
            recruiter: req.user.id
        };

        if (status) {
            filter.status = status;
        }

        const {
            currentPage,
            pageLimit,
            skip
        } = getPagination(page, limit);

        const [applications, totalApplications] = await Promise.all([
            Application.find(filter)
                .populate("candidate", "name email phone resume")
                .populate({
                    path: "job",
                    populate: {
                        path: "company"
                    }
                })
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(pageLimit),

            Application.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            totalApplications,
            currentPage,
            totalPages: Math.ceil(totalApplications / pageLimit),
            applications
        });

    } catch (error) {
        return handleError(
            error,
            res,
            "Unable to fetch recruiter applications"
        );
    }
};

const getJobApplications = async (req, res) => {
    try {
        const { jobId } = req.params;

        if (!isValidId(jobId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid job ID"
            });
        }

        // Verify job ownership
        const job = await Job.findOne({
            _id: jobId,
            recruiter: req.user.id
        });

        if (!job) {
            return res.status(404).json({
                success: false,
                message: "Job not found or you are not authorized"
            });
        }

        const {
            page = 1,
            limit = 10,
            status
        } = req.query;

        const filter = {
            job: jobId,
            recruiter: req.user.id
        };

        if (status) {
            filter.status = status;
        }

        const {
            currentPage,
            pageLimit,
            skip
        } = getPagination(page, limit);

        const [applications, totalApplications] = await Promise.all([
            Application.find(filter)
                .populate("candidate", "name email phone resume")
                .populate("job", "title location jobType")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(pageLimit),

            Application.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            totalApplications,
            currentPage,
            totalPages: Math.ceil(totalApplications / pageLimit),
            applications
        });

    } catch (error) {
        return handleError(
            error,
            res,
            "Unable to fetch job applications"
        );
    }
};

const updateApplicationStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!isValidId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid application ID"
            });
        }

        const allowedStatuses = [
            "reviewing",
            "shortlisted",
            "rejected",
            "interview",
            "hired"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid application status"
            });
        }

        // Recruiter can update only own applications
        const application = await Application.findOne({
            _id: id,
            recruiter: req.user.id
        });

        if (!application) {
            return res.status(404).json({
                success: false,
                message: "Application not found or you are not authorized"
            });
        }

        if (application.status === "withdrawn") {
            return res.status(400).json({
                success: false,
                message: "Withdrawn applications cannot be updated"
            });
        }

        application.status = status;
        application.reviewedAt = new Date();

        await application.save();

        // Notify candidate
        await createNotification({
            user: application.candidate,
            title: "Application Status Updated",
            message: `Your application status has been updated to ${status}`,
            type: "application",
            link: "/candidate/applications"
        });

        return res.status(200).json({
            success: true,
            message: "Application status updated successfully",
            application
        });

    } catch (error) {
        return handleError(
            error,
            res,
            "Unable to update application status"
        );
    }
};

const withdrawApplication = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid application ID"
            });
        }

        // Candidate can withdraw only own application
        const application = await Application.findOne({
            _id: id,
            candidate: req.user.id
        });

        if (!application) {
            return res.status(404).json({
                success: false,
                message: "Application not found"
            });
        }

        const withdrawableStatuses = [
            "applied",
            "reviewing",
            "shortlisted",
            "interview"
        ];

        if (!withdrawableStatuses.includes(application.status)) {
            return res.status(400).json({
                success: false,
                message: "This application cannot be withdrawn"
            });
        }

        application.status = "withdrawn";

        await application.save();

        // Notify recruiter
        await createNotification({
            user: application.recruiter,
            title: "Application Withdrawn",
            message: "A candidate has withdrawn their job application",
            type: "application",
            link: "/recruiter/applicants"
        });

        return res.status(200).json({
            success: true,
            message: "Application withdrawn successfully",
            application
        });

    } catch (error) {
        return handleError(
            error,
            res,
            "Unable to withdraw application"
        );
    }
};

module.exports = {
    applyForJob,
    getMyApplications,
    getRecruiterApplications,
    getJobApplications,
    updateApplicationStatus,
    withdrawApplication
};
