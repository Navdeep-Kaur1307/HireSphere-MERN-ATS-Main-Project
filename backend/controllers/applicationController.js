
const Application = require("../models/applicationModel");
const Job = require("../models/jobModel");
const Notification = require("../models/notificationModel");
const sendNotification = async (req, notificationData) => {
    try {
        const notification = await Notification.create(notificationData);

        const io = req.app.get("io");

        if (io) {
            io.to(notificationData.user.toString()).emit(
                "newNotification",
                notification
            );
        }

        return notification;

    } catch (error) {
        console.error("Notification Error:", error.message);
        return null;
    }
};


// ======================================
// CANDIDATE: APPLY FOR JOB
// ======================================

const applyForJob = async (req, res) => {
    try {
        const { coverLetter } = req.body;
        const { jobId } = req.params;

        const job = await Job.findById(jobId);

        if (!job || !job.isActive) {
            return res.status(404).json({
                success: false,
                message: "Job not found or no longer available"
            });
        }

        if (job.recruiter.toString() === req.user.id) {
            return res.status(403).json({
                success: false,
                message: "You cannot apply to your own job"
            });
        }

        const existingApplication = await Application.findOne({
            job: jobId,
            candidate: req.user.id
        });

        if (existingApplication) {
            return res.status(409).json({
                success: false,
                message: "You have already applied for this job"
            });
        }

        const application = await Application.create({
            job: jobId,
            candidate: req.user.id,
            recruiter: job.recruiter,
            coverLetter: coverLetter || ""
        });

        await sendNotification(req, {
            user: job.recruiter,
            title: "New Job Application",
            message: `${req.user.name || "A candidate"} has applied for ${job.title}.`,
            type: "application",
            link: "/recruiter/dashboard"
        });

        return res.status(201).json({
            success: true,
            message: "Job application submitted successfully",
            application
        });

    } catch (error) {
        console.error("Apply Job Error:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "You have already applied for this job"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Unable to submit application"
        });
    }
};


// ======================================
// CANDIDATE: GET MY APPLICATIONS
// ======================================

const getMyApplications = async (req, res) => {
    try {
        const applications = await Application.find({
            candidate: req.user.id
        })
            .populate("job")
            .populate("recruiter", "name email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            totalApplications: applications.length,
            applications
        });

    } catch (error) {
        console.error("Get My Applications Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch your applications"
        });
    }
};


// ======================================
// RECRUITER: GET ALL RECEIVED APPLICATIONS
// ======================================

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

        const currentPage = Math.max(1, Number(page) || 1);
        const pageLimit = Math.min(100, Math.max(1, Number(limit) || 10));
        const skip = (currentPage - 1) * pageLimit;

        const [applications, totalApplications] = await Promise.all([
            Application.find(filter)
                .populate("candidate", "name email phone skills experience resume")
                .populate("job", "title location jobType salary")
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
        console.error("Get Recruiter Applications Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch recruiter applications"
        });
    }
};


// ======================================
// RECRUITER: GET APPLICATIONS FOR ONE JOB
// ======================================

const getJobApplications = async (req, res) => {
    try {
        const { jobId } = req.params;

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

        const applications = await Application.find({
            job: jobId,
            recruiter: req.user.id
        })
            .populate(
                "candidate",
                "name email phone skills experience resume"
            )
            .populate("job", "title location jobType")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            totalApplications: applications.length,
            applications
        });

    } catch (error) {
        console.error("Get Job Applications Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch job applications"
        });
    }
};


// ======================================
// RECRUITER: UPDATE APPLICATION STATUS
// ======================================

const updateApplicationStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const { id } = req.params;

        const allowedStatuses = [
            "applied",
            "reviewing",
            "shortlisted",
            "rejected",
            "interview",
            "hired",
            "withdrawn"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid application status"
            });
        }

        const application = await Application.findById(id)
            .populate("job", "title recruiter");

        if (!application) {
            return res.status(404).json({
                success: false,
                message: "Application not found"
            });
        }

        if (
            !application.job ||
            !application.job.recruiter ||
            application.job.recruiter.toString() !== req.user.id
        ) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to update this application"
            });
        }

        const previousStatus = application.status;

        if (previousStatus === status) {
            return res.status(200).json({
                success: true,
                message: "Application already has this status",
                application
            });
        }

        application.status = status;

        if (status !== "applied" && status !== "withdrawn") {
            application.reviewedAt = new Date();
        }

        await application.save();

        const statusMessages = {
            reviewing: {
                title: "Application Under Review",
                message: `Your application for ${application.job.title} is now under review.`
            },
            shortlisted: {
                title: "Application Shortlisted",
                message: `Congratulations! Your application for ${application.job.title} has been shortlisted.`
            },
            rejected: {
                title: "Application Update",
                message: `Your application for ${application.job.title} was not selected.`
            },
            interview: {
                title: "Interview Status Updated",
                message: `Your application for ${application.job.title} has moved to the interview stage.`
            },
            hired: {
                title: "Congratulations! You Are Hired",
                message: `Congratulations! You have been selected for ${application.job.title}.`
            }
        };

        const notificationDetails = statusMessages[status];

        if (notificationDetails) {
            await sendNotification(req, {
                user: application.candidate,
                title: notificationDetails.title,
                message: notificationDetails.message,
                type: status === "interview" ? "interview" : "application",
                link: "/candidate/dashboard"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Application status updated successfully",
            application
        });

    } catch (error) {
        console.error("Update Application Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update application status"
        });
    }
};


// ======================================
// CANDIDATE: WITHDRAW APPLICATION
// ======================================

const withdrawApplication = async (req, res) => {
    try {
        const { id } = req.params;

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

        if (application.status === "withdrawn") {
            return res.status(400).json({
                success: false,
                message: "Application is already withdrawn"
            });
        }

        application.status = "withdrawn";
        await application.save();

        await sendNotification(req, {
            user: application.recruiter,
            title: "Application Withdrawn",
            message: "A candidate has withdrawn their job application.",
            type: "application",
            link: "/recruiter/dashboard"
        });

        return res.status(200).json({
            success: true,
            message: "Application withdrawn successfully",
            application
        });

    } catch (error) {
        console.error("Withdraw Application Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to withdraw application"
        });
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
