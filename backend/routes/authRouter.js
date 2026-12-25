import express from "express";
import { userRegister } from "../controllers/authController.js";
import { verifyEmail } from "../controllers/emailVerificationController.js";
import { userLogin } from "../controllers/loginController.js";
import { userLogout } from "../controllers/logoutController.js";
import { authenticateUser,authorizeRoles,requireVerified } from "../middlewares/auth.middleware.js";

const authRouter = express.Router();

authRouter.post("/register",userRegister);
authRouter.post("/verify-email", verifyEmail);
authRouter.post("/login",userLogin)
authRouter.post("/logout",userLogout);


export default authRouter;