
const mongoose = require("mongoose");

const Evaluation = require("../models/evaluationModel");
const Application = require("../models/applicationModel");

// Helper: Validate MongoDB ObjectId
const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// Helper: Validate evaluation scores
const validateScore = (value) => {
    if (
        value === undefined ||
        value === null ||
        value === "" ||
        typeof value === "boolean"
    ) {
        return null;
    }

    const score = Number(value);

    if (!Number.isFinite(score) || score < 0 || score > 10) {
        return null;
    }

    return score;
};

// Create Candidate Evaluation
const createEvaluation = async (req, res) => {
    try {
        const {
            applicationId,
            technicalScore,
            communicationScore,
            problemSolvingScore,
            feedback,
            recommendation
        } = req.body;

        if (!applicationId || !isValidId(applicationId)) {
            return res.status(400).json({
                success: false,
                message: "Valid application ID is required"
            });
        }

        const technical = validateScore(technicalScore);
        const communication = validateScore(communicationScore);
        const problemSolving = validateScore(problemSolvingScore);

        if (
            technical === null ||
            communication === null ||
            problemSolving === null
        ) {
            return res.status(400).json({
                success: false,
                message: "All scores must be valid numbers between 0 and 10"
            });
        }

        const allowedRecommendations = ["hire", "reject", "hold"];

        const finalRecommendation = recommendation || "hold";

        if (!allowedRecommendations.includes(finalRecommendation)) {
            return res.status(400).json({
                success: false,
                message: "Invalid recommendation"
            });
        }

        if (feedback !== undefined && typeof feedback !== "string") {
            return res.status(400).json({
                success: false,
                message: "Feedback must be a string"
            });
        }

        if (feedback && feedback.length > 3000) {
            return res.status(400).json({
                success: false,
                message: "Feedback cannot exceed 3000 characters"
            });
        }

        const application = await Application.findById(applicationId);

        if (!application) {
            return res.status(404).json({
                success: false,
                message: "Application not found"
            });
        }

        if (application.recruiter.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to evaluate this candidate"
            });
        }

        const averageScore = Number(
            ((technical + communication + problemSolving) / 3).toFixed(2)
        );

        const evaluation = await Evaluation.create({
            application: applicationId,
            candidate: application.candidate,
            recruiter: req.user.id,
            technicalScore: technical,
            communicationScore: communication,
            problemSolvingScore: problemSolving,
            averageScore,
            feedback: feedback || "",
            recommendation: finalRecommendation
        });

        return res.status(201).json({
            success: true,
            message: "Candidate evaluated successfully",
            evaluation
        });

    } catch (error) {
        console.error("Create Evaluation Error:", error.message);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "You have already evaluated this application"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Unable to create evaluation"
        });
    }
};

// Get Evaluations for Candidate
const getCandidateEvaluations = async (req, res) => {
    try {
        const { candidateId } = req.params;

        if (!candidateId || !isValidId(candidateId)) {
            return res.status(400).json({
                success: false,
                message: "Valid candidate ID is required"
            });
        }

        // Candidate can only access their own evaluations.
        if (
            req.user.role === "candidate" &&
            req.user.id !== candidateId
        ) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to view these evaluations"
            });
        }

        const query = {
            candidate: candidateId
        };

        // Recruiters can only see evaluations they created.
        if (req.user.role === "recruiter") {
            query.recruiter = req.user.id;
        }

        const evaluations = await Evaluation.find(query)
            .populate("recruiter", "name email")
            .populate("application", "job status")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            totalEvaluations: evaluations.length,
            evaluations
        });

    } catch (error) {
        console.error("Get Candidate Evaluations Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch candidate evaluations"
        });
    }
};

// Get Recruiter's Evaluations
const getMyEvaluations = async (req, res) => {
    try {
        const evaluations = await Evaluation.find({
            recruiter: req.user.id
        })
            .populate("candidate", "name email")
            .populate("application", "job status")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            totalEvaluations: evaluations.length,
            evaluations
        });

    } catch (error) {
        console.error("Get My Evaluations Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch evaluations"
        });
    }
};

// Update Evaluation
const updateEvaluation = async (req, res) => {
    try {
        if (!isValidId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid evaluation ID"
            });
        }

        const allowedFields = [
            "technicalScore",
            "communicationScore",
            "problemSolvingScore",
            "feedback",
            "recommendation"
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
                message: "No evaluation details provided"
            });
        }

        const scoreFields = [
            "technicalScore",
            "communicationScore",
            "problemSolvingScore"
        ];

        for (const field of scoreFields) {
            if (updates[field] !== undefined) {
                const score = validateScore(updates[field]);

                if (score === null) {
                    return res.status(400).json({
                        success: false,
                        message: `${field} must be a number between 0 and 10`
                    });
                }

                updates[field] = score;
            }
        }

        if (updates.recommendation !== undefined) {
            const allowedRecommendations = ["hire", "reject", "hold"];

            if (!allowedRecommendations.includes(updates.recommendation)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid recommendation"
                });
            }
        }

        if (updates.feedback !== undefined) {
            if (
                typeof updates.feedback !== "string" ||
                updates.feedback.length > 3000
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Feedback must be a string of maximum 3000 characters"
                });
            }
        }

        const evaluation = await Evaluation.findOne({
            _id: req.params.id,
            recruiter: req.user.id
        });

        if (!evaluation) {
            return res.status(404).json({
                success: false,
                message: "Evaluation not found or you are not authorized"
            });
        }

        Object.assign(evaluation, updates);

        evaluation.averageScore = Number(
            (
                (
                    evaluation.technicalScore +
                    evaluation.communicationScore +
                    evaluation.problemSolvingScore
                ) / 3
            ).toFixed(2)
        );

        await evaluation.save();

        return res.status(200).json({
            success: true,
            message: "Evaluation updated successfully",
            evaluation
        });

    } catch (error) {
        console.error("Update Evaluation Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to update evaluation"
        });
    }
};

// Delete Evaluation
const deleteEvaluation = async (req, res) => {
    try {
        if (!isValidId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid evaluation ID"
            });
        }

        const evaluation = await Evaluation.findOneAndDelete({
            _id: req.params.id,
            recruiter: req.user.id
        });

        if (!evaluation) {
            return res.status(404).json({
                success: false,
                message: "Evaluation not found or you are not authorized"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Evaluation deleted successfully"
        });

    } catch (error) {
        console.error("Delete Evaluation Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to delete evaluation"
        });
    }
};

module.exports = {
    createEvaluation,
    getCandidateEvaluations,
    getMyEvaluations,
    updateEvaluation,
    deleteEvaluation
};
