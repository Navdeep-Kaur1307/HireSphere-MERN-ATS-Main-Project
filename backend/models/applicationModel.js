
const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
    {
        job: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Job",
            required: true
        },

        candidate: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        recruiter: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        coverLetter: {
            type: String,
            trim: true,
            maxlength: 5000,
            default: ""
        },

        resume: {
            type: String,
            default: null
        },

        status: {
            type: String,
            enum: [
                "applied",
                "reviewing",
                "shortlisted",
                "rejected",
                "interview",
                "hired",
                "withdrawn"
            ],
            default: "applied"
        },

        appliedAt: {
            type: Date,
            default: Date.now
        },

        reviewedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

// Prevent duplicate applications for the same job
applicationSchema.index(
    { job: 1, candidate: 1 },
    { unique: true }
);

// Improve recruiter and candidate application searches
applicationSchema.index({ recruiter: 1, status: 1 });
applicationSchema.index({ candidate: 1, createdAt: -1 });
applicationSchema.index({ job: 1, createdAt: -1 });

module.exports = mongoose.model("Application", applicationSchema);
