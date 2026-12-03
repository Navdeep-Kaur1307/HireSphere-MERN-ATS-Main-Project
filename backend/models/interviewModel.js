
const mongoose = require("mongoose");

const interviewSchema = new mongoose.Schema(
    {
        application: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Application",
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

        interviewDate: {
            type: Date,
            required: [true, "Interview date is required"]
        },

        interviewType: {
            type: String,
            enum: ["online", "onsite", "phone"],
            required: true
        },

        meetingLink: {
            type: String,
            trim: true,
            default: ""
        },

        location: {
            type: String,
            trim: true,
            default: ""
        },

        notes: {
            type: String,
            maxlength: 3000,
            default: ""
        },

        status: {
            type: String,
            enum: [
                "scheduled",
                "completed",
                "cancelled"
            ],
            default: "scheduled"
        }
    },
    {
        timestamps: true
    }
);

// Faster interview searches
interviewSchema.index({ candidate: 1, interviewDate: 1 });
interviewSchema.index({ recruiter: 1, interviewDate: 1 });
interviewSchema.index({ application: 1 });

module.exports = mongoose.model("Interview", interviewSchema);

