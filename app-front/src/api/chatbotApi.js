
const API_BASE = (
  import.meta.env.VITE_API_URL || "http://localhost:3001/api"
).replace(/\/+$/, "");

export async function sendChatbotMessage(message, history = []) {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("Sua sessão expirou. Entre novamente na plataforma.");
  }

  const response = await fetch(`${API_BASE}/chatbot/message`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      message,
      history: history.slice(-8),
    }),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      data?.message || "Não foi possível obter uma resposta do assistente."
    );
  }

  const reply = data?.data?.reply ?? data?.reply;

  if (!reply || typeof reply !== "string") {
    throw new Error("O assistente retornou uma resposta inválida.");
  }

  return reply;
}
