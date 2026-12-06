import {
    passwordResetRequestSchema,
    passwordResetSchema,
} from "../validators/auth.validator.js";

import {
    requestPasswordReset,
    resetUserPassword,
} from "../services/password-recovery.service.js";

export async function forgotPassword(req, res, next) {
    try {
        const validation = passwordResetRequestSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                status: "error",
                message: "Informe um endereço de e-mail válido.",
            });
        }

        await requestPasswordReset(validation.data.email);

        return res.status(200).json({
            status: "success",
            message: "Se o e-mail estiver cadastrado, enviaremos um link para redefinir sua senha.",
        });
    } catch (error) {
        next(error);
    }
}

export async function resetPassword(req, res, next) {
    try {
        const validation = passwordResetSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                status: "error",
                message: "Token ou senha inválidos. Confira os dados informados.",
            });
        }

        const updated = await resetUserPassword(
            validation.data.token,
            validation.data.password
        );

        if (!updated) {
            return res.status(400).json({
                status: "error",
                message: "Link inválido ou expirado. Solicite um novo link de recuperação.",
            });
        }

        return res.status(200).json({
            status: "success",
            message: "Senha redefinida com sucesso.",
        });
    } catch (error) {
        next(error);
    }
}
