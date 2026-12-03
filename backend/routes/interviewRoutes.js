
const express = require("express");
const router = express.Router();

// Middleware
const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

// Controllers
const {
    scheduleInterview,
    getMyInterviews,
    getRecruiterInterviews,
    updateInterview,
    updateInterviewStatus,
    cancelInterview
} = require("../controllers/interviewController");

// Candidate Routes

// Get candidate interviews
router.get(
    "/candidate",
    protect,
    authorizeRoles("candidate"),
    getMyInterviews
);

// Alternative candidate interviews route
router.get(
    "/my-interviews",
    protect,
    authorizeRoles("candidate"),
    getMyInterviews
);

// Recruiter Routes
router.get(
    "/recruiter",
    protect,
    authorizeRoles("recruiter"),
    getRecruiterInterviews
);

// Schedule Interview
router.post(
    "/",
    protect,
    authorizeRoles("recruiter"),
    scheduleInterview
);

// Update Interview Details
router.put(
    "/:id",
    protect,
    authorizeRoles("recruiter"),
    updateInterview
);

// Update Interview Status
router.patch(
    "/:id/status",
    protect,
    authorizeRoles("recruiter"),
    updateInterviewStatus
);

// Cancel Interview
router.delete(
    "/:id",
    protect,
    authorizeRoles("recruiter"),
    cancelInterview
);

module.exports = router;
