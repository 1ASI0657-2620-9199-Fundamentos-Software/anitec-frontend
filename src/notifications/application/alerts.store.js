import { defineStore } from "pinia";
import { computed, ref } from "vue";
import { AlertsApi } from "../infrastructure/alerts-api.js";
import { AlertAssembler } from "../infrastructure/alert.assembler.js";

const api = new AlertsApi();

/**
 * Store of the alerts about due dates that nobody confirmed (US-070).
 *
 * A pending alert whose date passed stays visible as overdue until the rancher confirms, postpones or closes it.
 */
const useAlertsStore = defineStore("alerts", () => {
    const alerts = ref([]);
    const loaded = ref(false);
    const loading = ref(false);

    /** Key of `alerts.errors` for the last failure, or null when there is none. */
    const errorKey = ref(null);

    /** Alerts that still need attention: pending, overdue or due. */
    const pending = computed(() => alerts.value.filter((alert) => alert.status === "Pending"));

    const pendingCount = computed(() => pending.value.length);

    const overdueCount = computed(() => alerts.value.filter((alert) => alert.isOverdue).length);

    /** Maps a failed request to the key of the message that the view shows. */
    function classify(error) {
        const status = error?.response?.status;
        if (!status) return "network";
        if (status === 404) return "notFound";
        if (status === 409) return "conflict";
        if (status === 400) return "invalid";
        return "unknown";
    }

    function replace(entity) {
        const index = alerts.value.findIndex((alert) => alert.id === entity.id);
        if (index >= 0) alerts.value[index] = entity;
        else alerts.value.push(entity);
    }

    /** @returns {Promise<Object[]>} Loads the alerts of the rancher. */
    function fetchAlerts() {
        loading.value = true;
        return api
            .getAlerts()
            .then((response) => {
                alerts.value = AlertAssembler.toEntitiesFromResponse(response);
                loaded.value = true;
                errorKey.value = null;
                return alerts.value;
            })
            .catch((error) => {
                errorKey.value = classify(error);
                return [];
            })
            .finally(() => {
                loading.value = false;
            });
    }

    function run(request) {
        errorKey.value = null;
        return request
            .then((response) => {
                replace(AlertAssembler.toEntityFromResource(response.data));
                return true;
            })
            .catch((error) => {
                errorKey.value = classify(error);
                return false;
            });
    }

    /** @param {number} id @returns {Promise<boolean>} */
    function confirmAlert(id) {
        return run(api.confirm(id));
    }

    /** @param {number} id @param {string} reason @param {number} days @returns {Promise<boolean>} */
    function snoozeAlert(id, reason, days) {
        return run(api.snooze(id, reason, days));
    }

    /** @param {number} id @param {string} [reason] @returns {Promise<boolean>} */
    function closeAlert(id, reason) {
        return run(api.close(id, reason));
    }

    function reset() {
        alerts.value = [];
        loaded.value = false;
        errorKey.value = null;
    }

    return {
        alerts,
        loaded,
        loading,
        errorKey,
        pending,
        pendingCount,
        overdueCount,
        fetchAlerts,
        confirmAlert,
        snoozeAlert,
        closeAlert,
        reset,
    };
});

export default useAlertsStore;
