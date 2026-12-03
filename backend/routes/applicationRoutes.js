
const express = require("express");
const router = express.Router();

// Middleware
const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

// Controllers
const {
    applyForJob,
    getMyApplications,
    getRecruiterApplications,
    getJobApplications,
    updateApplicationStatus,
    withdrawApplication
} = require("../controllers/applicationController");


// ======================================
// CANDIDATE ROUTES
// ======================================

// Apply for a job
router.post(
    "/apply/:jobId",
    protect,
    authorizeRoles("candidate"),
    applyForJob
);

// Get candidate's applications
router.get(
    "/my-applications",
    protect,
    authorizeRoles("candidate"),
    getMyApplications
);

// Withdraw an application
router.patch(
    "/withdraw/:id",
    protect,
    authorizeRoles("candidate"),
    withdrawApplication
);


// ======================================
// RECRUITER ROUTES
// ======================================

// Get all applications received by logged-in recruiter
router.get(
    "/recruiter",
    protect,
    authorizeRoles("recruiter"),
    getRecruiterApplications
);

// Get applications for a particular job
router.get(
    "/job/:jobId",
    protect,
    authorizeRoles("recruiter"),
    getJobApplications
);

// Update application status
router.patch(
    "/status/:id",
    protect,
    authorizeRoles("recruiter"),
    updateApplicationStatus
);


module.exports = router;
