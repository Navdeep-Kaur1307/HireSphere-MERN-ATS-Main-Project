
const authorizeRoles = (...allowedRoles) => {
    return (req, res, next) => {
        try {
            // Check authentication first
            if (!req.user) {
                return res.status(401).json({
                    success: false,
                    message: "Please login first"
                });
            }

            // Check user role
            if (!allowedRoles.includes(req.user.role)) {
                return res.status(403).json({
                    success: false,
                    message: "You are not authorized to access this resource"
                });
            }

            next();

        } catch (error) {
            console.error("Role Middleware Error:", error.message);

            return res.status(500).json({
                success: false,
                message: "Role authorization failed"
            });
        }
    };
};

module.exports = authorizeRoles;
