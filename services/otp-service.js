import { randomInt, createHash } from "crypto";
import { redis } from "../configs/redis.js";
import { sendVerificationEmail } from "./mailservice.js";

const OTP_TTL_SECONDS = 10 * 60;

export const otpKeyForEmail = (email) =>
    `otp:${email.trim().toLowerCase()}`;

const STORE_OTP_SCRIPT = `
redis.call("HSET", KEYS[1], "otpHash", ARGV[1], "attempts", 0)
redis.call("EXPIRE", KEYS[1], ARGV[2])
return 1
`;

export const generateAndSendOTP = async (email) => {
    const otp = randomInt(100000, 1000000).toString();
    const otpHash = createHash("sha256")
        .update(otp)
        .digest("hex");
    const key = otpKeyForEmail(email);

    await redis.eval(STORE_OTP_SCRIPT, [key], [otpHash, String(OTP_TTL_SECONDS)]);
    await sendVerificationEmail(email, otp);
};
