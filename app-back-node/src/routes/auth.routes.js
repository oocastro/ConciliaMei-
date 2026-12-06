import { Router } from "express";
import { authLimiter } from "../middlewares/rate-limit.middleware.js";

import {
    register,
    login,
    getCurrentUser,
    refresh,
    logout,
    deleteAccount,
} from "../controllers/auth.controller.js";

import { authenticateToken } from "../middlewares/auth.middleware.js";
import { googleAuth } from "../controllers/google-auth.controller.js";
import {
    forgotPassword,
    resetPassword,
} from "../controllers/password-recovery.controller.js";

const router = Router();

router.post("/register", authLimiter, register);
router.post("/login", authLimiter, login);
router.post("/google", authLimiter, googleAuth);
router.post("/forgot-password", authLimiter, forgotPassword);
router.post("/reset-password", authLimiter, resetPassword);
router.post("/refresh", refresh);
router.post("/logout", logout);

router.get("/me", authenticateToken, getCurrentUser);
router.delete("/delete-account", authenticateToken, deleteAccount);

export default router;