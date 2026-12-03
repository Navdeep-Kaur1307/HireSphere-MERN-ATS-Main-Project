
const mongoose = require("mongoose");

const Company = require("../models/companyModel");
const Job = require("../models/jobModel");

// Validate MongoDB ObjectId
const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// Escape special regex characters
const escapeRegex = (value) => {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// Register Company
const createCompany = async (req, res) => {
    try {
        const {
            name,
            description,
            website,
            industry,
            location,
            companySize,
            logo
        } = req.body;

        if (
            !name?.trim() ||
            !description?.trim() ||
            !industry?.trim() ||
            !location?.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required company details"
            });
        }

        const existingCompany = await Company.findOne({
            name: {
                $regex: `^${escapeRegex(name.trim())}$`,
                $options: "i"
            },
            recruiter: req.user.id
        });

        if (existingCompany) {
            return res.status(409).json({
                success: false,
                message: "You have already registered this company"
            });
        }

        const company = await Company.create({
            name: name.trim(),
            description: description.trim(),
            website,
            industry: industry.trim(),
            location: location.trim(),
            companySize,
            logo,
            recruiter: req.user.id
        });

        return res.status(201).json({
            success: true,
            message: "Company registered successfully. Waiting for admin approval.",
            company
        });

    } catch (error) {
        console.error("Create Company Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to register company"
        });
    }
};

// Get All Approved Companies
const getAllCompanies = async (req, res) => {
    try {
        const {
            search,
            industry,
            location,
            page = 1,
            limit = 10
        } = req.query;

        const filter = { isApproved: true };

        if (search?.trim()) {
            filter.name = {
                $regex: escapeRegex(search.trim()),
                $options: "i"
            };
        }

        if (industry?.trim()) {
            filter.industry = {
                $regex: escapeRegex(industry.trim()),
                $options: "i"
            };
        }

        if (location?.trim()) {
            filter.location = {
                $regex: escapeRegex(location.trim()),
                $options: "i"
            };
        }

        const currentPage = Math.max(1, Number(page) || 1);
        const pageLimit = Math.min(100, Math.max(1, Number(limit) || 10));
        const skip = (currentPage - 1) * pageLimit;

        const [companies, totalCompanies] = await Promise.all([
            Company.find(filter)
                .populate("recruiter", "name email")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(pageLimit),

            Company.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            totalCompanies,
            currentPage,
            totalPages: Math.ceil(totalCompanies / pageLimit),
            companies
        });

    } catch (error) {
        console.error("Get Companies Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch companies"
        });
    }
};

// Get Single Approved Company
const getCompanyById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid company ID"
            });
        }

        const company = await Company.findOne({
            _id: id,
            isApproved: true
        }).populate("recruiter", "name email");

        if (!company) {
            return res.status(404).json({
                success: false,
                message: "Company not found"
            });
        }

        return res.status(200).json({
            success: true,
            company
        });

    } catch (error) {
        console.error("Get Company Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch company"
        });
    }
};

// Get Recruiter's Own Companies
const getMyCompanies = async (req, res) => {
    try {
        const companies = await Company.find({
            recruiter: req.user.id
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            totalCompanies: companies.length,
            companies
        });

    } catch (error) {
        console.error("Get My Companies Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch your companies"
        });
    }
};

// Get Recruiter's Primary Company
const getMyCompany = async (req, res) => {
    try {
        const company = await Company.findOne({
            recruiter: req.user.id
        }).sort({ createdAt: -1 });

        if (!company) {
            return res.status(404).json({
                success: false,
                message: "You have not registered a company yet"
            });
        }

        return res.status(200).json({
            success: true,
            company
        });

    } catch (error) {
        console.error("Get My Company Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch your company"
        });
    }
};

// Update Company
const updateCompany = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid company ID"
            });
        }

        const allowedFields = [
            "name",
            "description",
            "website",
            "industry",
            "location",
            "companySize",
            "logo"
        ];

        const updates = {};

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No valid company details provided"
            });
        }

        const company = await Company.findOne({
            _id: id,
            recruiter: req.user.id
        });

        if (!company) {
            return res.status(404).json({
                success: false,
                message: "Company not found or you are not authorized"
            });
        }

        if (
            updates.name !== undefined &&
            !updates.name.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Company name cannot be empty"
            });
        }

        const importantFields = [
            "name",
            "description",
            "industry",
            "location"
        ];

        const requiresApproval = importantFields.some(
            (field) =>
                updates[field] !== undefined &&
                updates[field] !== company[field]
        );

        Object.assign(company, updates);

        if (requiresApproval) {
            company.isApproved = false;
        }

        await company.save();

        return res.status(200).json({
            success: true,
            message: requiresApproval
                ? "Company updated. Admin approval is required again."
                : "Company updated successfully.",
            company
        });

    } catch (error) {
        console.error("Update Company Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to update company"
        });
    }
};

// Delete Company
const deleteCompany = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid company ID"
            });
        }

        const company = await Company.findOne({
            _id: id,
            recruiter: req.user.id
        });

        if (!company) {
            return res.status(404).json({
                success: false,
                message: "Company not found or you are not authorized"
            });
        }

        const existingJobs = await Job.countDocuments({
            company: company._id
        });

        if (existingJobs > 0) {
            return res.status(409).json({
                success: false,
                message: "This company has associated jobs. Close or delete those jobs before deleting the company.",
                totalJobs: existingJobs
            });
        }

        await Company.deleteOne({
            _id: company._id,
            recruiter: req.user.id
        });

        return res.status(200).json({
            success: true,
            message: "Company deleted successfully"
        });

    } catch (error) {
        console.error("Delete Company Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to delete company"
        });
    }
};

// Admin: Get All Companies
const getAllCompaniesForAdmin = async (req, res) => {
    try {
        const companies = await Company.find()
            .populate("recruiter", "name email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            totalCompanies: companies.length,
            companies
        });

    } catch (error) {
        console.error("Admin Get Companies Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch companies"
        });
    }
};

// Admin: Approve or Reject Company
const updateCompanyApproval = async (req, res) => {
    try {
        const { id } = req.params;
        const { isApproved } = req.body;

        if (!isValidId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid company ID"
            });
        }

        if (typeof isApproved !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "isApproved must be true or false"
            });
        }

        const company = await Company.findByIdAndUpdate(
            id,
            { $set: { isApproved } },
            {
                new: true,
                runValidators: true
            }
        );

        if (!company) {
            return res.status(404).json({
                success: false,
                message: "Company not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: isApproved
                ? "Company approved successfully"
                : "Company rejected successfully",
            company
        });

    } catch (error) {
        console.error("Company Approval Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to update company approval"
        });
    }
};

module.exports = {
    createCompany,
    getAllCompanies,
    getCompanyById,
    getMyCompanies,
    getMyCompany,
    updateCompany,
    deleteCompany,
    getAllCompaniesForAdmin,
    updateCompanyApproval
};
