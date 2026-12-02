import { BaseApi } from "../../shared/infrastructure/base-api.js";

/**
 * Handles HTTP requests for the alerts about due dates (US-070).
 */
export class AlertsApi extends BaseApi {
    /** @returns {Promise} Lists the alerts of the signed-in rancher. */
    getAlerts() {
        return this.http.get("/alerts");
    }

    /** @param {number} id Alert identifier. @returns {Promise} */
    confirm(id) {
        return this.http.patch(`/alerts/${id}/confirm`);
    }

    /**
     * Postpones an alert. A reason is required by the backend.
     * @param {number} id Alert identifier.
     * @param {string} reason Why it is postponed.
     * @param {number} days From 1 to 30.
     * @returns {Promise}
     */
    snooze(id, reason, days) {
        return this.http.patch(`/alerts/${id}/snooze`, { reason, days });
    }

    /**
     * Closes an alert without confirming the original attention.
     * @param {number} id Alert identifier.
     * @param {string} [reason] Optional reason.
     * @returns {Promise}
     */
    close(id, reason) {
        return this.http.patch(`/alerts/${id}/close`, { reason: reason || null });
    }
}
