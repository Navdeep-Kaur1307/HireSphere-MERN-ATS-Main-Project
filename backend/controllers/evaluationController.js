
const Evaluation = require("../models/evaluationModel");
const Application = require("../models/applicationModel");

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

        if (
            !applicationId ||
            technicalScore === undefined ||
            communicationScore === undefined ||
            problemSolvingScore === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: "Application ID and all evaluation scores are required"
            });
        }

        const scores = [
            Number(technicalScore),
            Number(communicationScore),
            Number(problemSolvingScore)
        ];

        if (
            scores.some(
                (score) => !Number.isFinite(score) || score < 0 || score > 10
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Evaluation scores must be between 0 and 10"
            });
        }

        const allowedRecommendations = [
            "hire",
            "reject",
            "hold"
        ];

        if (
            recommendation &&
            !allowedRecommendations.includes(recommendation)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid recommendation"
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

        const existingEvaluation = await Evaluation.findOne({
            application: applicationId,
            recruiter: req.user.id
        });

        if (existingEvaluation) {
            return res.status(409).json({
                success: false,
                message: "You have already evaluated this application"
            });
        }

        const averageScore = Number(
            (scores.reduce((total, score) => total + score, 0) / scores.length)
                .toFixed(2)
        );

        const evaluation = await Evaluation.create({
            application: applicationId,
            candidate: application.candidate,
            recruiter: req.user.id,
            technicalScore: scores[0],
            communicationScore: scores[1],
            problemSolvingScore: scores[2],
            averageScore,
            feedback,
            recommendation
        });

        return res.status(201).json({
            success: true,
            message: "Candidate evaluated successfully",
            evaluation
        });

    } catch (error) {
        console.error("Create Evaluation Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to create evaluation"
        });
    }
};

// Get Evaluations for Candidate
const getCandidateEvaluations = async (req, res) => {
    try {
        const evaluations = await Evaluation.find({
            candidate: req.params.candidateId
        })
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
                updates[field] = Number(updates[field]);

                if (
                    !Number.isFinite(updates[field]) ||
                    updates[field] < 0 ||
                    updates[field] > 10
                ) {
                    return res.status(400).json({
                        success: false,
                        message: `${field} must be between 0 and 10`
                    });
                }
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
