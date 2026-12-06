import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/context/useAuth";
import { getLegalStatus } from "@/api/legalApi";
import LegalAcceptance from "@/components/legal/LegalAcceptance";

function PrivateRoute() {
    const { isAuthenticated, loading, user } = useAuth();

    const [legalStatus, setLegalStatus] = useState(null);
    const [legalLoading, setLegalLoading] = useState(true);
    const [legalError, setLegalError] = useState("");
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        if (!isAuthenticated) {
            return;
        }

        let active = true;

        async function checkLegalStatus() {
            setLegalLoading(true);
            setLegalError("");

            try {
                const result = await getLegalStatus();

                if (active) {
                    setLegalStatus(result?.legalStatus ?? null);
                }
            } catch (error) {
                if (active) {
                    setLegalError(error.message);
                }
            } finally {
                if (active) {
                    setLegalLoading(false);
                }
            }
        }

        checkLegalStatus();

        return () => {
            active = false;
        };
    }, [isAuthenticated, user?.id, attempt]);

    if (loading || (isAuthenticated && legalLoading)) {
        return (
            <div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">
                Verificando sua sessão...
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/auth/sign-up" replace />;
    }

    if (legalError) {
        return (
            <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
                <p className="font-semibold">
                    Não foi possível verificar os documentos legais.
                </p>
                <p className="text-sm text-muted-foreground">{legalError}</p>
                <button
                    type="button"
                    onClick={() => setAttempt((value) => value + 1)}
                    className="rounded-lg bg-primary px-5 py-2 text-primary-foreground"
                >
                    Tentar novamente
                </button>
            </main>
        );
    }

    if (!legalStatus?.allAccepted) {
        return (
            <LegalAcceptance
                onAccepted={(status) => setLegalStatus(status)}
            />
        );
    }

    return <Outlet />;
}

export default PrivateRoute;
