import nodemailer from "nodemailer";

let transporter;

function getTransporter() {
    const {
        SMTP_HOST,
        SMTP_PORT,
        SMTP_SECURE,
        SMTP_USER,
        SMTP_PASSWORD,
    } = process.env;

    const missing = [];

    if (!SMTP_HOST) missing.push("SMTP_HOST");
    if (!SMTP_USER) missing.push("SMTP_USER");
    if (!SMTP_PASSWORD) missing.push("SMTP_PASSWORD");

    if (missing.length > 0) {
        throw new Error(
            `Configuração SMTP incompleta: ${missing.join(", ")}`
        );
    }

    if (!transporter) {
        transporter = nodemailer.createTransport({
            host: SMTP_HOST,
            port: Number(SMTP_PORT || 587),
            secure: String(SMTP_SECURE).toLowerCase() === "true",
            auth: {
                user: SMTP_USER,
                pass: SMTP_PASSWORD,
            },
        });
    }

    return transporter;
}

export async function verifyEmailConnection() {
    return getTransporter().verify();
}

export async function sendEmail({ to, subject, text, html }) {
    if (!to || !subject || (!text && !html)) {
        throw new Error("Destinatário, assunto e conteúdo do e-mail são obrigatórios.");
    }

    const mailFrom = process.env.MAIL_FROM || process.env.SMTP_USER;

    const result = await getTransporter().sendMail({
        from: mailFrom,
        to,
        subject,
        text,
        html,
    });

    return {
        messageId: result.messageId,
        accepted: result.accepted,
    };
}
