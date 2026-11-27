<script setup>
import PageHeader from '@/components/PageHeader.vue';
</script>

<template>
  <PageHeader title="Page not found" subtitle="The page you're looking for doesn't exist." />
  <section class="card">
    <RouterLink to="/students" class="btn btn-primary">Go to Students</RouterLink>
  </section>
</template>
