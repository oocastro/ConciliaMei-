import { loginWithGoogle } from "../services/google-auth.service.js";
import authConfig from "../config/auth.js";

export async function googleAuth(req, res, next) {
    try {
        const credential = req.body?.credential;

        if (
            typeof credential !== "string" ||
            credential.length < 20 ||
            credential.length > 10000
        ) {
            return res.status(400).json({
                status: "error",
                message: "Credencial Google inválida.",
            });
        }

        const result = await loginWithGoogle(credential);
        const isProduction = process.env.NODE_ENV === "production";

        res.cookie("refreshToken", result.refreshToken, {
            httpOnly: true,
            secure: isProduction,
            sameSite: isProduction ? "none" : "lax",
            path: "/api/auth",
            maxAge: authConfig.refreshTokenExpiresDays * 86400000,
        });

        return res.status(200).json({
            status: "success",
            message: "Autenticação Google realizada com sucesso.",
            data: {
                user: result.user,
                accessToken: result.accessToken,
            },
        });
    } catch (error) {
        if (error.statusCode) {
            return res.status(error.statusCode).json({
                status: "error",
                message: error.message,
            });
        }

        next(error);
    }
}
