<script setup>
import { computed, onMounted, ref } from "vue";
import { useI18n } from "vue-i18n";
import useAlertsStore from "../../application/alerts.store.js";

const { t, locale } = useI18n();

const store = useAlertsStore();

onMounted(() => {
  store.fetchAlerts();
});

const filter = ref("Pending");

const filterOptions = computed(() => [
  { label: t("alerts.filter.Pending"), value: "Pending" },
  { label: t("alerts.filter.Snoozed"), value: "Snoozed" },
  { label: t("alerts.filter.Confirmed"), value: "Confirmed" },
  { label: t("alerts.filter.Closed"), value: "Closed" },
  { label: t("alerts.filter.all"), value: "all" },
]);

const visibleAlerts = computed(() =>
  store.alerts.filter((alert) => filter.value === "all" || alert.status === filter.value),
);

const severityByStatus = (status) => {
  if (status === "Pending") return "warn";
  if (status === "Confirmed") return "success";
  if (status === "Snoozed") return "info";
  return "secondary";
};

/**
 * Formats a due date (yyyy-mm-dd) using the active language, without moving it to another day by the time zone.
 * @param {string} value Date as sent by the backend.
 * @returns {string}
 */
const formatDate = (value) => {
  if (!value) return "";

  const [year, month, day] = value.split("-").map(Number);
  const tag = locale.value === "es" ? "es-PE" : "en-US";
  return new Date(year, month - 1, day).toLocaleDateString(tag);
};

const formatDateTime = (value) => {
  if (!value) return "";

  const tag = locale.value === "es" ? "es-PE" : "en-US";
  return new Date(value).toLocaleString(tag);
};

const sourceLabel = (alert) => t(`alerts.source.${alert.sourceType}`);

const confirm = (alert) => store.confirmAlert(alert.id);

// Postponing needs a reason and a number of days (1 to 30).
const snoozeTarget = ref(null);
const snoozeReason = ref("");
const snoozeDays = ref(3);

const openSnooze = (alert) => {
  snoozeTarget.value = alert;
  snoozeReason.value = "";
  snoozeDays.value = 3;
};

const canSnooze = computed(
  () => snoozeReason.value.trim().length > 0 && snoozeDays.value >= 1 && snoozeDays.value <= 30,
);

const saveSnooze = async () => {
  if (!canSnooze.value) return;

  const done = await store.snoozeAlert(snoozeTarget.value.id, snoozeReason.value.trim(), snoozeDays.value);
  if (done) snoozeTarget.value = null;
};

const closeTarget = ref(null);
const closeReason = ref("");

const openClose = (alert) => {
  closeTarget.value = alert;
  closeReason.value = "";
};

const saveClose = async () => {
  const done = await store.closeAlert(closeTarget.value.id, closeReason.value.trim());
  if (done) closeTarget.value = null;
};
</script>

<template>
  <section class="panel">
    <div class="panel-header">
      <div>
        <span class="section-chip">{{ t("alerts.chip") }}</span>
        <h2>{{ t("alerts.title") }}</h2>
        <p>{{ t("alerts.subtitle") }}</p>
      </div>
    </div>

    <pv-select-button
      v-model="filter"
      :options="filterOptions"
      option-label="label"
      option-value="value"
      :allow-empty="false"
      class="alerts-filter"
    />

    <p v-if="store.errorKey" class="error-list" role="alert">
      {{ t(`alerts.errors.${store.errorKey}`) }}
    </p>

    <div class="assigned-client-grid">
      <article v-for="alert in visibleAlerts" :key="alert.id" class="assigned-client-card">
        <header>
          <div>
            <span>{{ sourceLabel(alert) }}</span>
            <h3>{{ alert.title }}</h3>
          </div>
          <div class="alert-tags">
            <pv-tag v-if="alert.isOverdue" :value="t('alerts.overdue')" severity="danger" />
            <pv-tag :value="t(`alerts.status.${alert.status}`)" :severity="severityByStatus(alert.status)" />
          </div>
        </header>

        <dl>
          <div>
            <dt>{{ t("alerts.dueOn", { date: formatDate(alert.dueDate) }) }}</dt>
          </div>
          <div v-if="alert.animalId">
            <dt>{{ t("alerts.animal", { id: alert.animalId }) }}</dt>
          </div>
          <div v-if="alert.resolutionReason">
            <dt>{{ t("alerts.reason", { reason: alert.resolutionReason }) }}</dt>
          </div>
          <div v-if="alert.resolvedAt">
            <dt>{{ t("alerts.resolvedOn", { date: formatDateTime(alert.resolvedAt) }) }}</dt>
          </div>
          <div v-if="alert.emailSent">
            <dt><i class="pi pi-envelope"></i> {{ t("alerts.emailSent") }}</dt>
          </div>
        </dl>

        <footer>
          <template v-if="alert.status === 'Pending'">
            <pv-button :label="t('alerts.confirm')" icon="pi pi-check" @click="confirm(alert)" />
            <pv-button
              :label="t('alerts.snooze')"
              icon="pi pi-clock"
              severity="secondary"
              outlined
              @click="openSnooze(alert)"
            />
          </template>
          <pv-button
            v-if="alert.status !== 'Closed'"
            :label="t('alerts.close')"
            icon="pi pi-times"
            severity="danger"
            outlined
            @click="openClose(alert)"
          />
        </footer>
      </article>
    </div>

    <p v-if="store.loaded && !visibleAlerts.length" class="empty-state">
      {{ t("alerts.empty") }}
    </p>

    <pv-dialog
      :visible="snoozeTarget !== null"
      modal
      :header="t('alerts.snoozeTitle')"
      :style="{ width: '28rem' }"
      @update:visible="(open) => !open && (snoozeTarget = null)"
    >
      <div class="form-grid">
        <label class="full"
          >{{ t("alerts.snoozeReason")
          }}<pv-textarea v-model="snoozeReason" rows="3" maxlength="300" required
        /></label>
        <label class="full"
          >{{ t("alerts.snoozeDays")
          }}<pv-input-number v-model="snoozeDays" :min="1" :max="30" show-buttons
        /></label>
      </div>
      <template #footer>
        <pv-button :label="t('alerts.cancel')" severity="secondary" text @click="snoozeTarget = null" />
        <pv-button :label="t('alerts.snooze')" icon="pi pi-clock" :disabled="!canSnooze" @click="saveSnooze" />
      </template>
    </pv-dialog>

    <pv-dialog
      :visible="closeTarget !== null"
      modal
      :header="t('alerts.closeTitle')"
      :style="{ width: '28rem' }"
      @update:visible="(open) => !open && (closeTarget = null)"
    >
      <div class="form-grid">
        <p class="full">{{ t("alerts.closeHint") }}</p>
        <label class="full"
          >{{ t("alerts.closeReason")
          }}<pv-textarea v-model="closeReason" rows="3" maxlength="300"
        /></label>
      </div>
      <template #footer>
        <pv-button :label="t('alerts.cancel')" severity="secondary" text @click="closeTarget = null" />
        <pv-button :label="t('alerts.close')" icon="pi pi-times" severity="danger" @click="saveClose" />
      </template>
    </pv-dialog>
  </section>
</template>

<style scoped>
.alerts-filter {
  margin-bottom: 1rem;
}

.alert-tags {
  display: flex;
  gap: 0.4rem;
  flex-wrap: wrap;
}
</style>
