
CREATE TABLE IF NOT EXISTS user_legal_acceptances (
    user_id TEXT NOT NULL,
    document_type VARCHAR(30) NOT NULL,
    document_version VARCHAR(20) NOT NULL,
    accepted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT user_legal_acceptances_unique
        UNIQUE (user_id, document_type, document_version),

    CONSTRAINT user_legal_acceptances_document_type_check
        CHECK (document_type IN ('privacy', 'terms'))
);
