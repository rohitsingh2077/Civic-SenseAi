
import jwt from "jsonwebtoken";
import { hashToken } from "../configs/jwtToken.js";
import { redis } from "../configs/redis.js";

//Authenticate logged-in user
export const authenticateUser = async (req, res, next) => {
    try {
        // Get access token
        const accessToken =
            req.cookies?.accessToken ||
            req.headers.authorization?.split(" ")[1];

        const refreshToken = req.cookies?.refreshToken;

        if (!accessToken || !refreshToken) {
            return res.status(401).json({
                success: false,
                message: "Authentication required. Please login."
            });
        }

        // Verify access token
        const decoded = jwt.verify(
            accessToken,
            process.env.ACCESS_TOKEN_SECRET
        );

        // Hash refresh token to identify Redis session
        const refreshTokenHash = hashToken(refreshToken);

        const sessionData = await redis.get(
            `session:${refreshTokenHash}`
        );

        if (!sessionData) {
            return res.status(401).json({
                success: false,
                message: "Session expired or logged out. Please login again."
            });
        }

        const session = JSON.parse(sessionData);

        // Ensure token and session belong to the same user
        if (session.userId !== decoded.unique_id) {
            return res.status(401).json({
                success: false,
                message: "Invalid session."
            });
        }

        // Attach authenticated user to request
        req.user = {
            unique_id: session.userId,
            role: session.role,
            isVerified: session.isVerified
        };

        next();

    } catch (error) {
        if (
            error.name === "TokenExpiredError" ||
            error.name === "JsonWebTokenError"
        ) {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired access token."
            });
        }
        next(error);
    }
};


//Check whether user is verified
export const requireVerified = (req, res, next) => {

    if (!req.user) {
        return res.status(401).json({
            success: false,
            message: "Authentication required."
        });
    }

    if (!req.user.isVerified) {
        return res.status(403).json({
            success: false,
            message: "Please verify your account first."
        });
    }

    next();
};


//Authorize users based on roles
export const authorizeRoles = (...allowedRoles) => {

    return (req, res, next) => {

        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Authentication required."
            });
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to access this resource."
            });
        }
        next();
    };
};
