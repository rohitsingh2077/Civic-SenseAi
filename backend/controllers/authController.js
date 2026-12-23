
import { db } from "../configs/sql.js";
import bcrypt from "bcrypt";
import { generateAndSendOTP } from "../services/otp-service.js";
import { randomUUID } from "crypto";
import { redis } from "../configs/redis.js";

export const userRegister = async (req, res) => {
    try {
        const {email, password } = req.body ?? {};

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const [existing] = await db.execute(
            "SELECT id FROM users WHERE email = ?",
            [normalizedEmail]
        );

        if (existing.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        await db.execute(
            `INSERT INTO users (unique_id, email, password)
             VALUES (?, ?, ?)`,
            [
                randomUUID(),
                normalizedEmail,
                hashedPassword
            ]
        );

        await generateAndSendOTP(normalizedEmail);

        return res.status(201).json({
            success: true,
            message: "Registration successful. Please verify your email."
        });

    } catch (err) {
        console.error("Registration error:", err);

        return res.status(500).json({
            success: false,
            message: `Registration failed: ${err.message}`
        });
    }
};
