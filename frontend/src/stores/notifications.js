import { ref } from 'vue';
import { defineStore } from 'pinia';

// App-wide toast messages. Any component or store can call
// notify.success('...') or notify.error('...').
export const useNotificationStore = defineStore('notifications', () => {
  const items = ref([]);
  let nextId = 1;

  function dismiss(id) {
    items.value = items.value.filter((item) => item.id !== id);
  }

  function push(message, type, timeout) {
    const id = nextId++;
    items.value.push({ id, message, type });
    if (timeout) setTimeout(() => dismiss(id), timeout);
    return id;
  }

  const success = (message) => push(message, 'success', 4000);
  const error = (message) => push(message, 'error', 7000);

  return { items, success, error, dismiss };
});
