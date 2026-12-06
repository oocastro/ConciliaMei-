import { useState } from 'react';
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, User } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

import AuthLayout, {
    AuthDivider,
    AuthField,
    AuthNotice
} from '../../../components/layout/AuthLayout';

import { register } from '../../../api/authApi';
import GoogleAuthButton from '../../../components/layout/GoogleAuthButton';
import { useAuth } from '@/context/useAuth';

export default function RegisterPage() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [acceptPrivacy, setAcceptPrivacy] = useState(false);
    const [acceptTerms, setAcceptTerms] = useState(false);

    const [carregando, setCarregando] = useState(false);
    const [erro, setErro] = useState("");
    const [notice, setNotice] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    const navigate = useNavigate();
    const { loginWithGoogle } = useAuth();

    async function handleSubmit(e) {
        e.preventDefault();

        setErro("");
        setNotice("");
        setCarregando(true);

        try {
            await register(
                name,
                email,
                password,
                acceptPrivacy,
                acceptTerms
            );

            navigate("/auth/sign-up", {
                state: {
                    registered: true,
                    email
                }
            });
        } catch (err) {
            setErro(err.message);
        } finally {
            setCarregando(false);
        }
    }

    async function handleGoogleSuccess(credential) {
        if (!acceptPrivacy || !acceptTerms) {
            setErro("Aceite o Aviso de Privacidade e os Termos de Uso antes de criar sua conta.");
            return;
        }

        setErro("");
        setNotice("");
        setCarregando(true);

        try {
            await loginWithGoogle(credential);
            navigate("/dashboard");
        } catch (error) {
            setErro(error.message);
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
                    o ConciliaMEI e ter mais controle sobre seu financeiro.
                </>
            }
        >
            <form className="auth-form" onSubmit={handleSubmit}>
                <AuthField
                    id="register-name"
                    label="Nome"
                    icon={User}
                    type="text"
                    placeholder="Nome"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={carregando}
                    required
                />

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

                <AuthField
                    id="register-password"
                    label="Senha"
                    icon={LockKeyhole}
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Digite sua senha"
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={carregando}
                    required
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
                            >
                                Termos de Uso
                            </a>.
                        </span>
                    </label>
                </div>

                {erro && <AuthNotice>{erro}</AuthNotice>}

                <button
                    className="auth-button auth-button-primary"
                    type="submit"
                    disabled={carregando || !acceptPrivacy || !acceptTerms}
                >
                    {carregando ? "Criando conta..." : "Registrar"}
                    {!carregando && <ArrowRight />}
                </button>
            </form>

            <AuthDivider />

            <GoogleAuthButton
                text="signup_with"
                onSuccess={handleGoogleSuccess}
                onError={setErro}
            />

            {notice && <AuthNotice>{notice}</AuthNotice>}

            <Link className="auth-login-link" to="/auth/sign-up">
                Já tenho login
            </Link>
        </AuthLayout>
    );
}
