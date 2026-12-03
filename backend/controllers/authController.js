
const User = require("../models/userModel");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const sendEmail = require("../utils/emailServices.js");

// Check User Model
if (!User || typeof User.findOne !== "function") {
    throw new Error(
        "User model is not loaded correctly. Check userModel.js export."
    );
}

// Generate JWT Token
const generateToken = (user) => {
    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is missing in backend .env");
    }

    return jwt.sign(
        {
            id: user._id,
            role: user.role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || "7d"
        }
    );
};

// Generate OTP and SHA-256 Hash
const generateOTP = () => {
    const otp = crypto.randomInt(100000, 1000000).toString();

    const otpHash = crypto
        .createHash("sha256")
        .update(otp)
        .digest("hex");

    return { otp, otpHash };
};

// Compare Entered OTP with Stored Hash
const compareOTP = (enteredOTP, storedOTPHash) => {
    if (
        typeof storedOTPHash !== "string" ||
        !/^[a-f0-9]{64}$/i.test(storedOTPHash)
    ) {
        return false;
    }

    const enteredHash = crypto
        .createHash("sha256")
        .update(enteredOTP)
        .digest("hex");

    return crypto.timingSafeEqual(
        Buffer.from(enteredHash, "hex"),
        Buffer.from(storedOTPHash, "hex")
    );
};

// Register User
const registerUser = async (req, res) => {
    try {
        const { name, email, password, phone, role } = req.body;

        if (!name || !email || !password || !phone || !role) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string" ||
            typeof role !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid input data"
            });
        }

        const normalizedEmail = email.toLowerCase().trim();
        const normalizedRole = role.toLowerCase().trim();

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(normalizedEmail)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters"
            });
        }

        if (!name.trim() || !String(phone).trim()) {
            return res.status(400).json({
                success: false,
                message: "Name and phone are required"
            });
        }

        const allowedRoles = ["candidate", "recruiter"];

        if (!allowedRoles.includes(normalizedRole)) {
            return res.status(400).json({
                success: false,
                message: "Invalid registration role"
            });
        }

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);
        const { otp, otpHash } = generateOTP();

        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            phone: String(phone).trim(),
            role: normalizedRole,
            isVerified: false,
            verificationOTPHash: otpHash,
            verificationOTPExpires: new Date(
                Date.now() + 10 * 60 * 1000
            )
        });

        try {
            await sendEmail({
                to: user.email,
                subject: "HireSphere - Email Verification OTP",
                html: `
                    <div style="font-family: Arial, sans-serif; padding: 25px; color: #25213b;">
                        <h2 style="color: #7045d8;">HireSphere</h2>
                        <h3>Email Verification</h3>

                        <p>Hello ${user.name},</p>

                        <p>
                            Thank you for registering with HireSphere.
                            Please verify your email using the OTP below.
                        </p>

                        <div style="
                            background: #f3efff;
                            padding: 18px;
                            text-align: center;
                            border-radius: 10px;
                            margin: 20px 0;
                        ">
                            <h1 style="
                                color: #7045d8;
                                letter-spacing: 8px;
                            ">
                                ${otp}
                            </h1>
                        </div>

                        <p>This OTP is valid for 10 minutes.</p>
                        <p>Regards,<br>HireSphere Team</p>
                    </div>
                `
            });
        } catch (emailError) {
            await User.deleteOne({ _id: user._id });
            throw emailError;
        }

        return res.status(201).json({
            success: true,
            message: "Registration successful. Please verify your email.",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role,
                isVerified: user.isVerified
            }
        });

    } catch (error) {
        console.error("REGISTRATION ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Registration failed. Please try again."
        });
    }
};

// Verify Email
const verifyEmail = async (req, res) => {
    try {
        const { email, otp } = req.body;

        if (
            !email ||
            typeof email !== "string" ||
            !otp
        ) {
            return res.status(400).json({
                success: false,
                message: "Email and OTP are required"
            });
        }

        const normalizedEmail = email.toLowerCase().trim();
        const normalizedOTP = String(otp).trim();

        if (!/^\d{6}$/.test(normalizedOTP)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid 6-digit OTP"
            });
        }

        const user = await User.findOne({
            email: normalizedEmail
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        if (user.isVerified) {
            return res.status(200).json({
                success: true,
                message: "Email is already verified"
            });
        }

        // OTP Debug Information
        console.log("VERIFY EMAIL DEBUG:", {
            email: normalizedEmail,
            otpLength: normalizedOTP.length,
            hashExists: !!user.verificationOTPHash,
            expiry: user.verificationOTPExpires,
            isExpired: user.verificationOTPExpires
                ? user.verificationOTPExpires.getTime() < Date.now()
                : true
        });

        if (
            !user.verificationOTPHash ||
            !user.verificationOTPExpires ||
            user.verificationOTPExpires.getTime() < Date.now()
        ) {
            return res.status(400).json({
                success: false,
                message: "OTP is invalid or expired"
            });
        }

        const isOTPValid = compareOTP(
            normalizedOTP,
            user.verificationOTPHash
        );

        console.log("OTP MATCH:", isOTPValid);

        if (!isOTPValid) {
            return res.status(400).json({
                success: false,
                message: "Incorrect OTP. Please try again."
            });
        }

        user.isVerified = true;
        user.verificationOTPHash = null;
        user.verificationOTPExpires = null;

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Email verified successfully. You can now login."
        });

    } catch (error) {
        console.error("VERIFY EMAIL ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Email verification failed"
        });
    }
};

