import { randomBytes, randomUUID } from "node:crypto";
import bcrypt from "bcrypt";
import { OAuth2Client } from "google-auth-library";

import pool from "../config/database.js";
import authConfig from "../config/auth.js";
import {
    generateAccessToken,
    generateRefreshToken,
    hashRefreshToken,
} from "./auth.service.js";

const googleClient = new OAuth2Client();

function authError(message, statusCode) {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
}

export async function loginWithGoogle(credential) {
    const clientId = process.env.GOOGLE_CLIENT_ID;

    if (!clientId) {
        throw authError("O login com Google ainda não está configurado no servidor.", 503);
    }

    let payload;

    try {
        const ticket = await googleClient.verifyIdToken({
            idToken: credential,
            audience: clientId,
        });

        payload = ticket.getPayload();
    } catch {
        throw authError("Não foi possível validar sua conta Google.", 401);
    }

    if (!payload?.sub || !payload?.email || payload.email_verified !== true) {
        throw authError("A conta Google precisa ter um e-mail verificado.", 401);
    }

    const googleSub = payload.sub;
    const email = payload.email.trim().toLowerCase();
    const name = payload.name?.trim() || email.split("@")[0];

    const result = await pool.query(
        `SELECT id, name, email, google_sub
         FROM users
         WHERE google_sub = $1 OR LOWER(email) = $2
         LIMIT 1`,
        [googleSub, email]
    );

    let user = result.rows[0];

    if (user) {
        if (user.google_sub && user.google_sub !== googleSub) {
            throw authError("Esta conta já está vinculada a outro acesso Google.", 409);
        }

        if (!user.google_sub) {
            await pool.query(
                `UPDATE users
                 SET google_sub = $1,
                     updated_at = CURRENT_TIMESTAMP
                 WHERE id = $2`,
                [googleSub, user.id]
            );
        }
    } else {
        const id = randomUUID();

        // A conta Google não utiliza senha local.
        const randomPassword = randomBytes(48).toString("hex");
        const passwordHash = await bcrypt.hash(
            randomPassword,
            authConfig.bcryptRounds
        );

        const inserted = await pool.query(
            `INSERT INTO users (id, name, email, password_hash, google_sub)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING id, name, email, google_sub`,
            [id, name, email, passwordHash, googleSub]
        );

        user = inserted.rows[0];
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken();
    const tokenHash = hashRefreshToken(refreshToken);

    const expiresAt = new Date(
        Date.now() + authConfig.refreshTokenExpiresDays * 86400000
    );

    await pool.query(
        `INSERT INTO refresh_tokens (id, user_id, token_hash, expires_at)
         VALUES ($1, $2, $3, $4)`,
        [randomUUID(), user.id, tokenHash, expiresAt]
    );

    return {
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
        },
        accessToken,
        refreshToken,
    };
}
