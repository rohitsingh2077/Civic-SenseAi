import { redis } from "../configs/redis.js";
import { db } from "../configs/sql.js";
import { createHash } from "crypto";
import { otpKeyForEmail } from "../services/otp-service.js";

const MAX_OTP_ATTEMPTS = 3;

const VERIFY_OTP_SCRIPT = `
local storedHash = redis.call("HGET", KEYS[1], "otpHash")
if not storedHash then
    return -1
end

local attempts = tonumber(redis.call("HGET", KEYS[1], "attempts") or "0")
if attempts >= tonumber(ARGV[2]) then
    return -2
end

if storedHash == ARGV[1] then
    return 1
end

attempts = redis.call("HINCRBY", KEYS[1], "attempts", 1)
if attempts >= tonumber(ARGV[2]) then
    return -3
end
return 0
`;

export const verifyEmail = async (req, res) => {
    try {
        const { email, otp } = req.body ?? {};

        if (
            typeof email !== "string" ||
            typeof otp !== "string" ||
            !email.trim() ||
            !/^\d{6}$/.test(otp)
        ) {
            return res.status(400).json({
                success: false,
                message: "Valid email and 6-digit OTP are required"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const [users] = await db.execute(
            "SELECT id, is_verified FROM users WHERE email = ?",
            [normalizedEmail]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const user = users[0];

        if (user.is_verified) {
            return res.status(400).json({
                success: false,
                message: "Email already verified"
            });
        }

        const key = otpKeyForEmail(normalizedEmail);
        const submittedHash = createHash("sha256")
            .update(otp)
            .digest("hex");
        const result = await redis.eval(
            VERIFY_OTP_SCRIPT,
            [key],
            [submittedHash, String(MAX_OTP_ATTEMPTS)]
        );

        if (result === -1) {
            return res.status(400).json({
                success: false,
                message: "OTP not found or expired. Please request a new one."
            });
        }

        if (result === -2 || result === -3) {
            return res.status(429).json({
                success: false,
                message: "Too many invalid attempts. Request a new OTP."
            });
        }

        if (result !== 1) {
            return res.status(400).json({
                success: false,
                message: "Invalid OTP"
            });
        }

        await db.execute(
            "UPDATE users SET is_verified = TRUE WHERE id = ?",
            [user.id]
        );
        await redis.del(key);

        return res.status(200).json({
            success: true,
            message: "Email verified successfully. You can now log in."
        });
    } catch (err) {
        console.error("Email verification error:", err);

        return res.status(500).json({
            success: false,
            message: "Email verification failed"
        });
    }
};
