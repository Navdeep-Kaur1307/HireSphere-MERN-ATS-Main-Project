
const Job = require("../models/jobModel");

// Create Job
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
            deadline
        } = req.body;

        if (!title || !description || !company || !location || !jobType) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required job details"
            });
        }

        const job = await Job.create({
            title,
            description,
            company,
            location,
            jobType,
            salary,
            experience,
            skills,
            deadline,
            recruiter: req.user.id
        });

        return res.status(201).json({
            success: true,
            message: "Job created successfully",
            job
        });

    } catch (error) {
        console.error("Create Job Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to create job"
        });
    }
};


// Get All Active Jobs with Search and Filters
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

        if (search) {
            filter.$or = [
                { title: { $regex: search, $options: "i" } },
                { description: { $regex: search, $options: "i" } },
                { skills: { $regex: search, $options: "i" } }
            ];
        }

        if (location) {
            filter.location = {
                $regex: location,
                $options: "i"
            };
        }

        if (jobType) {
            filter.jobType = jobType;
        }

        if (experience) {
            filter.experience = experience;
        }

        const currentPage = Math.max(1, Number(page) || 1);
        const pageLimit = Math.min(100, Math.max(1, Number(limit) || 10));
        const skip = (currentPage - 1) * pageLimit;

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
        console.error("Get Jobs Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch jobs"
        });
    }
};


// Get Recruiter's Own Jobs
const getRecruiterJobs = async (req, res) => {
    try {
        const {
            page = 1,
            limit = 10,
            search,
            status
        } = req.query;

        const filter = {
            recruiter: req.user.id
        };

        if (search) {
            filter.$or = [
                { title: { $regex: search, $options: "i" } },
                { description: { $regex: search, $options: "i" } }
            ];
        }

        if (status === "active") {
            filter.isActive = true;
        } else if (status === "inactive") {
            filter.isActive = false;
        }

        const currentPage = Math.max(1, Number(page) || 1);
        const pageLimit = Math.min(100, Math.max(1, Number(limit) || 10));
        const skip = (currentPage - 1) * pageLimit;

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
        console.error("Get Recruiter Jobs Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch recruiter jobs"
        });
    }
};


// Get Single Job
const getJobById = async (req, res) => {
    try {
        const job = await Job.findById(req.params.id)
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
        console.error("Get Job Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch job details"
        });
    }
};


// Update Job
const updateJob = async (req, res) => {
    try {
        const allowedFields = [
            "title",
            "description",
            "location",
            "jobType",
            "salary",
            "experience",
            "skills",
            "deadline",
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

        const job = await Job.findOneAndUpdate(
            {
                _id: req.params.id,
                recruiter: req.user.id
            },
            { $set: updates },
            {
                new: true,
                runValidators: true
            }
        );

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
        console.error("Update Job Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update job"
        });
    }
};


// Delete Job
const deleteJob = async (req, res) => {
    try {
        const job = await Job.findOneAndDelete({
            _id: req.params.id,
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
        console.error("Delete Job Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to delete job"
        });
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
