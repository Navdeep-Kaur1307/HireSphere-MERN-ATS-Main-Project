
const express = require("express");
const router = express.Router();

// Authentication and role middleware
const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

// Job controllers
const {
    createJob,
    getAllJobs,
    getRecruiterJobs,
    getJobById,
    updateJob,
    deleteJob
} = require("../controllers/jobController");


// ======================================
// PUBLIC ROUTES
// ======================================

// Get all active jobs
router.get("/", getAllJobs);


// ======================================
// RECRUITER ROUTES
// ======================================

// Get all jobs created by logged-in recruiter
router.get(
    "/recruiter/my-jobs",
    protect,
    authorizeRoles("recruiter"),
    getRecruiterJobs
);

// Create a new job
router.post(
    "/",
    protect,
    authorizeRoles("recruiter"),
    createJob
);

// Update recruiter job
router.put(
    "/:id",
    protect,
    authorizeRoles("recruiter"),
    updateJob
);

// Delete recruiter job
router.delete(
    "/:id",
    protect,
    authorizeRoles("recruiter"),
    deleteJob
);


// ======================================
// PUBLIC JOB DETAILS
// ======================================

// Get single job by ID
router.get("/:id", getJobById);


module.exports = router;
