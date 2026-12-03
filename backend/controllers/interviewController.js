
const mongoose = require("mongoose");

const Interview = require("../models/interviewModel");
const Application = require("../models/applicationModel");
const Notification = require("../models/notificationModel");

// Validate MongoDB ObjectId
const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// Send Real-Time Notification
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

// Schedule Interview
const scheduleInterview = async (req, res) => {
    try {
        const {
            applicationId,
            interviewDate,
            interviewType,
            meetingLink,
            location,
            notes
        } = req.body;

        if (!applicationId || !interviewDate || !interviewType) {
            return res.status(400).json({
                success: false,
                message: "Application, interview date and type are required"
            });
        }

        if (!isValidId(applicationId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid application ID"
            });
        }

        const date = new Date(interviewDate);

        if (Number.isNaN(date.getTime()) || date <= new Date()) {
            return res.status(400).json({
                success: false,
                message: "Interview date must be a valid future date"
            });
        }

        const allowedTypes = ["online", "onsite", "phone"];

        if (!allowedTypes.includes(interviewType)) {
            return res.status(400).json({
                success: false,
                message: "Invalid interview type"
            });
        }

        if (
            interviewType === "online" &&
            !meetingLink?.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Meeting link is required for online interviews"
            });
        }

        const application = await Application.findById(applicationId)
            .populate("job", "title");

        if (!application) {
            return res.status(404).json({
                success: false,
                message: "Application not found"
            });
        }

        if (application.recruiter?.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to schedule this interview"
            });
        }

        if (!["shortlisted", "interview"].includes(application.status)) {
            return res.status(400).json({
                success: false,
                message: "Only shortlisted applications can be scheduled"
            });
        }

        const interview = await Interview.create({
            application: application._id,
            candidate: application.candidate,
            recruiter: req.user.id,
            interviewDate: date,
            interviewType,
            meetingLink,
            location,
            notes
        });

        application.status = "interview";
        await application.save();

        await sendNotification(req, {
            user: application.candidate,
            title: "Interview Scheduled",
            message: `An interview has been scheduled for ${application.job?.title || "your job application"}.`,
            type: "interview",
            link: "/candidate/dashboard"
        });

        return res.status(201).json({
            success: true,
            message: "Interview scheduled successfully",
            interview
        });

    } catch (error) {
        console.error("Schedule Interview Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to schedule interview"
        });
    }
};

// Get Candidate Interviews
const getMyInterviews = async (req, res) => {
    try {
        const interviews = await Interview.find({
            candidate: req.user.id
        })
            .populate({
                path: "application",
                populate: {
                    path: "job",
                    select: "title company location"
                }
            })
            .populate("recruiter", "name email")
            .sort({ interviewDate: 1 });

        return res.status(200).json({
            success: true,
            totalInterviews: interviews.length,
            interviews
        });

    } catch (error) {
        console.error("Get Candidate Interviews Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch interviews"
        });
    }
};

// Get Recruiter's Interviews
const getRecruiterInterviews = async (req, res) => {
    try {
        const {
            page = 1,
            limit = 10,
            status
        } = req.query;

        const currentPage = Math.max(1, Number(page) || 1);
        const pageLimit = Math.min(100, Math.max(1, Number(limit) || 10));
        const skip = (currentPage - 1) * pageLimit;

        const filter = {
            recruiter: req.user.id
        };

        if (status && ["scheduled", "completed", "cancelled"].includes(status)) {
            filter.status = status;
        }

        const [interviews, totalInterviews] = await Promise.all([
            Interview.find(filter)
                .populate("candidate", "name email phone")
                .populate({
                    path: "application",
                    populate: {
                        path: "job",
                        select: "title company location"
                    }
                })
                .sort({ interviewDate: 1 })
                .skip(skip)
                .limit(pageLimit),

            Interview.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            totalInterviews,
            currentPage,
            totalPages: Math.ceil(totalInterviews / pageLimit),
            interviews
        });

    } catch (error) {
        console.error("Get Recruiter Interviews Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch recruiter interviews"
        });
    }
};

