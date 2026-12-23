import { db } from "../configs/sql.js";
import { hashToken } from "../configs/jwtToken.js";

export const userLogout = async (req, res) => {
    try {
        const refreshToken = req.cookies?.refreshToken;

        if (refreshToken) {
            const refreshTokenHash = hashToken(refreshToken);

            await db.execute(
                `UPDATE usersessions
                 SET revoked_at = NOW()
                 WHERE refresh_token_hash = ?
                 AND revoked_at IS NULL`,
                [refreshTokenHash]
            );
        }

        // Clear refresh token cookie
        res.clearCookie("refreshToken", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/"
        });

        return res.status(200).json({
            success: true,
            message: "Logged out successfully"
        });

    } catch (error) {
        console.error("Logout error:", error);

        return res.status(500).json({
            success: false,
            message: "Logout failed"
        });
    }
};