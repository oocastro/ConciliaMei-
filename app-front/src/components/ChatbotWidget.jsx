import { sendChatbotMessage } from "../api/chatbotApi";

import { useEffect, useRef, useState } from "react";
import {
  Bot,
  MessageCircle,
  Send,
  X,
  LoaderCircle,
} from "lucide-react";

const INITIAL_MESSAGE = {
  role: "assistant",
  content:
    "Olá! Eu sou a Méi, assistente virtual do ConciliaMEI. Posso ajudar com dúvidas sobre organização financeira, receitas, despesas e utilização da plataforma.",
};
export default function ChatbotWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [loading, setLoading] = useState(false);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({
        behavior: "smooth",
      });

      inputRef.current?.focus();
    }
  }, [isOpen, messages, loading]);

  async function handleSend(event) {
    event?.preventDefault();

    const message = input.trim();

    if (!message || loading || message.length > 1200) return;

    const previousMessages = messages
      .filter((item) => item !== INITIAL_MESSAGE)
      .slice(-8)
      .map(({ role, content }) => ({ role, content }));

    setMessages((current) => [
      ...current,
      { role: "user", content: message },
    ]);

    setInput("");
    setLoading(true);

    try {
      const reply = await sendChatbotMessage(message, previousMessages);

      setMessages((current) => [
        ...current,
        { role: "assistant", content: reply },
      ]);
    } catch (error) {
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content:
            error.message ||
            "Não foi possível responder agora. Tente novamente.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  }

  return (
    <>
      {/* Popup do chat */}
      {isOpen && (
        <section
          aria-label="Méi,Assistente virtual do ConciliaMEI"
          className="flex flex-col overflow-hidden rounded-2xl border border-border bg-background shadow-2xl"
          style={{
            position: "fixed",
            right: "24px",
            bottom: "100px",
            width: "min(390px, calc(100vw - 32px))",
            height: "min(560px, calc(100dvh - 130px))",
            zIndex: 99998,
          }}
        >
          {/* Cabeçalho */}
          <header className="flex items-center justify-between border-b border-border bg-card px-4 py-3">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <Bot size={22} />
              </div>

              <div>
                <h2 className="text-sm font-semibold text-foreground">
                  Méi
                </h2>
                <p className="text-xs text-muted-foreground">
                  Assistente virtual do conciliaMEI
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Fechar conversa"
              className="flex size-9 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-accent hover:text-foreground"
            >
              <X size={19} />
            </button>
          </header>

          {/* Conversa */}
          <div
            className="flex flex-1 flex-col gap-3 overflow-y-auto px-4 py-4"
            aria-live="polite"
          >
            {messages.map((message, index) => {
              const isUser = message.role === "user";

              return (
                <div
                  key={`${index}-${message.role}`}
                  className={`flex ${
                    isUser ? "justify-end" : "justify-start"
                  }`}
                >
                  {!isUser && (
                    <div className="mr-2 mt-1 flex size-7 shrink-0 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
                      <Bot size={15} />
                    </div>
                  )}

                  <div
                    className={`max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-3 py-2.5 text-sm leading-relaxed ${
                      isUser
                        ? "rounded-br-sm bg-primary text-primary-foreground"
                        : "rounded-bl-sm bg-secondary text-secondary-foreground"
                    }`}
                  >
                    {message.content}
                  </div>
                </div>
              );
            })}

            {loading && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <LoaderCircle size={16} className="animate-spin" />
                Preparando resposta...
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Envio */}
          <form
            onSubmit={handleSend}
            className="border-t border-border bg-card p-3"
          >
            <div className="flex items-end gap-2 rounded-xl border border-border bg-background p-2 focus-within:ring-2 focus-within:ring-primary/30">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Digite sua dúvida..."
                aria-label="Digite sua mensagem"
                rows={1}
                maxLength={1200}
                disabled={loading}
                className="max-h-24 min-h-9 flex-1 resize-none bg-transparent px-2 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground disabled:opacity-50"
              />

              <button
                type="submit"
                disabled={!input.trim() || loading}
                aria-label="Enviar mensagem"
                className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Send size={17} />
              </button>
            </div>

            <p className="mt-2 text-center text-[10px] text-muted-foreground">
              Enter para enviar · Shift + Enter para pular linha
            </p>
          </form>
        </section>
      )}

      {/* Bolinha flutuante no canto inferior direito */}
      <button
        type="button"
        onClick={() => setIsOpen((value) => !value)}
        aria-label={
          isOpen ? "Fechar assistente virtual" : "Abrir assistente virtual"
        }
        aria-expanded={isOpen}
        style={{
          position: "fixed",
          right: "24px",
          bottom: "24px",
          width: "60px",
          height: "60px",
          minWidth: "60px",
          minHeight: "60px",
          borderRadius: "50%",
          zIndex: 99999,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
        }}
        className="bg-primary text-primary-foreground shadow-2xl transition-transform duration-200 hover:scale-110 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30"
      >
        {isOpen ? <X size={25} /> : <MessageCircle size={25} />}
      </button>
    </>
  );
}
