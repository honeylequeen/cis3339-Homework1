<script setup>
import { ref, watch, useId } from 'vue';

// Accessible confirmation modal built on the native <dialog> element
// (keyboard focus stays inside it and Escape closes it).
const props = defineProps({
  open: { type: Boolean, default: false },
  title: { type: String, default: 'Are you sure?' },
  message: { type: String, default: '' },
  confirmLabel: { type: String, default: 'Delete' },
  busy: { type: Boolean, default: false },
});
const emit = defineEmits(['confirm', 'cancel']);

const dialogRef = ref(null);
const titleId = useId();

watch(
  () => props.open,
  (isOpen) => {
    const dialog = dialogRef.value;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }
);

function onCancel(event) {
  event.preventDefault();
  if (!props.busy) emit('cancel');
}
</script>

<template>
  <dialog ref="dialogRef" class="confirm-dialog" :aria-labelledby="titleId" @cancel="onCancel">
    <h2 :id="titleId">{{ title }}</h2>
    <p>{{ message }}</p>
    <div class="form-actions">
      <button type="button" class="btn btn-secondary" :disabled="busy" @click="emit('cancel')">Cancel</button>
      <button type="button" class="btn btn-primary" :disabled="busy" @click="emit('confirm')">
        {{ busy ? 'Working…' : confirmLabel }}
      </button>
    </div>
  </dialog>
</template>

<style scoped>
.confirm-dialog {
  border: none;
  border-radius: var(--radius);
  box-shadow: var(--shadow-md);
  padding: 1.5rem;
  width: min(440px, calc(100vw - 2rem));
}
.confirm-dialog::backdrop {
  background: rgba(16, 24, 40, 0.45);
}
.confirm-dialog h2 {
  margin-top: 0;
}
.form-actions {
  justify-content: flex-end;
}
</style>
