<script setup>
import { computed, onMounted, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import useAuditStore from "../../application/audit.store.js";

const { t, locale } = useI18n();

const store = useAuditStore();

const actions = [
  "RequestVeterinarianAccess",
  "ApproveVeterinarianAccess",
  "RejectVeterinarianAccess",
  "RemoveVeterinarianClient",
  "DeleteHerd",
  "DeleteAnimal",
  "DeleteAnimals",
  "CreateHealthEvent",
  "UpdateHealthEvent",
  "DeleteHealthEvent",
  "DeleteFinancialRecord",
  "DeleteDevice",
  "IssueDeviceApiKey",
];

// PrimeVue shows an empty field for a null value, so "all operations" has its own value.
const ALL = "all";

const selectedAction = ref(ALL);

const actionOptions = computed(() => [
  { label: t("audit.allActions"), value: ALL },
  ...actions.map((action) => ({ label: t(`audit.actions.${action}`), value: action })),
]);

const load = () =>
  store.fetchEntries({ action: selectedAction.value === ALL ? null : selectedAction.value });

onMounted(load);
watch(selectedAction, load);

const formatDateTime = (value) => {
  if (!value) return "";

  const tag = locale.value === "es" ? "es-PE" : "en-US";
  return new Date(value).toLocaleString(tag);
};

const actionLabel = (action) => (actions.includes(action) ? t(`audit.actions.${action}`) : action);

const entityLabel = (entry) => {
  const type = t(`audit.entities.${entry.entityType}`);
  return entry.entityId ? `${type} #${entry.entityId}` : type;
};

const actorLabel = (entry) => {
  const role = t(`audit.roles.${entry.actorRole}`);
  return entry.actorName ? `${entry.actorName} (${role})` : role;
};

/** Short form of the request id; the whole id is in the tooltip so it can be quoted when asking for support. */
const shortId = (id) => (id.length > 12 ? `${id.slice(0, 12)}...` : id);
</script>

<template>
  <section class="panel">
    <div class="panel-header">
      <div>
        <span class="section-chip">{{ t("audit.chip") }}</span>
        <h2>{{ t("audit.title") }}</h2>
        <p>{{ t("audit.subtitle") }}</p>
      </div>
    </div>

    <label class="audit-filter"
      >{{ t("audit.filterAction")
      }}<pv-select
        v-model="selectedAction"
        :options="actionOptions"
        option-label="label"
        option-value="value"
    /></label>

    <p v-if="store.errorKey" class="error-list" role="alert">
      {{ t(`audit.errors.${store.errorKey}`) }}
    </p>

    <pv-data-table :value="store.entries" :loading="store.loading" data-key="id" striped-rows paginator :rows="15">
      <pv-column :header="t('audit.when')">
        <template #body="{ data }">{{ formatDateTime(data.occurredAt) }}</template>
      </pv-column>
      <pv-column :header="t('audit.who')">
        <template #body="{ data }">{{ actorLabel(data) }}</template>
      </pv-column>
      <pv-column :header="t('audit.what')">
        <template #body="{ data }">{{ actionLabel(data.action) }}</template>
      </pv-column>
      <pv-column :header="t('audit.resource')">
        <template #body="{ data }">{{ entityLabel(data) }}</template>
      </pv-column>
      <pv-column :header="t('audit.result')">
        <template #body="{ data }">
          <pv-tag :value="t(`audit.results.${data.result}`)" :severity="data.result === 'Success' ? 'success' : 'danger'" />
        </template>
      </pv-column>
      <pv-column :header="t('audit.requestId')">
        <template #body="{ data }">
          <code v-if="data.correlationId" v-tooltip="data.correlationId">{{ shortId(data.correlationId) }}</code>
        </template>
      </pv-column>
      <template #empty>{{ t("audit.empty") }}</template>
    </pv-data-table>
  </section>
</template>

<style scoped>
.audit-filter {
  display: grid;
  gap: 0.35rem;
  max-width: 24rem;
  margin-bottom: 1rem;
}
</style>
