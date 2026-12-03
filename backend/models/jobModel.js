
const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, "Job title is required"],
            trim: true,
            minlength: 2,
            maxlength: 150
        },

        description: {
            type: String,
            required: [true, "Job description is required"],
            maxlength: 10000
        },

        company: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Company",
            required: true
        },

        recruiter: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        location: {
            type: String,
            required: [true, "Job location is required"],
            trim: true
        },

        jobType: {
            type: String,
            required: true,
            enum: [
                "full-time",
                "part-time",
                "internship",
                "contract",
                "remote"
            ]
        },

        experience: {
            type: String,
            required: true,
            enum: [
                "fresher",
                "0-1 years",
                "1-3 years",
                "3-5 years",
                "5-8 years",
                "8+ years"
            ]
        },

        salary: {
            min: {
                type: Number,
                min: 0,
                default: 0
            },

            max: {
                type: Number,
                min: 0,
                default: 0
            },

            currency: {
                type: String,
                default: "INR",
                uppercase: true
            }
        },

        skills: {
            type: [String],
            required: true,
            validate: {
                validator: (skills) => skills.length > 0,
                message: "At least one skill is required"
            }
        },

        vacancies: {
            type: Number,
            min: 1,
            default: 1
        },

        deadline: {
            type: Date,
            required: true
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

// Search and filtering indexes
jobSchema.index({ title: "text", description: "text", skills: "text" });
jobSchema.index({ location: 1 });
jobSchema.index({ jobType: 1 });
jobSchema.index({ experience: 1 });
jobSchema.index({ recruiter: 1 });
jobSchema.index({ company: 1 });
jobSchema.index({ isActive: 1, createdAt: -1 });

module.exports = mongoose.model("Job", jobSchema);
