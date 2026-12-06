import { CHATBOT_SYSTEM_PROMPT } from "../ai/chatbot.prompt.js";
import { generateChatbotResponse } from "../ai/chatbot.provider.js";

const MAX_MESSAGE_LENGTH = 1200;
const MAX_HISTORY = 8;

export async function processChatbotMessage(payload) {
    const { message, history = [] } = payload || {};

    if (
        typeof message !== "string" ||
        !message.trim() ||
        message.trim().length > MAX_MESSAGE_LENGTH
    ) {
        const error = new Error(
            "A mensagem deve conter entre 1 e 1200 caracteres."
        );
        error.statusCode = 400;
        throw error;
    }

    const validHistory = Array.isArray(history)
        ? history
            .filter(
                (item) =>
                    item &&
                    ["user", "assistant"].includes(item.role) &&
                    typeof item.content === "string"
            )
            .map((item) => ({
                role: item.role,
                content: item.content.trim().slice(0, MAX_MESSAGE_LENGTH),
            }))
            .filter((item) => item.content.length > 0)
            .slice(-MAX_HISTORY)
        : [];

    const messages = [
        {
            role: "system",
            content: CHATBOT_SYSTEM_PROMPT,
        },
        ...validHistory,
        {
            role: "user",
            content: message.trim(),
        },
    ];

    return generateChatbotResponse(messages);
}
