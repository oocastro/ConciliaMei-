
import { useState } from 'react';
import {
    ArrowRight,
    Eye,
    EyeOff,
    LockKeyhole,
    Mail,
    User
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

import AuthLayout, {
    AuthDivider,
    AuthField,
    AuthNotice
} from "../../../components/layout/AuthLayout";

import GoogleAuthButton from "../../../components/auth/GoogleAuthButton";

import {
    register,
    googleRegister
} from "../../../api/authApi";

export default function RegisterPage() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [carregando, setCarregando] = useState(false);
    const [erro, setErro] = useState(null);
    const [showPassword, setShowPassword] = useState(false);
    const [notice, setNotice] = useState('');

    const [acceptPrivacy, setAcceptPrivacy] = useState(false);
    const [acceptTerms, setAcceptTerms] = useState(false);

    const navigate = useNavigate();

   function saveSession(result) {
    const { user, token, legalStatus } = result;

    localStorage.setItem("token", token);
    localStorage.setItem("name", user.name);
    localStorage.setItem("user", JSON.stringify(user));

    navigate(
        legalStatus?.allAccepted ? "/dashboard" : "/legal/accept",
        { replace: true }
    );
}
    async function handleSubmit(e) {
        e.preventDefault();

        setErro(null);
        setNotice('');
        setCarregando(true);

        try {
            const result = await register(
                name,
                email,
                password,
                acceptPrivacy,
                acceptTerms
            );

            saveSession(result);
        } catch (err) {
            setErro(err.message);
        } finally {
            setCarregando(false);
        }
    }

    async function handleGoogleSuccess(response) {
        if (!acceptPrivacy || !acceptTerms) {
            setNotice(
                "Aceite o Aviso de Privacidade e os Termos de Uso para continuar."
            );
            return;
        }

        if (!response.credential) {
            setErro("Não foi possível obter a credencial do Google.");
            return;
        }

        setErro(null);
        setNotice('');
        setCarregando(true);

        try {
            const result = await googleRegister(
                response.credential,
                acceptPrivacy,
                acceptTerms
            );

            saveSession(result);
        } catch (err) {
            setErro(err.message || "Não foi possível realizar o cadastro com Google.");
        } finally {
            setCarregando(false);
        }
    }

    return (
        <AuthLayout
            title="Crie sua conta"
            description={
                <>
                    Preencha os dados abaixo para começar a usar
                    <br className="desktop-break" />
                    o ConciliaNFe e ter mais controle sobre seu financeiro.
                </>
            }
        >
            <form className="auth-form" onSubmit={handleSubmit}>
                {/* Campo de Usuário */}
                <AuthField
                    id="register-name"
                    label="Nome"
                    icon={User}
                    inputMode="text"
                    placeholder="Nome"
                    autoComplete="username"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={carregando}
                    required
                />

                {/* Campo de E-mail */}
                <AuthField
                    id="register-email"
                    label="E-mail"
                    icon={Mail}
                    type="email"
                    placeholder="seu@email.com"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={carregando}
                    required
                />

                {/* Campo de Senha */}
                <AuthField
                    id="register-password"
                    label="Senha"
                    icon={LockKeyhole}
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Digite sua senha"
                    autoComplete="new-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={carregando}
                    trailing={
                        <button
                            className="password-toggle"
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            aria-label={
                                showPassword
                                    ? 'Ocultar senha'
                                    : 'Mostrar senha'
                            }
                        >
                            {showPassword ? <EyeOff /> : <Eye />}
                        </button>
                    }
                />

                {/* Aceites legais */}
                <div className="space-y-3 rounded-xl border p-4">
                    <label className="flex cursor-pointer items-start gap-2.5 text-sm leading-relaxed">
                        <input
                            type="checkbox"
                            checked={acceptPrivacy}
                            onChange={(e) => setAcceptPrivacy(e.target.checked)}
                            disabled={carregando}
                            required
                            className="mt-1 h-4 w-4 shrink-0 accent-foreground"
                        />

                        <span>
                            Li e estou ciente do{" "}
                            <a
                                href="/legal/aviso-de-privacidade"
                                target="_blank"
                                rel="noreferrer"
                                className="font-semibold underline"
                                onClick={(e) => {
                                    e.preventDefault();
                                    window.open(
                                        "/legal/aviso-de-privacidade",
                                        "_blank",
                                        "noopener,noreferrer"
                                    );
                                }}
                            >
                                Aviso de Privacidade
                            </a>.
                        </span>
                    </label>

                    <label className="flex cursor-pointer items-start gap-2.5 text-sm leading-relaxed">
                        <input
                            type="checkbox"
                            checked={acceptTerms}
                            onChange={(e) => setAcceptTerms(e.target.checked)}
                            disabled={carregando}
                            required
                            className="mt-1 h-4 w-4 shrink-0 accent-foreground"
                        />

                        <span>
                            Li e aceito os{" "}
                            <a
                                href="/legal/termos-de-uso"
                                target="_blank"
                                rel="noreferrer"
                                className="font-semibold underline"
                                onClick={(e) => {
                                    e.preventDefault();
                                    window.open(
                                        "/legal/termos-de-uso",
                                        "_blank",
                                        "noopener,noreferrer"
                                    );
                                }}
                            >
                                Termos de Uso
                            </a>.
                        </span>
                    </label>
                </div>

                {/* Mensagens */}
                {erro && (
                    <p role="alert" className="text-sm text-destructive">
                        {erro}
                    </p>
                )}

                {notice && <AuthNotice>{notice}</AuthNotice>}

                {/* Cadastro tradicional */}
                <button
                    className="auth-button auth-button-primary"
                    type="submit"
                    disabled={
                        carregando ||
                        !acceptPrivacy ||
                        !acceptTerms
                    }
                >
                    {carregando ? "Criando conta..." : "Registrar"}
                    {!carregando && <ArrowRight />}
                </button>
            </form>

            <AuthDivider />

            {/* Cadastro com Google */}
            <GoogleAuthButton
                onSuccess={handleGoogleSuccess}
                onError={() =>
                    setErro("Não foi possível iniciar a autenticação com Google.")
                }
               disabled={carregando}
                text="signup_with"
            />

            <Link
                className="auth-login-link"
                to="/auth/login"
            >
                Já tenho login
            </Link>
        </AuthLayout>
    );
}
