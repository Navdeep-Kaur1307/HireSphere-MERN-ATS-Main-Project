
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

// Dynamic upload directory
const uploadDirectory = path.resolve(
    __dirname,
    "..",
    process.env.UPLOAD_DIR || "uploads/resumes"
);

// Create directory automatically
if (!fs.existsSync(uploadDirectory)) {
    fs.mkdirSync(uploadDirectory, { recursive: true });
}

// Storage configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDirectory);
    },

    filename: (req, file, cb) => {
        const uniqueName = `${Date.now()}-${crypto.randomUUID()}${path.extname(file.originalname).toLowerCase()}`;

        cb(null, uniqueName);
    }
});

// Allowed file types
const allowedExtensions = [".pdf", ".doc", ".docx"];

const fileFilter = (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();

    const allowedMimeTypes = [
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ];

    if (
        allowedExtensions.includes(extension) &&
        allowedMimeTypes.includes(file.mimetype)
    ) {
        return cb(null, true);
    }

    cb(new Error("Only PDF, DOC and DOCX files are allowed"));
};

// File size limit
const maxFileSize =
    Number(process.env.MAX_RESUME_SIZE_MB || 5) * 1024 * 1024;

// Multer configuration
const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: maxFileSize,
        files: 1
    }
});

// Resume upload middleware
const uploadResume = upload.single("resume");

module.exports = {
    uploadResume
};
