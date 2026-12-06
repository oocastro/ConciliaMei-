import { apiRequest } from "./apiClient";

export async function getLegalStatus() {
    return apiRequest("/api/legal/status");
}

export async function acceptLegalDocuments() {
    return apiRequest("/api/legal/accept", {
        method: "POST",
        body: JSON.stringify({
            acceptPrivacy: true,
            acceptTerms: true,
        }),
    });
}
