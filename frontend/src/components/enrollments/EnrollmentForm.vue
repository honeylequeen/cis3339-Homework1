<script setup>
import { ref, computed, watch } from 'vue';
import { api } from '@/api/client';
import { storeToRefs } from 'pinia';
import { useStudentStore } from '@/stores/students';
import { useCourseStore } from '@/stores/courses';
import { useEnrollmentStore } from '@/stores/enrollments';
import { useNotificationStore } from '@/stores/notifications';

const emit = defineEmits(['enrolled']);

const { sortedStudents } = storeToRefs(useStudentStore());
const { sortedCourses } = storeToRefs(useCourseStore());
const enrollmentStore = useEnrollmentStore();
const notify = useNotificationStore();

const studentId = ref('');
const courseId = ref('');
const submitted = ref(false);
const saving = ref(false);
const serverError = ref('');

// Student IDs already enrolled in the selected course, so duplicates are caught
// before submitting (the server's unique index still rejects them as a backstop).
const enrolledIds = ref(new Set());
watch(courseId, async (id) => {
  enrolledIds.value = new Set();
  if (!id) return;
  try {
    const students = await api.get(`/courses/${encodeURIComponent(id)}/students`);
    if (courseId.value === id) enrolledIds.value = new Set(students.map((s) => s.studentId));
  } catch {
    // Not critical: the server still blocks duplicates.
  }
});

const studentName = (id) => sortedStudents.value.find((s) => s.studentId === id)?.name ?? id;

const errors = computed(() => {
  const e = {};
  if (!studentId.value) e.studentId = 'Select a student.';
  if (!courseId.value) e.courseId = 'Select a course.';
  if (studentId.value && courseId.value && enrolledIds.value.has(studentId.value)) {
    e.studentId = `${studentName(studentId.value)} is already enrolled in ${courseId.value}.`;
  }
  return e;
});
const showError = (field) => submitted.value && errors.value[field];

async function onSubmit() {
  submitted.value = true;
  serverError.value = '';
  if (Object.keys(errors.value).length) return;

  saving.value = true;
  try {
    const result = await enrollmentStore.enroll(studentId.value, courseId.value);
    notify.success(result.message);
    enrolledIds.value = new Set([...enrolledIds.value, studentId.value]);
    emit('enrolled', courseId.value);
    studentId.value = '';
    submitted.value = false;
  } catch (err) {
    serverError.value = err.message;
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <form novalidate @submit.prevent="onSubmit">
    <div v-if="serverError" class="alert alert-error" role="alert">{{ serverError }}</div>

    <div class="form-grid">
      <div class="field">
        <label for="enroll-student">Student</label>
        <select
          id="enroll-student"
          v-model="studentId"
          :aria-invalid="!!showError('studentId')"
          aria-describedby="enroll-student-error"
          @change="serverError = ''"
        >
          <option value="" disabled>Choose a student…</option>
          <option v-for="s in sortedStudents" :key="s._id" :value="s.studentId">
            {{ s.name }} ({{ s.studentId }})
          </option>
        </select>
        <span v-if="showError('studentId')" id="enroll-student-error" class="field-error">{{ errors.studentId }}</span>
      </div>

      <div class="field">
        <label for="enroll-course">Course</label>
        <select
          id="enroll-course"
          v-model="courseId"
          :aria-invalid="!!showError('courseId')"
          aria-describedby="enroll-course-error"
          @change="serverError = ''"
        >
          <option value="" disabled>Choose a course…</option>
          <option v-for="c in sortedCourses" :key="c._id" :value="c.courseId">
            {{ c.courseId }} – {{ c.courseName }}
          </option>
        </select>
        <span v-if="showError('courseId')" id="enroll-course-error" class="field-error">{{ errors.courseId }}</span>
      </div>
    </div>

    <div class="form-actions">
      <button type="submit" class="btn btn-primary" :disabled="saving">
        {{ saving ? 'Enrolling…' : 'Enroll student' }}
      </button>
    </div>
  </form>
</template>
