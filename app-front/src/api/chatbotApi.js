import { apiRequest } from "./apiClient";

export async function sendChatbotMessage(message, history = []) {
    const response = await apiRequest("/api/chatbot/message", {
        method: "POST",
        body: JSON.stringify({
            message,
            history: history.slice(-8),
        }),
    });

    const reply = response?.data?.reply;

    if (!reply) {
        throw new Error("A Méi não retornou uma resposta válida.");
    }

    return reply;
}
