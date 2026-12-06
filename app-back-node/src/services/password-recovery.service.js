import { createHash, randomBytes, randomUUID } from "node:crypto";
import bcrypt from "bcrypt";

import pool from "../config/database.js";
import authConfig from "../config/auth.js";
import { sendEmail } from "./email.service.js";

const RESET_TOKEN_MINUTES = 30;

function hashToken(token) {
    return createHash("sha256").update(token).digest("hex");
}

function escapeHtml(value = "") {
    return String(value).replace(/[&<>"']/g, (character) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;",
    })[character]);
}

export async function requestPasswordReset(email) {
    const { rows } = await pool.query(
        `SELECT id, name, email
         FROM users
         WHERE email = $1
         LIMIT 1`,
        [email]
    );

    const user = rows[0];

    // Não revela se o endereço está cadastrado.
    if (!user) return;

    const token = randomBytes(32).toString("hex");
    const tokenHash = hashToken(token);

    const expiresAt = new Date(
        Date.now() + RESET_TOKEN_MINUTES * 60 * 1000
    );

    await pool.query(
        `UPDATE password_reset_tokens
         SET used_at = CURRENT_TIMESTAMP
         WHERE user_id = $1
           AND used_at IS NULL`,
        [user.id]
    );

    await pool.query(
        `INSERT INTO password_reset_tokens
         (id, user_id, token_hash, expires_at)
         VALUES ($1, $2, $3, $4)`,
        [randomUUID(), user.id, tokenHash, expiresAt]
    );

    const frontendBaseUrl = (
        process.env.FRONTEND_URL || "http://localhost:5173"
    ).split(",")[0].trim().replace(/\/+$/, "");

    const resetUrl =
        `${frontendBaseUrl}/auth/reset-password?token=${encodeURIComponent(token)}`;

    try {
        await sendEmail({
            to: user.email,
            subject: "Redefinição de senha - ConciliaMEI",
            text: [
                `Olá, ${user.name}.`,
                "",
                "Recebemos uma solicitação para redefinir sua senha.",
                `Acesse o link abaixo em até ${RESET_TOKEN_MINUTES} minutos:`,
                resetUrl,
                "",
                "Se você não solicitou essa alteração, ignore este e-mail.",
            ].join("\n"),
            html: `
                <div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#222">
                    <h2>Redefinição de senha</h2>
                    <p>Olá, ${escapeHtml(user.name)}.</p>
                    <p>Recebemos uma solicitação para redefinir sua senha no ConciliaMEI.</p>
                    <p>
                        <a href="${resetUrl}"
                           style="display:inline-block;padding:12px 20px;background:#b91c1c;color:#fff;text-decoration:none;border-radius:6px">
                            Criar nova senha
                        </a>
                    </p>
                    <p>Este link expira em ${RESET_TOKEN_MINUTES} minutos e só pode ser utilizado uma vez.</p>
                    <p>Se você não solicitou essa alteração, ignore este e-mail.</p>
                </div>
            `,
        });
    } catch (error) {
        // Mantém a resposta pública neutra e invalida o link que não foi enviado.
        await pool.query(
            `UPDATE password_reset_tokens
             SET used_at = CURRENT_TIMESTAMP
             WHERE token_hash = $1
               AND used_at IS NULL`,
            [tokenHash]
        );

        console.error("Falha ao enviar e-mail de recuperação:", error.message);
    }
}

export async function resetUserPassword(token, password) {
    const tokenHash = hashToken(token);

    const passwordHash = await bcrypt.hash(
        password,
        authConfig.bcryptRounds
    );

    const connection = await pool.connect();

    try {
        await connection.query("BEGIN");

        const { rows } = await connection.query(
            `SELECT id, user_id
             FROM password_reset_tokens
             WHERE token_hash = $1
               AND used_at IS NULL
               AND expires_at > CURRENT_TIMESTAMP
             LIMIT 1
             FOR UPDATE`,
            [tokenHash]
        );

        const resetToken = rows[0];

        if (!resetToken) {
            await connection.query("ROLLBACK");
            return false;
        }

        await connection.query(
            `UPDATE users
             SET password_hash = $1,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $2`,
            [passwordHash, resetToken.user_id]
        );

        // Invalida todos os links pendentes desse usuário.
        await connection.query(
            `UPDATE password_reset_tokens
             SET used_at = CURRENT_TIMESTAMP
             WHERE user_id = $1
               AND used_at IS NULL`,
            [resetToken.user_id]
        );

        // Encerra as sessões existentes após a troca de senha.
        await connection.query(
            `UPDATE refresh_tokens
             SET revoked_at = CURRENT_TIMESTAMP
             WHERE user_id = $1
               AND revoked_at IS NULL`,
            [resetToken.user_id]
        );

        await connection.query("COMMIT");
        return true;
    } catch (error) {
        await connection.query("ROLLBACK");
        throw error;
    } finally {
        connection.release();
    }
}
