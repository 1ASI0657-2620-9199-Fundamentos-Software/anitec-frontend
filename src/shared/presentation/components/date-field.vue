<script setup>
import { computed, watch } from "vue";
import { useI18n } from "vue-i18n";
import { usePrimeVue } from "primevue/config";
import DatePicker from "primevue/datepicker";

/**
 * Date field with a button that opens a calendar. The value is always the text "yyyy-mm-dd" (or "") that the API
 * expects, built from the local day so the time zone never moves it.
 */
const props = defineProps({
  modelValue: { type: String, default: "" },
  required: { type: Boolean, default: false },
});
const emit = defineEmits(["update:modelValue"]);

const { locale } = useI18n();
const primevue = usePrimeVue();

const date = computed({
  get() {
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(props.modelValue ?? "");
    return match ? new Date(+match[1], +match[2] - 1, +match[3]) : null;
  },
  set(value) {
    // While the user is typing, the picker may hand over something that is not a date yet.
    if (value === null || value === "") emit("update:modelValue", "");
    else if (value instanceof Date) emit("update:modelValue", toText(value));
  },
});

function toText(value) {
  const month = String(value.getMonth() + 1).padStart(2, "0");
  const day = String(value.getDate()).padStart(2, "0");
  return `${value.getFullYear()}-${month}-${day}`;
}

/** Names of days and months in the language of the app; 1 January 2023 was a Sunday. */
function calendarTexts(language) {
  const tag = language === "es" ? "es-PE" : "en-US";
  const days = (weekday) =>
    Array.from({ length: 7 }, (_, index) =>
      new Intl.DateTimeFormat(tag, { weekday }).format(new Date(2023, 0, 1 + index)),
    );
  const months = (month) =>
    Array.from({ length: 12 }, (_, index) =>
      new Intl.DateTimeFormat(tag, { month }).format(new Date(2023, index, 1)),
    );
  return {
    dayNames: days("long"),
    dayNamesShort: days("short"),
    dayNamesMin: days("short").map((name) => name.slice(0, 2)),
    monthNames: months("long"),
    monthNamesShort: months("short"),
    firstDayOfWeek: language === "es" ? 1 : 0,
    today: language === "es" ? "Hoy" : "Today",
    clear: language === "es" ? "Limpiar" : "Clear",
    chooseDate: language === "es" ? "Elegir fecha" : "Choose date",
  };
}

watch(
  locale,
  (language) => {
    primevue.config.locale = { ...primevue.config.locale, ...calendarTexts(language) };
  },
  { immediate: true },
);
</script>

<template>
  <DatePicker
    v-model="date"
    class="date-field"
    date-format="dd/mm/yy"
    :placeholder="locale === 'es' ? 'dd/mm/aaaa' : 'dd/mm/yyyy'"
    :required="required"
    show-icon
    icon-display="button"
    show-button-bar
    fluid
  />
</template>