// Login User
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (
            !email ||
            typeof email !== "string" ||
            !password ||
            typeof password !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        const normalizedEmail = email.toLowerCase().trim();

        const user = await User.findOne({
            email: normalizedEmail
        });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        if (user.isActive === false) {
            return res.status(403).json({
                success: false,
                message: "Your account has been deactivated"
            });
        }

        const isPasswordMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        if (!user.isVerified) {
            return res.status(403).json({
                success: false,
                message: "Please verify your email before logging in."
            });
        }

        const token = generateToken(user);

        return res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role
            }
        });

    } catch (error) {
        console.error("LOGIN ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Login failed"
        });
    }
};

// Forgot Password
const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        if (
            !email ||
            typeof email !== "string" ||
            !email.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Email address is required"
            });
        }

        const normalizedEmail = email.toLowerCase().trim();

        const user = await User.findOne({
            email: normalizedEmail
        });

        const genericMessage =
            "If your email is registered, a password reset OTP has been sent.";

        if (!user) {
            return res.status(200).json({
                success: true,
                message: genericMessage
            });
        }

        if (!user.isVerified) {
            return res.status(403).json({
                success: false,
                message: "Please verify your email first."
            });
        }

        const { otp, otpHash } = generateOTP();

        user.resetPasswordOTPHash = otpHash;
        user.resetPasswordOTPExpires = new Date(
            Date.now() + 10 * 60 * 1000
        );

        await user.save();

        try {
            await sendEmail({
                to: user.email,
                subject: "HireSphere - Password Reset OTP",
                html: `
                    <div style="font-family: Arial, sans-serif; padding: 25px; color: #25213b;">
                        <h2 style="color: #7045d8;">HireSphere</h2>
                        <h3>Password Reset Request</h3>

                        <p>Hello ${user.name},</p>

                        <p>
                            We received a request to reset your HireSphere
                            account password.
                        </p>

                        <div style="
                            background: #f3efff;
                            padding: 18px;
                            text-align: center;
                            border-radius: 10px;
                            margin: 20px 0;
                        ">
                            <h1 style="
                                color: #7045d8;
                                letter-spacing: 8px;
                            ">
                                ${otp}
                            </h1>
                        </div>

                        <p>This OTP is valid for 10 minutes.</p>
                        <p>If you did not request a password reset, ignore this email.</p>
                        <p>Regards,<br>HireSphere Team</p>
                    </div>
                `
            });
        } catch (emailError) {
            user.resetPasswordOTPHash = null;
            user.resetPasswordOTPExpires = null;

            await user.save();

            throw emailError;
        }

        return res.status(200).json({
            success: true,
            message: genericMessage
        });

    } catch (error) {
        console.error("FORGOT PASSWORD ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to send password reset OTP. Please try again."
        });
    }
};

// Reset Password
const resetPassword = async (req, res) => {
    try {
        const { email, otp, password } = req.body;

        if (
            !email ||
            typeof email !== "string" ||
            !otp ||
            !password ||
            typeof password !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Email, OTP and new password are required"
            });
        }

        const normalizedEmail = email.toLowerCase().trim();
        const normalizedOTP = String(otp).trim();

        if (!/^\d{6}$/.test(normalizedOTP)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid 6-digit OTP"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters"
            });
        }

        const user = await User.findOne({
            email: normalizedEmail
        });

        if (!user || !user.resetPasswordOTPHash) {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired OTP"
            });
        }

        if (
            !user.resetPasswordOTPExpires ||
            user.resetPasswordOTPExpires.getTime() < Date.now()
        ) {
            user.resetPasswordOTPHash = null;
            user.resetPasswordOTPExpires = null;

            await user.save();

            return res.status(400).json({
                success: false,
                message: "OTP has expired. Please request a new OTP."
            });
        }

        const isOTPValid = compareOTP(
            normalizedOTP,
            user.resetPasswordOTPHash
        );

        if (!isOTPValid) {
            return res.status(400).json({
                success: false,
                message: "Incorrect OTP. Please try again."
            });
        }

        user.password = await bcrypt.hash(password, 12);

        user.resetPasswordOTPHash = null;
        user.resetPasswordOTPExpires = null;

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Password reset successfully. Please login with your new password."
        });

    } catch (error) {
        console.error("RESET PASSWORD ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to reset password. Please try again."
        });
    }
};

// Export Controllers
module.exports = {
    registerUser,
    verifyEmail,
    loginUser,
    forgotPassword,
    resetPassword
};
