
const express = require("express");
const router = express.Router();

const {
    getAllJobs,
    updateJobStatus,
    deleteJob,
    getAllUsers,
    updateUserStatus,
    deleteUser
} = require("../controllers/adminController");

const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const {
    getAdminDashboard
} = require("../controllers/dashboardController");

const {
    getAllCompaniesForAdmin,
    updateCompanyApproval
} = require("../controllers/companyController");

router.use(protect);
router.use(authorizeRoles("admin"));

router.get("/dashboard", getAdminDashboard);

router.get("/companies", getAllCompaniesForAdmin);
router.patch("/companies/:id/approval", updateCompanyApproval);

router.get("/users", getAllUsers);
router.patch("/users/:id/status", updateUserStatus);
router.delete("/users/:id", deleteUser);

router.get("/jobs", getAllJobs);
router.patch("/jobs/:id/status", updateJobStatus);
router.delete("/jobs/:id", deleteJob);

module.exports = router;
