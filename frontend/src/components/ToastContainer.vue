<script setup>
import { storeToRefs } from 'pinia';
import { useNotificationStore } from '@/stores/notifications';

const store = useNotificationStore();
const { items } = storeToRefs(store);
</script>

<template>
  <div class="toast-region" role="status" aria-live="polite">
    <TransitionGroup name="toast">
      <div v-for="item in items" :key="item.id" class="toast" :class="`toast-${item.type}`">
        <span>{{ item.message }}</span>
        <button type="button" class="toast-close" aria-label="Dismiss message" @click="store.dismiss(item.id)">
          ×
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toast-region {
  position: fixed;
  right: 1rem;
  bottom: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  z-index: 100;
  max-width: min(420px, calc(100vw - 2rem));
}
.toast {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.8rem 1rem;
  border-radius: var(--radius);
  box-shadow: var(--shadow-md);
  color: #fff;
  font-weight: 500;
}
.toast-success {
  background: var(--color-success);
}
.toast-error {
  background: var(--color-danger);
}
.toast-close {
  background: none;
  border: none;
  color: inherit;
  font-size: 1.25rem;
  line-height: 1;
  cursor: pointer;
}
.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(10px);
}
.toast-enter-active,
.toast-leave-active {
  transition: all 0.2s ease;
}
</style>
