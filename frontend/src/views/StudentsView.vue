<script setup>
import { ref, computed, onMounted } from 'vue';
import { storeToRefs } from 'pinia';
import PageHeader from '@/components/PageHeader.vue';
import StatusMessage from '@/components/StatusMessage.vue';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import StudentForm from '@/components/students/StudentForm.vue';
import StudentTable from '@/components/students/StudentTable.vue';
import { useStudentStore } from '@/stores/students';
import { useNotificationStore } from '@/stores/notifications';

const studentStore = useStudentStore();
const notify = useNotificationStore();
const { sortedStudents, count, loading, error } = storeToRefs(studentStore);

// ----- Search -----
const searchTerm = ref('');
const searchResults = ref(null); // null = not searching, [] = no matches
const lastSearch = ref('');
const searching = ref(false);
const searchError = ref('');

async function onSearch() {
  const term = searchTerm.value.trim();
  searchError.value = '';
  if (!term) {
    searchError.value = 'Enter a name or student ID to search.';
    return;
  }
  searching.value = true;
  try {
    searchResults.value = await studentStore.searchStudents(term);
    lastSearch.value = term;
  } catch (err) {
    searchError.value = err.message;
  } finally {
    searching.value = false;
  }
}

function clearSearch() {
  searchTerm.value = '';
  searchResults.value = null;
  lastSearch.value = '';
  searchError.value = '';
}

const isSearching = computed(() => searchResults.value !== null);
const displayedStudents = computed(() => (isSearching.value ? searchResults.value : sortedStudents.value));
const tableHeading = computed(() =>
  isSearching.value
    ? `Search results for "${lastSearch.value}" (${searchResults.value.length})`
    : `All students (${count.value})`
);

const emptyMessage = computed(() =>
  isSearching.value ? `No students match "${lastSearch.value}".` : 'No students yet. Add one above.'
);

// ----- Delete -----
const pendingDelete = ref(null);
const deletingId = ref('');

async function confirmDelete() {
  const student = pendingDelete.value;
  if (!student) return;
  deletingId.value = student.studentId;
  try {
    const result = await studentStore.deleteStudent(student.studentId);
    if (isSearching.value) {
      searchResults.value = searchResults.value.filter((s) => s.studentId !== student.studentId);
    }
    const removed = result.enrollmentsRemoved;
    notify.success(
      `${student.name} was deleted${removed ? ` along with ${removed} enrollment(s)` : ''}.`
    );
  } catch (err) {
    notify.error(err.message);
  } finally {
    deletingId.value = '';
    pendingDelete.value = null;
  }
}

onMounted(() => {
  studentStore.fetchStudents();
});
</script>

<template>
  <PageHeader title="Students" subtitle="Add, search, and remove students." />

  <div class="grid-2">
    <section class="card" aria-labelledby="add-student-heading">
      <h2 id="add-student-heading">Add a student</h2>
      <StudentForm />
    </section>

    <section class="card" aria-labelledby="search-student-heading">
      <h2 id="search-student-heading">Search for a student</h2>
      <form class="inline-form" role="search" novalidate @submit.prevent="onSearch">
        <div class="field">
          <label for="student-search">Name or student ID</label>
          <input
            id="student-search"
            v-model="searchTerm"
            type="search"
            placeholder="e.g. John or 1001"
            :aria-invalid="!!searchError"
            aria-describedby="student-search-error"
          />
        </div>
        <button type="submit" class="btn btn-primary" :disabled="searching">
          {{ searching ? 'Searching…' : 'Search' }}
        </button>
        <button v-if="isSearching" type="button" class="btn btn-secondary" @click="clearSearch">
          Show all
        </button>
      </form>
      <p v-if="searchError" id="student-search-error" class="field-error" role="alert">{{ searchError }}</p>
      <p class="muted search-hint">Partial names work, and searches aren't case-sensitive.</p>
    </section>
  </div>

  <section class="card list-card" aria-labelledby="student-list-heading" aria-live="polite">
    <h2 id="student-list-heading">{{ tableHeading }}</h2>

    <StatusMessage v-if="loading && !isSearching" type="loading" message="Loading students…" />
    <StatusMessage
      v-else-if="error && !isSearching"
      type="error"
      :message="error"
      @retry="studentStore.fetchStudents()"
    />
    <StatusMessage
      v-else-if="displayedStudents.length === 0"
      type="empty"
      :message="emptyMessage"
    />
    <StudentTable
      v-else
      :students="displayedStudents"
      :caption="tableHeading"
      :deleting-id="deletingId"
      @delete="pendingDelete = $event"
    />
  </section>

  <ConfirmDialog
    :open="!!pendingDelete"
    title="Delete student?"
    :message="pendingDelete ? `Delete ${pendingDelete.name} (ID ${pendingDelete.studentId})? Their enrollments will also be removed.` : ''"
    confirm-label="Delete student"
    :busy="!!deletingId"
    @confirm="confirmDelete"
    @cancel="pendingDelete = null"
  />
</template>

<style scoped>
.list-card {
  margin-top: 1.5rem;
}
.search-hint {
  font-size: 0.9rem;
  margin: 0.75rem 0 0;
}
.field-error {
  color: var(--color-danger);
  font-size: 0.9rem;
  margin: 0.5rem 0 0;
}
</style>