// Update Interview
const updateInterview = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid interview ID"
            });
        }

        const allowedFields = [
            "interviewDate",
            "interviewType",
            "meetingLink",
            "location",
            "notes"
        ];

        const updates = {};

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No interview details provided for update"
            });
        }

        const interview = await Interview.findOne({
            _id: id,
            recruiter: req.user.id
        });

        if (!interview) {
            return res.status(404).json({
                success: false,
                message: "Interview not found or you are not authorized"
            });
        }

        if (interview.status !== "scheduled") {
            return res.status(400).json({
                success: false,
                message: "Only scheduled interviews can be updated"
            });
        }

        if (updates.interviewDate !== undefined) {
            const date = new Date(updates.interviewDate);

            if (Number.isNaN(date.getTime()) || date <= new Date()) {
                return res.status(400).json({
                    success: false,
                    message: "Please provide a valid future interview date"
                });
            }

            updates.interviewDate = date;
        }

        const allowedTypes = ["online", "onsite", "phone"];

        const finalInterviewType =
            updates.interviewType || interview.interviewType;

        const finalMeetingLink =
            updates.meetingLink !== undefined
                ? updates.meetingLink
                : interview.meetingLink;

        if (!allowedTypes.includes(finalInterviewType)) {
            return res.status(400).json({
                success: false,
                message: "Invalid interview type"
            });
        }

        if (
            finalInterviewType === "online" &&
            !finalMeetingLink?.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Meeting link is required for online interviews"
            });
        }

        Object.assign(interview, updates);
        await interview.save();

        await sendNotification(req, {
            user: interview.candidate,
            title: "Interview Updated",
            message: "Your interview details have been updated. Please check your interview schedule.",
            type: "interview",
            link: "/candidate/dashboard"
        });

        return res.status(200).json({
            success: true,
            message: "Interview updated successfully",
            interview
        });

    } catch (error) {
        console.error("Update Interview Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update interview"
        });
    }
};

// Update Interview Status
const updateInterviewStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!isValidId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid interview ID"
            });
        }

        const allowedStatuses = [
            "scheduled",
            "completed",
            "cancelled"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid interview status"
            });
        }

        const interview = await Interview.findOne({
            _id: id,
            recruiter: req.user.id
        });

        if (!interview) {
            return res.status(404).json({
                success: false,
                message: "Interview not found or you are not authorized"
            });
        }

        if (interview.status === status) {
            return res.status(200).json({
                success: true,
                message: "Interview already has this status",
                interview
            });
        }

        interview.status = status;
        await interview.save();

        const messages = {
            scheduled: {
                title: "Interview Scheduled",
                message: "Your interview has been marked as scheduled."
            },
            completed: {
                title: "Interview Completed",
                message: "Your interview has been marked as completed."
            },
            cancelled: {
                title: "Interview Cancelled",
                message: "Your scheduled interview has been cancelled."
            }
        };

        await sendNotification(req, {
            user: interview.candidate,
            title: messages[status].title,
            message: messages[status].message,
            type: "interview",
            link: "/candidate/dashboard"
        });

        return res.status(200).json({
            success: true,
            message: "Interview status updated successfully",
            interview
        });

    } catch (error) {
        console.error("Update Interview Status Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update interview status"
        });
    }
};

// Cancel Interview
const cancelInterview = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid interview ID"
            });
        }

        const interview = await Interview.findOne({
            _id: id,
            recruiter: req.user.id,
            status: "scheduled"
        });

        if (!interview) {
            return res.status(404).json({
                success: false,
                message: "Scheduled interview not found or already cancelled"
            });
        }

        interview.status = "cancelled";
        await interview.save();

        await sendNotification(req, {
            user: interview.candidate,
            title: "Interview Cancelled",
            message: "Your scheduled interview has been cancelled by the recruiter.",
            type: "interview",
            link: "/candidate/dashboard"
        });

        return res.status(200).json({
            success: true,
            message: "Interview cancelled successfully",
            interview
        });

    } catch (error) {
        console.error("Cancel Interview Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to cancel interview"
        });
    }
};

module.exports = {
    scheduleInterview,
    getMyInterviews,
    getRecruiterInterviews,
    updateInterview,
    updateInterviewStatus,
    cancelInterview
};
