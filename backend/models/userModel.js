
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        password: {
            type: String,
            required: true,
            minlength: 8
        },

        phone: {
            type: String,
            required: true,
            trim: true
        },

        role: {
            type: String,
            enum: ["candidate", "recruiter", "admin"],
            default: "candidate"
        },

        resume: {
            type: String,
            default: ""
        },

        resumePublicId: {
            type: String,
            default: ""
        },

        savedJobs: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Job"
            }
        ],

        isVerified: {
            type: Boolean,
            default: false
        },

        verificationOTPHash: {
            type: String,
            default: null
        },

        verificationOTPExpires: {
            type: Date,
            default: null
        },

        resetPasswordOTPHash: {
            type: String,
            default: null
        },

        resetPasswordOTPExpires: {
            type: Date,
            default: null
        },

        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

const User = mongoose.model("User", userSchema);

module.exports = User;
