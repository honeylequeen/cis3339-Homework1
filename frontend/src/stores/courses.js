import { ref, computed } from 'vue';
import { defineStore } from 'pinia';
import { api } from '@/api/client';

// "cis   3339" -> "CIS 3339" (matches how the backend stores course IDs)
export const normalizeCourseId = (value) => value.trim().replace(/\s+/g, ' ').toUpperCase();

// Shared course state — used by the Courses view and the Enrollments view.
export const useCourseStore = defineStore('courses', () => {
  const courses = ref([]);
  const loading = ref(false);
  const loaded = ref(false);
  const error = ref('');

  const sortedCourses = computed(() =>
    [...courses.value].sort((a, b) => a.courseId.localeCompare(b.courseId))
  );
  const count = computed(() => courses.value.length);

  function courseIdExists(courseId) {
    const normalized = normalizeCourseId(courseId);
    return courses.value.some((c) => c.courseId === normalized);
  }

  async function fetchCourses() {
    loading.value = true;
    error.value = '';
    try {
      courses.value = await api.get('/courses');
      loaded.value = true;
    } catch (err) {
      error.value = err.message;
    } finally {
      loading.value = false;
    }
  }

  async function addCourse(data) {
    const result = await api.post('/courses', data);
    courses.value.push(result.course);
    return result;
  }

  async function deleteCourse(courseId) {
    const result = await api.delete(`/courses/${encodeURIComponent(courseId)}`);
    courses.value = courses.value.filter((c) => c.courseId !== courseId);
    return result;
  }

  return {
    courses,
    sortedCourses,
    count,
    loading,
    loaded,
    error,
    courseIdExists,
    fetchCourses,
    addCourse,
    deleteCourse,
  };
});
