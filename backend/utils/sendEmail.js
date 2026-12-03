
const nodemailer = require("nodemailer");

const sendEmail = async ({ to, subject, html, text }) => {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASSWORD) {
        throw new Error("Email credentials are missing in environment variables");
    }

    const transporter = nodemailer.createTransport({
        host: process.env.EMAIL_HOST || "smtp.gmail.com",
        port: Number(process.env.EMAIL_PORT || 465),
        secure: Number(process.env.EMAIL_PORT || 465) === 465,

        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASSWORD
        }
    });

    const mailOptions = {
        from: `"${process.env.EMAIL_FROM_NAME || "HireSphere"}" <${process.env.EMAIL_USER}>`,
        to,
        subject,
        text,
        html
    };

    const result = await transporter.sendMail(mailOptions);

    return result;
};

module.exports = sendEmail;
