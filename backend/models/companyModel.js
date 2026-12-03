
const mongoose = require("mongoose");

const companySchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Company name is required"],
            trim: true,
            minlength: 2,
            maxlength: 150
        },

        description: {
            type: String,
            required: [true, "Company description is required"],
            maxlength: 3000
        },

        website: {
            type: String,
            trim: true,
            default: ""
        },

        industry: {
            type: String,
            required: [true, "Industry is required"],
            trim: true
        },

        location: {
            type: String,
            required: [true, "Company location is required"],
            trim: true
        },

        companySize: {
            type: String,
            enum: [
                "1-10",
                "11-50",
                "51-200",
                "201-500",
                "501-1000",
                "1000+"
            ],
            default: "1-10"
        },

        logo: {
            type: String,
            default: ""
        },

        recruiter: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        isApproved: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

// Indexes for faster company searches
companySchema.index({ name: 1 });
companySchema.index({ industry: 1 });
companySchema.index({ location: 1 });
companySchema.index({ recruiter: 1 });

module.exports = mongoose.model("Company", companySchema);
