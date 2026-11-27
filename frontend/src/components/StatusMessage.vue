<script setup>
// Reusable loading / empty / error state.
defineProps({
  type: { type: String, default: 'empty', validator: (v) => ['loading', 'empty', 'error'].includes(v) },
  message: { type: String, required: true },
});
defineEmits(['retry']);
</script>

<template>
  <div
    class="status"
    :class="`status-${type}`"
    :role="type === 'error' ? 'alert' : 'status'"
  >
    <span v-if="type === 'loading'" class="spinner" aria-hidden="true"></span>
    <span>{{ message }}</span>
    <button v-if="type === 'error'" type="button" class="btn btn-secondary btn-sm" @click="$emit('retry')">
      Try again
    </button>
    <slot />
  </div>
</template>

<style scoped>
.status {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 0.75rem;
  padding: 1.5rem 1rem;
  border-radius: var(--radius);
  text-align: center;
}
.status-loading,
.status-empty {
  background: var(--color-info-bg);
  color: var(--color-muted);
}
.status-error {
  background: var(--color-danger-bg);
  color: var(--color-danger);
}
.spinner {
  width: 1.1rem;
  height: 1.1rem;
  border: 3px solid var(--color-border);
  border-top-color: var(--color-primary);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
@media (prefers-reduced-motion: reduce) {
  .spinner {
    animation-duration: 2s;
  }
}
</style>
