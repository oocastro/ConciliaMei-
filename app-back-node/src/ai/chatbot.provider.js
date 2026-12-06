import { GoogleGenAI } from "@google/genai";

const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";

export async function generateChatbotResponse(messages) {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
        throw new Error("GEMINI_API_KEY não configurada.");
    }

    const ai = new GoogleGenAI({ apiKey });

    const systemMessage = messages.find(
        (item) => item.role === "system"
    );

    const conversation = messages
        .filter((item) => item.role !== "system")
        .map((item) => ({
            role: item.role === "assistant" ? "model" : "user",
            parts: [{ text: item.content }],
        }));

    const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: conversation,
        config: {
            systemInstruction: systemMessage?.content || "",
            temperature: 0.5,
            maxOutputTokens: 1200,
        },
    });

    const answer = response.text?.trim();

    if (!answer) {
        throw new Error("O Gemini retornou uma resposta vazia.");
    }

    return answer;
}
