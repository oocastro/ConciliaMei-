import { processChatbotMessage } from "../services/chatbot.service.js";

export async function sendChatbotMessage(req, res) {
    try {
        const reply = await processChatbotMessage(req.body);

        return res.status(200).json({
            status: "success",
            data: {
                reply,
            },
        });
    } catch (error) {
        if (error.statusCode === 400) {
            return res.status(400).json({
                status: "error",
                message: error.message,
            });
        }

        console.error("Erro no chatbot:", error);

        return res.status(503).json({
            status: "error",
            message: "O assistente está temporariamente indisponível. Tente novamente em alguns instantes.",
        });
    }
}
