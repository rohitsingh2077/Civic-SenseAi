
import jwt from "jsonwebtoken";
import { randomBytes, createHash } from "crypto";

export const generateAccessToken = (userId) => {
    return jwt.sign(
        { userId }, // kya sign karna hai
        process.env.JWT_ACCESS_SECRET, // kisse karna hai
        { expiresIn: "15m" } // kab tk ke liyee
    );
};

export const generateRefreshToken = (userId) => {
    return jwt.sign(
        {
            userId,
            jti: randomBytes(16).toString("hex") // assigning new even if user is same
        },
        process.env.JWT_REFRESH_SECRET,
        { expiresIn: "7d" }
    );
};

export const hashToken = (token) => {
    return createHash("sha256")
        .update(token)
        .digest("hex");
};


// functionalities for creating the tokens
