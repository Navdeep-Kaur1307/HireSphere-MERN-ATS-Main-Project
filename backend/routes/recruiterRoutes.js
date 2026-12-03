
const express = require("express");
const router = express.Router();

// Middleware
const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

// Dashboard controller
const {
    getRecruiterDashboard
} = require("../controllers/dashboardController");

// Job controllers
const {
    createJob,
    getAllJobs,
    updateJob,
    deleteJob
} = require("../controllers/jobController");

// Application controllers
const {
    getJobApplications,
    updateApplicationStatus
} = require("../controllers/applicationController");

// Interview controllers
const {
    scheduleInterview,
    getRecruiterInterviews,
    updateInterview,
    updateInterviewStatus,
    cancelInterview
} = require("../controllers/interviewController");

// All recruiter routes require recruiter authentication
router.use(protect, authorizeRoles("recruiter"));

// Get recruiter dashboard
router.get(
    "/dashboard",
    getRecruiterDashboard
);

// Create job
router.post(
    "/jobs",
    createJob
);

// Get all jobs
router.get(
    "/jobs",
    getAllJobs
);

// Update job
router.put(
    "/jobs/:id",
    updateJob
);

// Delete job
router.delete(
    "/jobs/:id",
    deleteJob
);

// Get applications for a job
router.get(
    "/jobs/:jobId/applications",
    getJobApplications
);

// Update application status
router.patch(
    "/applications/:id/status",
    updateApplicationStatus
);

// Get recruiter interviews
router.get(
    "/interviews",
    getRecruiterInterviews
);

// Schedule interview
router.post(
    "/interviews",
    scheduleInterview
);

// Update interview details
router.put(
    "/interviews/:id",
    updateInterview
);

// Update interview status
router.patch(
    "/interviews/:id/status",
    updateInterviewStatus
);

// Cancel interview
router.delete(
    "/interviews/:id",
    cancelInterview
);

module.exports = router;
