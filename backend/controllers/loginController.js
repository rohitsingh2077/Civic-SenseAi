import { db } from "../configs/sql.js";
import bcrypt from "bcrypt";
import { randomUUID } from "crypto";
import { redis } from "../configs/redis.js";


import {
    generateAccessToken,
    generateRefreshToken,
    hashToken
} from "../configs/jwtToken.js";

export const userLogin = async (req, res) => {
    try {
        const { email, password } = req.body;

        //Validate input
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        //Find user
        const [users] = await db.execute(
            `SELECT id, unique_id, name, email, password, role,
                    is_verified, is_active
             FROM Users
             WHERE email = ?`,
            [normalizedEmail]
        );

        if (users.length === 0) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const user = users[0];

        //Check password
        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        //Check account status
        if (!user.is_verified) {
            return res.status(403).json({
                success: false,
                message: "Please verify your email first"
            });
        }

        if (!user.is_active) {
            return res.status(403).json({
                success: false,
                message: "Your account has been disabled"
            });
        }

        //Generate tokens
        const accessToken = generateAccessToken(user.id);
        const refreshToken = generateRefreshToken(user.id);

        //Store HASH of refresh token in database
        const refreshTokenHash = hashToken(refreshToken);

        const userId = user.unique_id;
        const sessionId = crypto.randomUUID();

        await redis.set(
            `session:${sessionId}`,
            JSON.stringify({
                userId: userId,
                role: user.role,
                isVerified: user.is_verified
            }),
            { ex: 7 * 24 * 60 * 60 }
        );

        //Set refresh token in HttpOnly cookie
        res.cookie("refreshToken", refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000,
            path: "/"
        });

        //Send response
        return res.status(200).json({
            success: true,
            message: "Login successful",
            accessToken,
            user: {
                unique_id: user.unique_id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (err) {
        console.error("Login error:", err);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};
