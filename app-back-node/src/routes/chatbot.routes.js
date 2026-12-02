import { Router } from "express";
import { rateLimit } from "express-rate-limit";

import { authenticateToken } from "../middlewares/auth.middleware.js";
import { requireLegalAcceptance } from "../middlewares/legal-acceptance.middleware.js";
import { sendChatbotMessage } from "../controllers/chatbot.controller.js";

const router = Router();

const chatbotLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 12,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        status: "error",
        message: "Você enviou muitas mensagens. Aguarde um minuto para continuar.",
    },
});

router.use(authenticateToken, requireLegalAcceptance);

router.post("/message", chatbotLimiter, sendChatbotMessage);

export default router;
