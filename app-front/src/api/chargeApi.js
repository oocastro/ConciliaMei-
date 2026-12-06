import { apiRequest } from "./apiClient";

export function getCharges(params = {}) {
    const query = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
            query.append(key, value);
        }
    });

    const suffix = query.toString();

    return apiRequest(`/api/charges${suffix ? `?${suffix}` : ""}`);
}

export function createCharge(data) {
    return apiRequest("/api/charges", {
        method: "POST",
        body: JSON.stringify(data),
    });
}

export function confirmChargePayment(id) {
    return apiRequest(`/api/charges/${id}/pay`, {
        method: "PATCH",
    });
}

export function cancelCharge(id) {
    return apiRequest(`/api/charges/${id}/cancel`, {
        method: "PATCH",
    });
}
