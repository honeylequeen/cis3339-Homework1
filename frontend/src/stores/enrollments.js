import { ref, computed } from 'vue';
import { defineStore } from 'pinia';
import { api } from '@/api/client';

// Enrollment actions and the roster of the currently selected course.
export const useEnrollmentStore = defineStore('enrollments', () => {
  const rosterCourseId = ref('');
  const roster = ref([]);
  const rosterLoading = ref(false);
  const rosterError = ref('');
  let latestRequest = 0;

  const rosterCount = computed(() => roster.value.length);

  async function loadRoster(courseId) {
    rosterCourseId.value = courseId;
    rosterError.value = '';
    if (!courseId) {
      roster.value = [];
      return;
    }
    const requestId = ++latestRequest; // ignore out-of-order responses
    rosterLoading.value = true;
    try {
      const students = await api.get(`/courses/${encodeURIComponent(courseId)}/students`);
      if (requestId === latestRequest) roster.value = students;
    } catch (err) {
      if (requestId === latestRequest) {
        roster.value = [];
        rosterError.value = err.message;
      }
    } finally {
      if (requestId === latestRequest) rosterLoading.value = false;
    }
  }

  async function enroll(studentId, courseId) {
    const result = await api.post('/enrollments', { studentId, courseId });
    if (rosterCourseId.value === courseId) await loadRoster(courseId);
    return result;
  }

  return { rosterCourseId, roster, rosterCount, rosterLoading, rosterError, loadRoster, enroll };
});
