import { ref, computed } from 'vue';
import { defineStore } from 'pinia';
import { api } from '@/api/client';

// Shared student state — used by the Students view and (later) the Enrollments view.
export const useStudentStore = defineStore('students', () => {
  const students = ref([]);
  const loading = ref(false);
  const loaded = ref(false);
  const error = ref('');

  const sortedStudents = computed(() =>
    [...students.value].sort((a, b) => a.name.localeCompare(b.name))
  );
  const count = computed(() => students.value.length);

  function studentIdExists(studentId) {
    return students.value.some((s) => s.studentId === String(studentId).trim());
  }

  async function fetchStudents() {
    loading.value = true;
    error.value = '';
    try {
      students.value = await api.get('/students');
      loaded.value = true;
    } catch (err) {
      error.value = err.message;
    } finally {
      loading.value = false;
    }
  }

  async function searchStudents(term) {
    return api.get(`/students?search=${encodeURIComponent(term.trim())}`);
  }

  async function addStudent(data) {
    const result = await api.post('/students', data);
    students.value.push(result.student);
    return result;
  }

  async function deleteStudent(studentId) {
    const result = await api.delete(`/students/${encodeURIComponent(studentId)}`);
    students.value = students.value.filter((s) => s.studentId !== studentId);
    return result;
  }

  return {
    students,
    sortedStudents,
    count,
    loading,
    loaded,
    error,
    studentIdExists,
    fetchStudents,
    searchStudents,
    addStudent,
    deleteStudent,
  };
});
