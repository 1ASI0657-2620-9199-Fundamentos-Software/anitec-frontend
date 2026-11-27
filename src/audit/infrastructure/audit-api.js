import { BaseApi } from "../../shared/infrastructure/base-api.js";

/**
 * Reads the audit log of the signed-in rancher (US-074). The log is read-only: there is no request to change it.
 */
export class AuditApi extends BaseApi {
    /**
     * @param {{action?: string, entityType?: string, limit?: number}} [filters] Optional filters.
     * @returns {Promise} Entries of the rancher, newest first.
     */
    getEntries(filters = {}) {
        const params = {};
        if (filters.action) params.action = filters.action;
        if (filters.entityType) params.entityType = filters.entityType;
        if (filters.limit) params.limit = filters.limit;
        return this.http.get("/audit-log", { params });
    }
}
