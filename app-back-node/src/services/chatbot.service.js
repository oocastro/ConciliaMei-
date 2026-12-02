
import { z } from "zod";
import { CHATBOT_SYSTEM_PROMPT } from "../ai/chatbot.prompt.js";
import { generateChatbotResponse } from "../ai/chatbot.provider.js";

const messageSchema = z.object({
    message: z.string().trim().min(1).max(1200),
    history: z.array(
        z.object({
            role: z.enum(["user", "assistant"]),
            content: z.string().trim().min(1).max(5000),
        }).strict()
    ).max(8).optional().default([]),
}).strict();

const CODE_REQUEST_PATTERN =
    /\b(escreva|gere|crie|desenvolva|implemente|monte)\b.{0,50}\b(codigo|script|programa|javascript|typescript|python|html|css|sql)\b|\b(codigo|script)\s+(em|de)\s+(javascript|typescript|python|html|css|sql)\b/;

const SUPPORT_CONTACT_PATTERN =
    /\b(contato|contatos|email|e-mail|suporte|atendimento|falar com alguem|falar com a equipe|falar com o conciliamei|telefone|sac)\b/;

function normalizeMessage(message) {
    return message
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();
}

export async function processChatbotMessage(input) {
    const validation = messageSchema.safeParse(input);

    if (!validation.success) {
        console.error(
            "ERRO DE VALIDACAO DO CHATBOT:",
            JSON.stringify(validation.error.issues, null, 2)
        );

        const error = new Error(
            "Mensagem inválida. Confira o tamanho da mensagem e o histórico enviado."
        );

        error.statusCode = 400;
        throw error;
    }

    const { message, history } = validation.data;
    const normalizedMessage = normalizeMessage(message);

    if (CODE_REQUEST_PATTERN.test(normalizedMessage)) {
        return "Não forneço códigos ou scripts de programação, mas posso explicar conceitos e tirar dúvidas sobre tecnologia.";
    }

    if (SUPPORT_CONTACT_PATTERN.test(normalizedMessage)) {
        return "O e-mail oficial de suporte do ConciliaMEI é conciliamei@gmail.com. Você pode enviar sua dúvida ou relatar um problema diretamente por esse endereço.";
    }

    const conversation = [
        {
            role: "system",
            content: CHATBOT_SYSTEM_PROMPT,
        },
        ...history.map((item) => ({
            role: item.role,
            content: item.content,
        })),
        {
            role: "user",
            content: message,
        },
    ];

    return await generateChatbotResponse(conversation);
}
