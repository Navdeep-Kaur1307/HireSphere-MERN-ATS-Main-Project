
const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const {
    createCompany,
    getAllCompanies,
    getCompanyById,
    getMyCompanies,
    getMyCompany,
    updateCompany,
    deleteCompany,
    getAllCompaniesForAdmin,
    updateCompanyApproval
} = require("../controllers/companyController");

// Public: Get all approved companies
router.get("/", getAllCompanies);

// Recruiter: Get own primary company
router.get(
    "/my-company",
    protect,
    authorizeRoles("recruiter"),
    getMyCompany
);

// Recruiter: Get all own companies
router.get(
    "/my-companies",
    protect,
    authorizeRoles("recruiter"),
    getMyCompanies
);

// Admin: Get all companies
router.get(
    "/admin/all",
    protect,
    authorizeRoles("admin"),
    getAllCompaniesForAdmin
);

// Recruiter: Register company
router.post(
    "/",
    protect,
    authorizeRoles("recruiter"),
    createCompany
);

// Admin: Approve or reject company
router.patch(
    "/:id/approval",
    protect,
    authorizeRoles("admin"),
    updateCompanyApproval
);

// Public: Get company by ID
router.get("/:id", getCompanyById);

// Recruiter: Update company
router.put(
    "/:id",
    protect,
    authorizeRoles("recruiter"),
    updateCompany
);

// Recruiter: Delete company
router.delete(
    "/:id",
    protect,
    authorizeRoles("recruiter"),
    deleteCompany
);

module.exports = router;
