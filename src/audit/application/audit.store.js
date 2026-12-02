import { defineStore } from "pinia";
import { ref } from "vue";
import { AuditApi } from "../infrastructure/audit-api.js";
import { AuditEntryAssembler } from "../infrastructure/audit-entry.assembler.js";

const api = new AuditApi();

/**
 * Store of the audit log of the rancher: who did what with its data (US-074).
 */
const useAuditStore = defineStore("audit", () => {
    const entries = ref([]);
    const loaded = ref(false);
    const loading = ref(false);

    /** Key of `audit.errors` for the last failure, or null when there is none. */
    const errorKey = ref(null);

    /**
     * @param {{action?: string, entityType?: string}} [filters] Optional filters.
     * @returns {Promise<Object[]>}
     */
    function fetchEntries(filters = {}) {
        loading.value = true;
        return api
            .getEntries({ ...filters, limit: 200 })
            .then((response) => {
                entries.value = AuditEntryAssembler.toEntitiesFromResponse(response);
                loaded.value = true;
                errorKey.value = null;
                return entries.value;
            })
            .catch((error) => {
                errorKey.value = error?.response ? "unknown" : "network";
                return [];
            })
            .finally(() => {
                loading.value = false;
            });
    }

    return { entries, loaded, loading, errorKey, fetchEntries };
});

export default useAuditStore;
