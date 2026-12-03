
const User = require("../models/userModel");
const Company = require("../models/companyModel");
const Job = require("../models/jobModel");
const Application = require("../models/applicationModel");
const Interview = require("../models/interviewModel");

// Admin Dashboard
const getAdminDashboard = async (req, res) => {
    try {
        const [
            totalUsers,
            totalCandidates,
            totalRecruiters,
            totalCompanies,
            pendingCompanies,
            approvedCompanies,
            totalJobs,
            activeJobs,
            expiredJobs,
            totalApplications,
            totalInterviews
        ] = await Promise.all([
            User.countDocuments(),

            User.countDocuments({
                role: "candidate"
            }),

            User.countDocuments({
                role: "recruiter"
            }),

            Company.countDocuments(),

            Company.countDocuments({
                isApproved: false
            }),

            Company.countDocuments({
                isApproved: true
            }),

            Job.countDocuments(),

            Job.countDocuments({
                isActive: true,
                deadline: { $gte: new Date() }
            }),

            Job.countDocuments({
                $or: [
                    { isActive: false },
                    { deadline: { $lt: new Date() } }
                ]
            }),

            Application.countDocuments(),

            Interview.countDocuments()
        ]);

        return res.status(200).json({
            success: true,
            dashboard: {
                users: {
                    total: totalUsers,
                    candidates: totalCandidates,
                    recruiters: totalRecruiters
                },

                companies: {
                    total: totalCompanies,
                    pending: pendingCompanies,
                    approved: approvedCompanies
                },

                jobs: {
                    total: totalJobs,
                    active: activeJobs,
                    expiredOrInactive: expiredJobs
                },

                applications: {
                    total: totalApplications
                },

                interviews: {
                    total: totalInterviews
                }
            }
        });

    } catch (error) {
        console.error("Admin Dashboard Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to load admin dashboard"
        });
    }
};

// Recruiter Dashboard
const getRecruiterDashboard = async (req, res) => {
    try {
        const recruiterId = req.user.id;
        const currentDate = new Date();

        const [
            totalJobs,
            activeJobs,
            inactiveJobs,
            expiredJobs,
            totalApplications,
            pendingApplications,
            shortlistedApplications,
            rejectedApplications,
            hiredApplications,
            totalInterviews,
            upcomingInterviews,
            completedInterviews,
            cancelledInterviews
        ] = await Promise.all([
            Job.countDocuments({
                recruiter: recruiterId
            }),

            Job.countDocuments({
                recruiter: recruiterId,
                isActive: true,
                deadline: { $gte: currentDate }
            }),

            Job.countDocuments({
                recruiter: recruiterId,
                isActive: false
            }),

            Job.countDocuments({
                recruiter: recruiterId,
                isActive: true,
                deadline: { $lt: currentDate }
            }),

            Application.countDocuments({
                recruiter: recruiterId
            }),

            Application.countDocuments({
                recruiter: recruiterId,
                status: { $in: ["applied", "reviewing"] }
            }),

            Application.countDocuments({
                recruiter: recruiterId,
                status: "shortlisted"
            }),

            Application.countDocuments({
                recruiter: recruiterId,
                status: "rejected"
            }),

            Application.countDocuments({
                recruiter: recruiterId,
                status: "hired"
            }),

            Interview.countDocuments({
                recruiter: recruiterId
            }),

            Interview.countDocuments({
                recruiter: recruiterId,
                interviewDate: { $gte: currentDate },
                status: "scheduled"
            }),

            Interview.countDocuments({
                recruiter: recruiterId,
                status: "completed"
            }),

            Interview.countDocuments({
                recruiter: recruiterId,
                status: "cancelled"
            })
        ]);

        return res.status(200).json({
            success: true,
            dashboard: {
                jobs: {
                    total: totalJobs,
                    active: activeJobs,
                    inactive: inactiveJobs,
                    expired: expiredJobs
                },

                applications: {
                    total: totalApplications,
                    pending: pendingApplications,
                    shortlisted: shortlistedApplications,
                    rejected: rejectedApplications,
                    hired: hiredApplications
                },

                interviews: {
                    total: totalInterviews,
                    upcoming: upcomingInterviews,
                    completed: completedInterviews,
                    cancelled: cancelledInterviews
                }
            }
        });

    } catch (error) {
        console.error("Recruiter Dashboard Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to load recruiter dashboard"
        });
    }
};

// Candidate Dashboard
const getCandidateDashboard = async (req, res) => {
    try {
        const candidateId = req.user.id;
        const currentDate = new Date();

        const [
            totalApplications,
            pendingApplications,
            shortlistedApplications,
            rejectedApplications,
            interviewApplications,
            hiredApplications,
            withdrawnApplications,
            totalInterviews,
            upcomingInterviews,
            completedInterviews,
            cancelledInterviews,
            user
        ] = await Promise.all([
            Application.countDocuments({
                candidate: candidateId
            }),

            Application.countDocuments({
                candidate: candidateId,
                status: { $in: ["applied", "reviewing"] }
            }),

            Application.countDocuments({
                candidate: candidateId,
                status: "shortlisted"
            }),

            Application.countDocuments({
                candidate: candidateId,
                status: "rejected"
            }),

            Application.countDocuments({
                candidate: candidateId,
                status: "interview"
            }),

            Application.countDocuments({
                candidate: candidateId,
                status: "hired"
            }),

            Application.countDocuments({
                candidate: candidateId,
                status: "withdrawn"
            }),

            Interview.countDocuments({
                candidate: candidateId
            }),

            Interview.countDocuments({
                candidate: candidateId,
                interviewDate: { $gte: currentDate },
                status: "scheduled"
            }),

            Interview.countDocuments({
                candidate: candidateId,
                status: "completed"
            }),

            Interview.countDocuments({
                candidate: candidateId,
                status: "cancelled"
            }),

            User.findById(candidateId).select("savedJobs")
        ]);

        return res.status(200).json({
            success: true,
            dashboard: {
                applications: {
                    total: totalApplications,
                    pending: pendingApplications,
                    shortlisted: shortlistedApplications,
                    rejected: rejectedApplications,
                    interview: interviewApplications,
                    hired: hiredApplications,
                    withdrawn: withdrawnApplications
                },

                interviews: {
                    total: totalInterviews,
                    upcoming: upcomingInterviews,
                    completed: completedInterviews,
                    cancelled: cancelledInterviews
                },

                savedJobs: user?.savedJobs?.length || 0
            }
        });

    } catch (error) {
        console.error("Candidate Dashboard Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to load candidate dashboard"
        });
    }
    
};

module.exports = {
    getAdminDashboard,
    getRecruiterDashboard,
    getCandidateDashboard
};
