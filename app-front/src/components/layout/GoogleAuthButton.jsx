import { useEffect, useRef } from "react";

const GOOGLE_SCRIPT = "https://accounts.google.com/gsi/client";

export default function GoogleAuthButton({
    onSuccess,
    onError,
    text = "signin_with",
}) {
    const containerRef = useRef(null);
    const successRef = useRef(onSuccess);
    const errorRef = useRef(onError);

    useEffect(() => {
        successRef.current = onSuccess;
        errorRef.current = onError;
    }, [onSuccess, onError]);

    useEffect(() => {
        const container = containerRef.current;
        const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

        if (!clientId) {
            errorRef.current?.(
                "Configure VITE_GOOGLE_CLIENT_ID para habilitar o acesso com Google."
            );
            return;
        }

        let script = document.querySelector(`script[src="${GOOGLE_SCRIPT}"]`);

        const renderGoogleButton = () => {
            if (!window.google?.accounts?.id || !container) {
                errorRef.current?.("Não foi possível carregar o serviço do Google.");
                return;
            }

            container.innerHTML = "";

            window.google.accounts.id.initialize({
                client_id: clientId,
                callback: (response) => {
                    if (response?.credential) {
                        successRef.current?.(response.credential);
                    } else {
                        errorRef.current?.("O Google não retornou uma credencial válida.");
                    }
                },
            });

            window.google.accounts.id.renderButton(container, {
                type: "standard",
                theme: "outline",
                size: "large",
                text,
                shape: "rectangular",
                width: Math.max(240, container.clientWidth || 320),
                logo_alignment: "left",
            });
        };

        if (window.google?.accounts?.id) {
            renderGoogleButton();
        } else if (script) {
            script.addEventListener("load", renderGoogleButton, { once: true });
            script.addEventListener("error", () => {
                errorRef.current?.("Falha ao carregar o serviço do Google.");
            }, { once: true });
        } else {
            script = document.createElement("script");
            script.src = GOOGLE_SCRIPT;
            script.async = true;
            script.defer = true;
            script.onload = renderGoogleButton;
            script.onerror = () => {
                errorRef.current?.("Falha ao carregar o serviço do Google.");
            };
            document.head.appendChild(script);
        }

        return () => {
            if (container) {
                container.innerHTML = "";
            }
        };
    }, [text]);

    return (
        <div
            ref={containerRef}
            className="flex w-full justify-center"
            aria-label="Autenticação com Google"
        />
    );
}
