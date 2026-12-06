import { useEffect, useRef, useState } from "react";
import {
    Bot,
    MessageCircle,
    Send,
    X,
    LoaderCircle,
    Sparkles,
} from "lucide-react";

import { sendChatbotMessage } from "../../api/chatbotApi";

const INITIAL_MESSAGE = {
    role: "assistant",
    content: "Olá! Eu sou a Méi, assistente virtual do ConciliaMEI. Como posso ajudar você hoje?",
};

export default function ChatbotWidget() {
    const [isOpen, setIsOpen] = useState(false);
    const [message, setMessage] = useState("");
    const [messages, setMessages] = useState([INITIAL_MESSAGE]);
    const [loading, setLoading] = useState(false);

    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({
            behavior: "smooth",
        });
    }, [messages, loading, isOpen]);

    useEffect(() => {
        if (isOpen) {
            inputRef.current?.focus();
        }
    }, [isOpen]);

    async function handleSend(event) {
        event?.preventDefault();

        const text = message.trim();

        if (!text || loading || text.length > 1200) {
            return;
        }

        const history = messages
            .filter((item) => ["user", "assistant"].includes(item.role))
            .slice(-8)
            .map(({ role, content }) => ({ role, content }));

        setMessages((current) => [
            ...current,
            { role: "user", content: text },
        ]);

        setMessage("");
        setLoading(true);

        try {
            const reply = await sendChatbotMessage(text, history);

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
                        "Não consegui responder agora. Tente novamente em instantes.",
                },
            ]);
        } finally {
            setLoading(false);
            inputRef.current?.focus();
        }
    }

    return (
        <>
            {isOpen && (
                <section
                    className="fixed bottom-24 right-4 z-[60] flex h-[min(34rem,calc(100dvh-8rem))] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-border bg-background shadow-2xl sm:right-6"
                    aria-label="Assistente virtual Méi"
                >
                    {/* Cabeçalho */}
                    <header className="flex items-center justify-between border-b border-border bg-primary px-4 py-3 text-primary-foreground">
                        <div className="flex items-center gap-3">
                            <div className="flex size-10 items-center justify-center rounded-full bg-primary-foreground/15">
                                <Bot size={23} />
                            </div>

                            <div>
                                <h2 className="text-sm font-semibold">
                                    Méi
                                </h2>
                                <p className="text-xs opacity-80">
                                    Assistente virtual do ConciliaMEI
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={() => setIsOpen(false)}
                            aria-label="Fechar conversa"
                            className="rounded-lg p-2 transition hover:bg-primary-foreground/15"
                        >
                            <X size={20} />
                        </button>
                    </header>

                    {/* Conversa */}
                    <div
                        className="flex-1 space-y-4 overflow-y-auto bg-muted/20 p-4"
                        aria-live="polite"
                    >
                        {messages.map((item, index) => {
                            const isUser = item.role === "user";

                            return (
                                <div
                                    key={`${index}-${item.role}`}
                                    className={`flex ${
                                        isUser
                                            ? "justify-end"
                                            : "justify-start"
                                    }`}
                                >
                                    <div
                                        className={`max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-3 py-2.5 text-sm leading-relaxed ${
                                            isUser
                                                ? "rounded-br-sm bg-primary text-primary-foreground"
                                                : "rounded-bl-sm border border-border bg-card text-card-foreground"
                                        }`}
                                    >
                                        {item.content}
                                    </div>
                                </div>
                            );
                        })}

                        {loading && (
                            <div className="flex justify-start">
                                <div className="flex items-center gap-2 rounded-2xl border border-border bg-card px-3 py-2.5 text-sm text-muted-foreground">
                                    <LoaderCircle
                                        size={16}
                                        className="animate-spin"
                                    />
                                    Méi está respondendo...
                                </div>
                            </div>
                        )}

                        <div ref={messagesEndRef} />
                    </div>

                    {/* Campo de mensagem */}
                    <form
                        onSubmit={handleSend}
                        className="border-t border-border bg-background p-3"
                    >
                        <div className="flex items-center gap-2 rounded-xl border border-border bg-muted/30 p-2 focus-within:ring-2 focus-within:ring-primary/30">
                            <input
                                ref={inputRef}
                                type="text"
                                value={message}
                                onChange={(event) =>
                                    setMessage(event.target.value)
                                }
                                onKeyDown={(event) => {
                                    if (event.key === "Enter") {
                                        handleSend(event);
                                    }
                                }}
                                maxLength={1200}
                                placeholder="Digite sua mensagem..."
                                disabled={loading}
                                aria-label="Mensagem para a Méi"
                                className="min-w-0 flex-1 bg-transparent px-2 py-1 text-sm text-foreground outline-none placeholder:text-muted-foreground disabled:opacity-60"
                            />

                            <button
                                type="submit"
                                disabled={!message.trim() || loading}
                                aria-label="Enviar mensagem"
                                className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                {loading ? (
                                    <LoaderCircle
                                        size={17}
                                        className="animate-spin"
                                    />
                                ) : (
                                    <Send size={17} />
                                )}
                            </button>
                        </div>

                        <p className="mt-2 text-center text-[10px] text-muted-foreground">
                            <Sparkles
                                size={11}
                                className="mr-1 inline"
                            />
                            Assistente virtual do ConciliaMEI
                        </p>
                    </form>
                </section>
            )}

            {/* Botão flutuante */}
            <button
                type="button"
                onClick={() => setIsOpen((current) => !current)}
                aria-label={
                    isOpen
                        ? "Fechar assistente Méi"
                        : "Abrir assistente Méi"
                }
                aria-expanded={isOpen}
                className="fixed bottom-5 right-4 z-[60] flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition hover:scale-105 hover:shadow-xl sm:right-6"
            >
                {isOpen ? (
                    <X size={25} />
                ) : (
                    <MessageCircle size={25} />
                )}
            </button>
        </>
    );
}
