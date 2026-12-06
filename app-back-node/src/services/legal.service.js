
import pool from "../config/database.js";

const CURRENT_DOCUMENTS = {
    privacy: "2.0",
    terms: "1.0",
};

export async function getLegalStatus(userId) {
    const { rows } = await pool.query(
        `SELECT document_type, document_version
         FROM user_legal_acceptances
         WHERE user_id = $1`,
        [userId]
    );

    const privacyAccepted = rows.some(
        (item) =>
            item.document_type === "privacy" &&
            item.document_version === CURRENT_DOCUMENTS.privacy
    );

    const termsAccepted = rows.some(
        (item) =>
            item.document_type === "terms" &&
            item.document_version === CURRENT_DOCUMENTS.terms
    );

    return {
        allAccepted: privacyAccepted && termsAccepted,
        privacyAccepted,
        termsAccepted,
        documents: {
            privacy: {
                version: CURRENT_DOCUMENTS.privacy,
                accepted: privacyAccepted,
            },
            terms: {
                version: CURRENT_DOCUMENTS.terms,
                accepted: termsAccepted,
            },
        },
    };
}

export async function acceptCurrentLegalDocuments(userId) {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        for (const [documentType, documentVersion] of Object.entries(
            CURRENT_DOCUMENTS
        )) {
            await client.query(
                `INSERT INTO user_legal_acceptances
                    (user_id, document_type, document_version, accepted_at)
                 VALUES ($1, $2, $3, NOW())
                 ON CONFLICT (user_id, document_type, document_version)
                 DO NOTHING`,
                [userId, documentType, documentVersion]
            );
        }

        await client.query("COMMIT");

        return await getLegalStatus(userId);
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    } finally {
        client.release();
    }
}
