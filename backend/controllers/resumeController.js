
const User = require("../models/userModel");
const fs = require("fs");
const path = require("path");

// Upload Resume
const uploadResume = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please select a resume file"
            });
        }

        const user = await User.findById(req.user.id);

        if (!user) {
            fs.unlinkSync(req.file.path);

            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // Delete previous resume if it exists
        if (user.resume) {
            const oldResumePath = path.resolve(
                __dirname,
                "..",
                user.resume
            );

            if (fs.existsSync(oldResumePath)) {
                fs.unlinkSync(oldResumePath);
            }
        }

        user.resume = path.relative(
            path.resolve(__dirname, ".."),
            req.file.path
        ).replace(/\\/g, "/");

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Resume uploaded successfully",
            resume: user.resume
        });

    } catch (error) {
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }

        console.error("Upload Resume Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to upload resume"
        });
    }
};

// Get My Resume
const getMyResume = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        if (!user || !user.resume) {
            return res.status(404).json({
                success: false,
                message: "Resume not found"
            });
        }

        const resumePath = path.resolve(
            __dirname,
            "..",
            user.resume
        );

        if (!fs.existsSync(resumePath)) {
            return res.status(404).json({
                success: false,
                message: "Resume file does not exist"
            });
        }

        return res.download(resumePath);

    } catch (error) {
        console.error("Get Resume Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch resume"
        });
    }
};

// Delete My Resume
const deleteResume = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        if (!user || !user.resume) {
            return res.status(404).json({
                success: false,
                message: "Resume not found"
            });
        }

        const resumePath = path.resolve(
            __dirname,
            "..",
            user.resume
        );

        if (fs.existsSync(resumePath)) {
            fs.unlinkSync(resumePath);
        }

        user.resume = undefined;
        await user.save();

        return res.status(200).json({
            success: true,
            message: "Resume deleted successfully"
        });

    } catch (error) {
        console.error("Delete Resume Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to delete resume"
        });
    }
};

module.exports = {
    uploadResume,
    getMyResume,
    deleteResume
};
