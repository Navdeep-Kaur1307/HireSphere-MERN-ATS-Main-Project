
const express = require("express");
const router = express.Router();

// Middleware
const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");
const { uploadResume } = require("../middleware/uploadMiddleware");

// Dashboard Controller
const {
    getCandidateDashboard
} = require("../controllers/dashboardController");

// User Controllers
const {
    getMyProfile,
    updateMyProfile,
    changePassword,
    getSavedJobs
} = require("../controllers/userController");

// Resume Controllers
const {
    uploadResume: uploadResumeController,
    getMyResume,
    deleteResume
} = require("../controllers/resumeController");

// Get Candidate Dashboard
router.get(
    "/dashboard",
    protect,
    authorizeRoles("candidate"),
    getCandidateDashboard
);

// Get logged-in user's profile
router.get(
    "/profile",
    protect,
    getMyProfile
);

// Update logged-in user's profile
router.put(
    "/profile",
    protect,
    updateMyProfile
);

// Change password
router.put(
    "/change-password",
    protect,
    changePassword
);

// Get logged-in candidate's saved jobs
router.get(
    "/saved-jobs",
    protect,
    authorizeRoles("candidate"),
    getSavedJobs
);

// Upload candidate resume
router.post(
    "/resume",
    protect,
    authorizeRoles("candidate"),
    uploadResume,
    uploadResumeController
);

// Download candidate resume
router.get(
    "/resume",
    protect,
    authorizeRoles("candidate"),
    getMyResume
);

// Delete candidate resume
router.delete(
    "/resume",
    protect,
    authorizeRoles("candidate"),
    deleteResume
);

module.exports = router;
