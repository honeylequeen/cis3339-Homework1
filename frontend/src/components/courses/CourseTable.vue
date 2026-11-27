<script setup>
defineProps({
  courses: { type: Array, required: true },
  caption: { type: String, default: 'Courses' },
  deletingId: { type: String, default: '' },
});
defineEmits(['delete']);
</script>

<template>
  <div class="table-wrap">
    <table class="responsive">
      <caption class="sr-only">{{ caption }}</caption>
      <thead>
        <tr>
          <th scope="col">Course ID</th>
          <th scope="col">Course name</th>
          <th scope="col"><span class="sr-only">Actions</span></th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="course in courses" :key="course._id">
          <td data-label="Course ID"><strong>{{ course.courseId }}</strong></td>
          <td data-label="Course name">{{ course.courseName }}</td>
          <td class="actions">
            <div class="action-buttons">
            <RouterLink
              :to="{ name: 'enrollments', query: { course: course.courseId } }"
              class="btn btn-secondary btn-sm"
              :aria-label="`View roster for ${course.courseId}`"
            >
              Roster
            </RouterLink>
            <button
              type="button"
              class="btn btn-danger btn-sm"
              :disabled="deletingId === course.courseId"
              :aria-label="`Delete ${course.courseId}`"
              @click="$emit('delete', course)"
            >
              {{ deletingId === course.courseId ? 'Deleting…' : 'Delete' }}
            </button>
            </div>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.action-buttons {
  display: flex;
  gap: 0.5rem;
  justify-content: flex-end;
}
</style>
