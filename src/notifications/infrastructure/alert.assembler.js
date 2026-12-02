/**
 * Converts backend alert resources into frontend alert objects.
 */
export class AlertAssembler {
    /**
     * @param {Object} resource Alert data from the backend.
     * @returns {Object}
     */
    static toEntityFromResource(resource) {
        return {
            id: resource.id,
            sourceType: resource.sourceType,
            sourceId: resource.sourceId,
            title: resource.title,
            animalId: resource.animalId ?? null,
            dueDate: resource.dueDate,
            status: resource.status,
            isOverdue: Boolean(resource.isOverdue),
            resolutionReason: resource.resolutionReason ?? "",
            resolvedAt: resource.resolvedAt ?? null,
            createdAt: resource.createdAt,
            emailSent: Boolean(resource.emailSent),
        };
    }

    /**
     * @param {Object} response HTTP response with a list of alerts.
     * @returns {Object[]}
     */
    static toEntitiesFromResponse(response) {
        if (response.status !== 200 || !Array.isArray(response.data)) return [];
        return response.data.map((resource) => this.toEntityFromResource(resource));
    }
}
