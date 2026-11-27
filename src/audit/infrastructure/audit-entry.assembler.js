/**
 * Converts backend audit entries into frontend objects.
 */
export class AuditEntryAssembler {
    /**
     * @param {Object} resource Audit entry from the backend.
     * @returns {Object}
     */
    static toEntityFromResource(resource) {
        return {
            id: resource.id,
            correlationId: resource.correlationId ?? "",
            actorUserId: resource.actorUserId,
            actorName: resource.actorName ?? "",
            actorRole: resource.actorRole,
            action: resource.action,
            entityType: resource.entityType,
            entityId: resource.entityId ?? null,
            occurredAt: resource.occurredAt,
            result: resource.result,
            details: AuditEntryAssembler.#parseDetails(resource.details),
        };
    }

    /**
     * @param {Object} response HTTP response with a list of entries.
     * @returns {Object[]}
     */
    static toEntitiesFromResponse(response) {
        if (response.status !== 200 || !Array.isArray(response.data)) return [];
        return response.data.map((resource) => this.toEntityFromResource(resource));
    }

    static #parseDetails(value) {
        if (!value) return null;

        try {
            return JSON.parse(value);
        } catch {
            return null;
        }
    }
}
