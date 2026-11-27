<script setup>
import { ref, computed, onMounted } from 'vue';
import { storeToRefs } from 'pinia';
import PageHeader from '@/components/PageHeader.vue';
import StatusMessage from '@/components/StatusMessage.vue';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import CourseForm from '@/components/courses/CourseForm.vue';
import CourseTable from '@/components/courses/CourseTable.vue';
import { useCourseStore } from '@/stores/courses';
import { useNotificationStore } from '@/stores/notifications';

const courseStore = useCourseStore();
const notify = useNotificationStore();
const { sortedCourses, count, loading, error } = storeToRefs(courseStore);

// Quick client-side filter for the course list
const filter = ref('');
const filteredCourses = computed(() => {
  const term = filter.value.trim().toLowerCase();
  if (!term) return sortedCourses.value;
  return sortedCourses.value.filter(
    (c) => c.courseId.toLowerCase().includes(term) || c.courseName.toLowerCase().includes(term)
  );
});

const noMatchMessage = computed(() => `No courses match "${filter.value.trim()}".`);

// Delete flow
const pendingDelete = ref(null);
const deletingId = ref('');

async function confirmDelete() {
  const course = pendingDelete.value;
  if (!course) return;
  deletingId.value = course.courseId;
  try {
    const result = await courseStore.deleteCourse(course.courseId);
    const removed = result.enrollmentsRemoved;
    notify.success(
      `${course.courseId} was deleted${removed ? ` along with ${removed} enrollment(s)` : ''}.`
    );
  } catch (err) {
    notify.error(err.message);
  } finally {
    deletingId.value = '';
    pendingDelete.value = null;
  }
}

onMounted(() => {
  courseStore.fetchCourses();
});
</script>

<template>
  <PageHeader title="Courses" subtitle="Add courses, view the course list, and remove courses." />

  <section class="card" aria-labelledby="add-course-heading">
    <h2 id="add-course-heading">Add a course</h2>
    <CourseForm />
  </section>

  <section class="card" aria-labelledby="course-list-heading" aria-live="polite">
    <div class="list-header">
      <h2 id="course-list-heading">All courses ({{ count }})</h2>
      <div v-if="count > 0" class="field filter-field">
        <label for="course-filter" class="sr-only">Filter courses</label>
        <input id="course-filter" v-model="filter" type="search" placeholder="Filter courses…" />
      </div>
    </div>

    <StatusMessage v-if="loading" type="loading" message="Loading courses…" />
    <StatusMessage v-else-if="error" type="error" :message="error" @retry="courseStore.fetchCourses()" />
    <StatusMessage v-else-if="count === 0" type="empty" message="No courses yet. Add one above." />
    <StatusMessage
      v-else-if="filteredCourses.length === 0"
      type="empty"
      :message="noMatchMessage"
    />
    <CourseTable
      v-else
      :courses="filteredCourses"
      caption="All courses"
      :deleting-id="deletingId"
      @delete="pendingDelete = $event"
    />
  </section>

  <ConfirmDialog
    :open="!!pendingDelete"
    title="Delete course?"
    :message="pendingDelete ? `Delete ${pendingDelete.courseId} – ${pendingDelete.courseName}? All enrollments in this course will also be removed.` : ''"
    confirm-label="Delete course"
    :busy="!!deletingId"
    @confirm="confirmDelete"
    @cancel="pendingDelete = null"
  />
</template>

<style scoped>
.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
  margin-bottom: 1rem;
}
.list-header h2 {
  margin: 0;
}
.filter-field {
  flex: 0 1 260px;
}
</style>
