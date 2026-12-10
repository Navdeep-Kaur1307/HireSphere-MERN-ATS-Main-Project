
const nodemailer = require("nodemailer");

const sendEmail = async ({ to, subject, html, text }) => {
    try {
        const {
            SMTP_HOST,
            SMTP_PORT,
            SMTP_EMAIL,
            SMTP_PASSWORD,
            EMAIL_FROM,
            EMAIL_FROM_NAME
        } = process.env;

        // Validate SMTP credentials
        if (!SMTP_EMAIL || !SMTP_PASSWORD) {
            throw new Error("SMTP credentials are missing in .env");
        }

        if (!EMAIL_FROM) {
            throw new Error("EMAIL_FROM is missing in .env");
        }

        // Create transporter
        const transporter = nodemailer.createTransport({
            host: SMTP_HOST || "smtp-relay.brevo.com",
            port: Number(SMTP_PORT) || 2525,
            secure: Number(SMTP_PORT) === 465,
            auth: {
                user: SMTP_EMAIL,
                pass: SMTP_PASSWORD
            }
        });

        // Verify SMTP connection
        await transporter.verify();

        console.log("SMTP connection verified successfully");

        // Send email
        const result = await transporter.sendMail({
            from: {
                name: EMAIL_FROM_NAME || "HireSphere",
                address: EMAIL_FROM
            },
            to,
            subject,
            text,
            html
        });

        console.log("Email sent successfully:", result.messageId);

        return result;

    } catch (error) {
        console.error("SMTP ERROR MESSAGE:", error.message);
        console.error("SMTP ERROR CODE:", error.code);
        console.error("SMTP RESPONSE:", error.response);
        console.error("SMTP COMMAND:", error.command);

        throw error;
    }
};

module.exports = sendEmail;
