import { Router } from "express";

import {
    register,
    login,
    googleLogin,
    googleRegister,
    getCurrentUser,
    refresh,
    logout,
    changePassword,
    forgotPassword,
    resetPassword,
    deleteAccount,
} from "../controllers/auth.controller.js";

import { authenticateToken } from "../middlewares/auth.middleware.js";
import { authLimiter } from "../middlewares/rate-limit.middleware.js";

const router = Router();

router.post("/register", authLimiter, register);
router.post("/login", authLimiter, login);
router.post("/google/login", authLimiter, googleLogin);
router.post("/google/register", authLimiter, googleRegister);
router.post("/refresh", refresh);
router.post("/logout", logout);

router.get("/me", authenticateToken, getCurrentUser);
router.put("/change-password", authenticateToken, changePassword);
router.delete("/delete-account", authenticateToken, deleteAccount);

router.post("/forgot-password", authLimiter, forgotPassword);
router.post("/reset-password", authLimiter, resetPassword);

export default router;
