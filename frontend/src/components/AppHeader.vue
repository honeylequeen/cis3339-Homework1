<script setup>
import { ref, watch } from 'vue';
import { useRoute } from 'vue-router';

const links = [
  { to: '/students', label: 'Students' },
  { to: '/courses', label: 'Courses' },
  { to: '/enrollments', label: 'Enrollments' },
];

const menuOpen = ref(false);
const route = useRoute();

// Close the mobile menu after navigating.
watch(() => route.fullPath, () => {
  menuOpen.value = false;
});
</script>

<template>
  <header class="app-header">
    <div class="container header-inner">
      <RouterLink to="/" class="brand">
        <img src="/favicon.svg" alt="" width="28" height="28" />
        <span>Student Management</span>
      </RouterLink>

      <button
        type="button"
        class="menu-toggle"
        :aria-expanded="menuOpen"
        aria-controls="main-nav"
        @click="menuOpen = !menuOpen"
      >
        <span class="sr-only">Toggle navigation</span>
        <span aria-hidden="true">☰</span>
      </button>

      <nav id="main-nav" class="main-nav" :class="{ open: menuOpen }" aria-label="Main">
        <RouterLink v-for="link in links" :key="link.to" :to="link.to" class="nav-link">
          {{ link.label }}
        </RouterLink>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.app-header {
  background: var(--color-primary);
  color: #fff;
  box-shadow: var(--shadow-sm);
}
.header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  min-height: 64px;
  flex-wrap: wrap;
}
.brand {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  color: #fff;
  font-weight: 700;
  font-size: 1.1rem;
  text-decoration: none;
}
.brand img {
  border-radius: 6px;
  outline: 2px solid rgba(255, 255, 255, 0.6);
}
.main-nav {
  display: flex;
  gap: 0.25rem;
}
.nav-link {
  color: #fff;
  text-decoration: none;
  padding: 0.5rem 0.9rem;
  border-radius: var(--radius);
  font-weight: 500;
}
.nav-link:hover {
  background: rgba(255, 255, 255, 0.15);
}
.nav-link.router-link-active {
  background: #fff;
  color: var(--color-primary);
}
.nav-link:focus-visible,
.brand:focus-visible,
.menu-toggle:focus-visible {
  outline: 3px solid #fff;
  outline-offset: 2px;
}
.menu-toggle {
  display: none;
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.6);
  color: #fff;
  font-size: 1.25rem;
  border-radius: var(--radius);
  padding: 0.25rem 0.65rem;
  cursor: pointer;
}

@media (max-width: 640px) {
  .menu-toggle {
    display: block;
  }
  .main-nav {
    display: none;
    flex-direction: column;
    width: 100%;
    padding-bottom: 0.75rem;
  }
  .main-nav.open {
    display: flex;
  }
}
</style>
