
const mongoose = require("mongoose");

const Job = require("../models/jobModel");
const Company = require("../models/companyModel");

// Escape special characters in search input
const escapeRegex = (value) => {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// Handle common database errors
const handleError = (error, res, defaultMessage) => {
    console.error(defaultMessage, error);

    if (error.name === "ValidationError") {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }

    if (error.name === "CastError") {
        return res.status(400).json({
            success: false,
            message: "Invalid ID or data format"
        });
    }

    if (error.code === 11000) {
        return res.status(409).json({
            success: false,
            message: "Duplicate record already exists"
        });
    }

    return res.status(500).json({
        success: false,
        message: defaultMessage
    });
};

// Pagination helper
const getPagination = (page, limit) => {
    const currentPage = Math.max(1, Number(page) || 1);

    const pageLimit = Math.min(
        100,
        Math.max(1, Number(limit) || 10)
    );

    return {
        currentPage,
        pageLimit,
        skip: (currentPage - 1) * pageLimit
    };
};

const createJob = async (req, res) => {
    try {
        const {
            title,
            description,
            company,
            location,
            jobType,
            salary,
            experience,
            skills,
            deadline,
            vacancies
        } = req.body;

        // Required field validation
        if (
            !title ||
            !description ||
            !company ||
            !location ||
            !jobType ||
            !experience ||
            !deadline ||
            !Array.isArray(skills) ||
            skills.length === 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required job details"
            });
        }

        // Validate company ID
        if (!mongoose.isValidObjectId(company)) {
            return res.status(400).json({
                success: false,
                message: "Invalid company ID"
            });
        }

        // Check whether company exists
        const existingCompany = await Company.findById(company);

        if (!existingCompany) {
            return res.status(404).json({
                success: false,
                message: "Company not found"
            });
        }

        // Validate deadline
        const jobDeadline = new Date(deadline);

        if (Number.isNaN(jobDeadline.getTime())) {
            return res.status(400).json({
                success: false,
                message: "Invalid job deadline"
            });
        }

        // Create job
        const job = await Job.create({
            title,
            description,
            company,
            location,
            jobType,
            salary,
            experience,
            skills,
            deadline: jobDeadline,
            vacancies,
            recruiter: req.user.id
        });

        return res.status(201).json({
            success: true,
            message: "Job created successfully",
            job
        });

    } catch (error) {
        return handleError(
            error,
            res,
            "Unable to create job"
        );
    }
};

const getAllJobs = async (req, res) => {
    try {
        const {
            search,
            location,
            jobType,
            experience,
            page = 1,
            limit = 10
        } = req.query;

        const filter = {
            isActive: true
        };

        // Search by title, description or skills
        if (search && search.trim()) {
            const searchRegex = new RegExp(
                escapeRegex(search.trim()),
                "i"
            );

            filter.$or = [
                { title: searchRegex },
                { description: searchRegex },
                { skills: searchRegex }
            ];
        }

        // Filter by location
        if (location && location.trim()) {
            filter.location = new RegExp(
                escapeRegex(location.trim()),
                "i"
            );
        }

        // Filter by job type
        if (jobType) {
            filter.jobType = jobType;
        }

        // Filter by experience
        if (experience) {
            filter.experience = experience;
        }

        const {
            currentPage,
            pageLimit,
            skip
        } = getPagination(page, limit);

        const [jobs, totalJobs] = await Promise.all([
            Job.find(filter)
                .populate("recruiter", "name email")
                .populate("company")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(pageLimit),

            Job.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            totalJobs,
            currentPage,
            totalPages: Math.ceil(totalJobs / pageLimit),
            jobs
        });

    } catch (error) {
        return handleError(
            error,
            res,
            "Unable to fetch jobs"
        );
    }
};

const getRecruiterJobs = async (req, res) => {
    try {
        const {
            page = 1,
            limit = 10,
            search,
            status
        } = req.query;

        // Recruiter can only access own jobs
        const filter = {
            recruiter: req.user.id
        };

        // Search jobs
        if (search && search.trim()) {
            const searchRegex = new RegExp(
                escapeRegex(search.trim()),
                "i"
            );

            filter.$or = [
                { title: searchRegex },
                { description: searchRegex }
            ];
        }

        // Filter by active/inactive status
        if (status === "active") {
            filter.isActive = true;
        } else if (status === "inactive") {
            filter.isActive = false;
        }

        const {
            currentPage,
            pageLimit,
            skip
        } = getPagination(page, limit);

        const [jobs, totalJobs] = await Promise.all([
            Job.find(filter)
                .populate("company")
                .populate("recruiter", "name email")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(pageLimit),

            Job.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            totalJobs,
            currentPage,
            totalPages: Math.ceil(totalJobs / pageLimit),
            jobs
        });

    } catch (error) {
        return handleError(
            error,
            res,
            "Unable to fetch recruiter jobs"
        );
    }
};

const getJobById = async (req, res) => {
    try {
        const { id } = req.params;

        // Validate Job ID
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid job ID"
            });
        }

        const job = await Job.findById(id)
            .populate("recruiter", "name email phone")
            .populate("company");

        if (!job || !job.isActive) {
            return res.status(404).json({
                success: false,
                message: "Job not found or no longer available"
            });
        }

        return res.status(200).json({
            success: true,
            job
        });

    } catch (error) {
        return handleError(
            error,
            res,
            "Unable to fetch job details"
        );
    }
};

const updateJob = async (req, res) => {
    try {
        const { id } = req.params;

        // Validate Job ID
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid job ID"
            });
        }

        // Only allowed fields can be updated
        const allowedFields = [
            "title",
            "description",
            "location",
            "jobType",
            "salary",
            "experience",
            "skills",
            "deadline",
            "vacancies",
            "isActive"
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
                message: "No valid fields provided for update"
            });
        }

        // Validate deadline if provided
        if (updates.deadline !== undefined) {
            const jobDeadline = new Date(updates.deadline);

            if (Number.isNaN(jobDeadline.getTime())) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid job deadline"
                });
            }

            updates.deadline = jobDeadline;
        }

        // Update only recruiter's own job
        const job = await Job.findOneAndUpdate(
            {
                _id: id,
                recruiter: req.user.id
            },
            {
                $set: updates
            },
            {
                new: true,
                runValidators: true
            }
        )
            .populate("company")
            .populate("recruiter", "name email");

        if (!job) {
            return res.status(404).json({
                success: false,
                message: "Job not found or you are not authorized"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Job updated successfully",
            job
        });

    } catch (error) {
        return handleError(
            error,
            res,
            "Unable to update job"
        );
    }
};

const deleteJob = async (req, res) => {
    try {
        const { id } = req.params;

        // Validate Job ID
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid job ID"
            });
        }

        // Recruiter can delete only own job
        const job = await Job.findOneAndDelete({
            _id: id,
            recruiter: req.user.id
        });

        if (!job) {
            return res.status(404).json({
                success: false,
                message: "Job not found or you are not authorized"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Job deleted successfully"
        });

    } catch (error) {
        return handleError(
            error,
            res,
            "Unable to delete job"
        );
    }
};

module.exports = {
    createJob,
    getAllJobs,
    getRecruiterJobs,
    getJobById,
    updateJob,
    deleteJob
};
