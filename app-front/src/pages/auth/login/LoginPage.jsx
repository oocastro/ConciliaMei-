
import { useState } from "react";
import {
    ArrowRight,
    Eye,
    EyeOff,
    LockKeyhole,
    Mail,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

import AuthLayout from "../../../components/layout/AuthLayout";
import GoogleAuthButton from "../../../components/auth/GoogleAuthButton";
import { login, googleLogin } from "../../../api/authApi";

export default function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [carregando, setCarregando] = useState(false);
    const [erro, setErro] = useState("");
   

    const navigate = useNavigate();

   function saveSession(result) {
    const { user, token, legalStatus } = result;

    localStorage.setItem("token", token);
    localStorage.setItem("name", user.name);
    localStorage.setItem("user", JSON.stringify(user));

    navigate(
        legalStatus?.allAccepted
            ? "/dashboard"
            : "/legal/accept",
        { replace: true }
    );
}

   async function handleSubmit(e) {
    e.preventDefault();

    setErro("");
    setCarregando(true);

    try {
        const result = await login(email, password);
        saveSession(result);
    } catch (err) {
        setErro(err.message || "Não foi possível realizar o login.");
    } finally {
        setCarregando(false);
    }
}

async function handleGoogleSuccess(response) {
    if (!response.credential) {
        setErro("O Google não retornou uma credencial válida.");
        return;
    }

    setErro("");
    setCarregando(true);

    try {
        const result = await googleLogin(response.credential);
        saveSession(result);
    } catch (err) {
        setErro(
            err.message || "Não foi possível entrar com o Google."
        );
    } finally {
        setCarregando(false);
    }
}

  

    const inputClasses = `
        w-full rounded-xl border border-slate-200
        bg-white py-3 pl-11 pr-4
        text-sm text-slate-800
        placeholder:text-slate-400
        outline-none transition-all duration-200
        hover:border-slate-300
        focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10
    `;

    return (
        <AuthLayout
            title="Bem-vindo!"
            description={
                <>
                    Acesse sua conta para continuar
                    <br className="hidden sm:block" />
                    com a conciliação das suas notas fiscais.
                </>
            }
        >
            <form
                onSubmit={handleSubmit}
                className="flex w-full flex-col gap-5"
            >
                {/* E-mail */}
                <div className="flex flex-col gap-2">
                    <label
                        htmlFor="login-email"
                        className="text-sm font-semibold text-slate-700"
                    >
                        E-mail
                    </label>

                    <div className="relative">
                        <Mail
                            size={19}
                            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                            id="login-email"
                            type="email"
                            placeholder="seu@email.com"
                            autoComplete="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className={inputClasses}
                        />
                    </div>
                </div>

                {/* Senha */}
                <div className="flex flex-col gap-2">
                    <label
                        htmlFor="login-password"
                        className="text-sm font-semibold text-slate-700"
                    >
                        Senha
                    </label>

                    <div className="relative">
                        <LockKeyhole
                            size={19}
                            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                            id="login-password"
                            type={showPassword ? "text" : "password"}
                            placeholder="Digite sua senha"
                            autoComplete="current-password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className={`${inputClasses} pr-12`}
                        />

                        <button
                            type="button"
                            onClick={() => setShowPassword((visible) => !visible)}
                            aria-label={
                                showPassword ? "Ocultar senha" : "Mostrar senha"
                            }
                            aria-pressed={showPassword}
                            className="
                                absolute right-3 top-1/2
                                -translate-y-1/2 rounded-lg
                                p-2 text-slate-400
                                transition-colors
                                hover:bg-slate-100 hover:text-slate-700
                                focus-visible:outline-none
                                focus-visible:ring-2 focus-visible:ring-blue-500
                            "
                        >
                            {showPassword ? (
                                <EyeOff size={19} />
                            ) : (
                                <Eye size={19} />
                            )}
                        </button>
                    </div>
                </div>

                {/* Opções */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
                        <input
                            type="checkbox"
                            defaultChecked
                            className="
                                h-4 w-4 cursor-pointer rounded
                                border-slate-300 text-blue-600
                                accent-blue-600
                                focus:ring-2 focus:ring-blue-500
                            "
                        />
                        Lembrar de mim
                    </label>

                    <Link
                        to="/auth/forgot-password"
                        className="
                            text-sm font-semibold text-blue-600
                            transition-colors hover:text-blue-800
                            hover:underline
                        "
                    >
                        Esqueceu sua senha?
                    </Link>
                </div>

                {/* Erro */}
                {erro && (
                    <div
                        role="alert"
                        className="
                            rounded-xl border border-red-200
                            bg-red-50 px-4 py-3
                            text-sm text-red-700
                        "
                    >
                        {erro}
                    </div>
                )}

                {/* Botão de login */}
                <button
                    type="submit"
                    disabled={carregando}
                    className="
                        flex w-full items-center justify-center gap-2
                        rounded-xl bg-blue-600 px-5 py-3.5
                        text-sm font-semibold text-white
                        shadow-sm transition-all duration-200
                        hover:bg-blue-700 hover:shadow-md
                        focus-visible:outline-none
                        focus-visible:ring-4 focus-visible:ring-blue-500/30
                        disabled:cursor-not-allowed
                        disabled:opacity-60
                    "
                >
                    {carregando ? (
                        <>
                            <span className="
                                h-4 w-4 animate-spin rounded-full
                                border-2 border-white/30 border-t-white
                            " />
                            Entrando...
                        </>
                    ) : (
                        <>
                            Entrar
                            <ArrowRight size={18} />
                        </>
                    )}
                </button>
            </form>

            {/* Divisor */}
            <div className="my-6 flex items-center gap-4">
                <div className="h-px flex-1 bg-slate-200" />
                <span className="text-xs font-medium text-slate-400">
                    OU
                </span>
                <div className="h-px flex-1 bg-slate-200" />
            </div>

            {/* Login com Google */}
            <GoogleAuthButton
                onSuccess={handleGoogleSuccess}
                onError={() =>
                    setErro("Não foi possível iniciar a autenticação com Google.")
                }
                disabled={carregando}
                text="signin_with"
            />

            {/* Cadastro */}
            <p className="mt-6 text-center text-sm text-slate-500">
                Ainda não possui uma conta?{" "}
                <Link
                    to="/auth/register"
                    className="
                        font-semibold text-blue-600
                        transition-colors hover:text-blue-800
                        hover:underline
                    "
                >
                    Criar uma conta
                </Link>
            </p>

            
        </AuthLayout>
    );
}
