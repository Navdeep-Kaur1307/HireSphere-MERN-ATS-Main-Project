
const express = require("express");
const router = express.Router();

// Middleware
const { protect } = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

// Controllers
const {
    createEvaluation,
    getCandidateEvaluations,
    getMyEvaluations,
    updateEvaluation,
    deleteEvaluation
} = require("../controllers/evaluationController");

// Recruiter: Get my evaluations
router.get(
    "/my-evaluations",
    protect,
    authorizeRoles("recruiter"),
    getMyEvaluations
);

// Recruiter/Admin: Get evaluations for a candidate
router.get(
    "/candidate/:candidateId",
    protect,
    authorizeRoles("recruiter", "admin"),
    getCandidateEvaluations
);

// Recruiter: Create candidate evaluation
router.post(
    "/",
    protect,
    authorizeRoles("recruiter"),
    createEvaluation
);

// Recruiter: Update evaluation
router.put(
    "/:id",
    protect,
    authorizeRoles("recruiter"),
    updateEvaluation
);

// Recruiter: Delete evaluation
router.delete(
    "/:id",
    protect,
    authorizeRoles("recruiter"),
    deleteEvaluation
);

module.exports = router;
