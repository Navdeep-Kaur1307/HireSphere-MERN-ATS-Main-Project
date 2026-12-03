
const express = require("express");
const router = express.Router();

// Middleware
const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

// Dashboard controller
const {
    getAdminDashboard
} = require("../controllers/dashboardController");

// Company controllers
const {
    getAllCompaniesForAdmin,
    updateCompanyApproval
} = require("../controllers/companyController");

// Admin routes
// All routes require admin authentication
router.use(protect, authorizeRoles("admin"));

// Get admin dashboard statistics
router.get(
    "/dashboard",
    getAdminDashboard
);

// Get all companies
router.get(
    "/companies",
    getAllCompaniesForAdmin
);

// Approve or reject company (current model uses isApproved boolean)
router.patch(
    "/companies/:id/approval",
    updateCompanyApproval
);

module.exports = router;
