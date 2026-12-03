const express = require("express");
const router = express.Router();

const {
    registerUser,
    verifyEmail,
    loginUser,
    forgotPassword,
    resetPassword
} = require("../controllers/authController");

console.log({
    registerUser: typeof registerUser,
    verifyEmail: typeof verifyEmail,
    loginUser: typeof loginUser,
    forgotPassword: typeof forgotPassword,
    resetPassword: typeof resetPassword
});

router.post("/register", registerUser);
router.post("/verify-email", verifyEmail);
router.post("/login", loginUser);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

module.exports = router;