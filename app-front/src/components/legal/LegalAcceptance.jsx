import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
    LGPDNoticeBody,
    LGPDNoticeHeader,
} from "@/components/ui/lgpd/LGPDNotice";
import { acceptLegalDocuments } from "@/api/legalApi";

export default function LegalAcceptance({ onAccepted }) {
    const [privacy, setPrivacy] = useState(false);
    const [terms, setTerms] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleAccept() {
        if (!privacy || !terms || loading) return;

        try {
            setLoading(true);
            setError("");

            const result = await acceptLegalDocuments();

            if (!result?.legalStatus?.allAccepted) {
                throw new Error("O servidor não confirmou os dois aceites.");
            }

            onAccepted(result.legalStatus);
        } catch (err) {
            setError(err.message || "Não foi possível registrar os aceites.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="fixed inset-0 z-[9999] flex items-center justify-center bg-background p-3">
            <section className="flex max-h-[95dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border bg-card shadow-2xl">
                <LGPDNoticeHeader />

                <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
                    <div>
                        <h2 className="text-base font-bold">
                            Confirmação dos documentos legais
                        </h2>
                        <p className="mt-2 text-sm text-muted-foreground">
                            Para continuar utilizando o ConciliaMEI,
                            é necessário ler e confirmar os dois documentos.
                        </p>
                    </div>

                    <section className="space-y-3">
                        <h3 className="font-semibold">
                            Aviso de Privacidade — versão 2.0
                        </h3>

                        <LGPDNoticeBody />

                        <label className="flex cursor-pointer items-start gap-2 text-sm">
                            <input
                                type="checkbox"
                                checked={privacy}
                                onChange={(e) => setPrivacy(e.target.checked)}
                                className="mt-1"
                            />
                            <span>
                                Li e estou ciente do Aviso de Privacidade.
                            </span>
                        </label>
                    </section>

                    <div className="border-t pt-4">
                        <h3 className="font-semibold">
                            Termos de Uso — versão 1.0
                        </h3>

                        <a
                            href="/legal/termos-de-uso"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-2 inline-block text-sm underline"
                        >
                            Abrir e ler os Termos de Uso
                        </a>

                        <label className="mt-4 flex cursor-pointer items-start gap-2 text-sm">
                            <input
                                type="checkbox"
                                checked={terms}
                                onChange={(e) => setTerms(e.target.checked)}
                                className="mt-1"
                            />
                            <span>
                                Li e aceito os Termos de Uso do ConciliaMEI.
                            </span>
                        </label>
                    </div>

                    {error && (
                        <p role="alert" className="text-sm text-destructive">
                            {error}
                        </p>
                    )}
                </div>

                <footer className="border-t p-5">
                    <Button
                        type="button"
                        className="w-full"
                        disabled={!privacy || !terms || loading}
                        onClick={handleAccept}
                    >
                        {loading ? "Registrando aceites..." : "Confirmar e continuar"}
                    </Button>
                </footer>
            </section>
        </main>
    );
}
