<script setup>
import AppHeader from '@/components/AppHeader.vue';
import ToastContainer from '@/components/ToastContainer.vue';
</script>

<template>
  <a class="skip-link" href="#main-content">Skip to main content</a>
  <AppHeader />
  <main id="main-content" class="container" tabindex="-1">
    <RouterView />
  </main>
  <footer class="app-footer">
    <div class="container">CIS 3339 · Student Management System</div>
  </footer>
  <ToastContainer />
</template>
