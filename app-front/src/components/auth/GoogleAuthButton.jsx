import { GoogleLogin } from "@react-oauth/google";

export default function GoogleAuthButton({
    onSuccess,
    onError,
    disabled = false,
    text = "continue_with",
}) {
    if (disabled) {
        return (
            <button
                className="auth-button auth-button-google"
                type="button"
                disabled
            >
                <span className="google-g" aria-hidden="true">G</span>
                Continuar com Google
            </button>
        );
    }

    return (
        <div className="flex w-full justify-center">
            <GoogleLogin
                onSuccess={onSuccess}
                onError={onError}
                theme="outline"
                size="large"
                shape="rectangular"
                text={text}
                width="350"
                locale="pt-BR"
            />
        </div>
    );
}
