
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
    getRecruiterJobs,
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

// Dashboard
router.get("/dashboard", getRecruiterDashboard);

// Jobs
router.post("/jobs", createJob);
router.get("/jobs", getRecruiterJobs);
router.put("/jobs/:id", updateJob);
router.delete("/jobs/:id", deleteJob);

// Applications
router.get("/jobs/:jobId/applications", getJobApplications);
router.patch("/applications/:id/status", updateApplicationStatus);

// Interviews
router.get("/interviews", getRecruiterInterviews);
router.post("/interviews", scheduleInterview);
router.put("/interviews/:id", updateInterview);
router.patch("/interviews/:id/status", updateInterviewStatus);
router.delete("/interviews/:id", cancelInterview);

module.exports = router;
