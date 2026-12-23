
import transporter from "../configs/mailer.js";

export const sendVerificationEmail = async (email, otp) => {
    await transporter.sendMail({
        from: `"CivicSense AI" <${process.env.EMAIL_USER?.trim()}>`,
        to: email,
        subject: "Verify your CivicSense AI account",
        html: `
            <div style="font-family: Arial, sans-serif;">
                <h2>Welcome to CivicSense AI!</h2>
                <p>Use the following OTP to verify your email:</p>
                <h1 style="letter-spacing: 8px;">${otp}</h1>
                <p>This OTP expires in 10 minutes.</p>
                <p>If you didn't request this, ignore this email.</p>
            </div>
        `
    });
};
