<script setup>
import { computed, onMounted, watch } from 'vue';
import { storeToRefs } from 'pinia';
import { useRoute, useRouter } from 'vue-router';
import PageHeader from '@/components/PageHeader.vue';
import StatusMessage from '@/components/StatusMessage.vue';
import EnrollmentForm from '@/components/enrollments/EnrollmentForm.vue';
import RosterTable from '@/components/enrollments/RosterTable.vue';
import { useStudentStore } from '@/stores/students';
import { useCourseStore } from '@/stores/courses';
import { useEnrollmentStore } from '@/stores/enrollments';

const route = useRoute();
const router = useRouter();

const studentStore = useStudentStore();
const courseStore = useCourseStore();
const enrollmentStore = useEnrollmentStore();

const { count: studentCount } = storeToRefs(studentStore);
const { sortedCourses, count: courseCount } = storeToRefs(courseStore);
const { roster, rosterCount, rosterLoading, rosterError, rosterCourseId } = storeToRefs(enrollmentStore);

const loadingOptions = computed(() => studentStore.loading || courseStore.loading);
const optionsError = computed(() => studentStore.error || courseStore.error);
const canEnroll = computed(() => studentCount.value > 0 && courseCount.value > 0);

const selectedCourse = computed(() => sortedCourses.value.find((c) => c.courseId === rosterCourseId.value));

// Roster course is kept in the URL (?course=CIS 3339) so it survives a refresh
// and so the "Roster" button on the Courses page can link straight here.
const rosterSelection = computed({
  get: () => rosterCourseId.value,
  set: (courseId) => {
    router.replace({ query: courseId ? { course: courseId } : {} });
  },
});

watch(
  () => route.query.course,
  (courseId) => enrollmentStore.loadRoster(typeof courseId === 'string' ? courseId : ''),
  { immediate: true }
);

function onEnrolled(courseId) {
  // Show the roster of the course the student was just added to.
  if (rosterCourseId.value !== courseId) rosterSelection.value = courseId;
}

async function loadOptions() {
  await Promise.all([studentStore.fetchStudents(), courseStore.fetchCourses()]);
}

onMounted(loadOptions);
</script>

<template>
  <PageHeader title="Enrollments" subtitle="Enroll students in courses and view course rosters." />

  <div class="grid-2">
    <section class="card" aria-labelledby="enroll-heading">
      <h2 id="enroll-heading">Enroll a student</h2>

      <StatusMessage v-if="loadingOptions" type="loading" message="Loading students and courses…" />
      <StatusMessage v-else-if="optionsError" type="error" :message="optionsError" @retry="loadOptions" />
      <StatusMessage v-else-if="!canEnroll" type="empty" message="You need at least one student and one course.">
        <RouterLink v-if="studentCount === 0" to="/students" class="btn btn-secondary btn-sm">Add students</RouterLink>
        <RouterLink v-if="courseCount === 0" to="/courses" class="btn btn-secondary btn-sm">Add courses</RouterLink>
      </StatusMessage>
      <EnrollmentForm v-else @enrolled="onEnrolled" />
    </section>

    <section class="card" aria-labelledby="roster-heading" aria-live="polite">
      <h2 id="roster-heading">Course roster</h2>

      <div class="field roster-select">
        <label for="roster-course">Select a course</label>
        <select id="roster-course" v-model="rosterSelection" :disabled="courseCount === 0">
          <option value="">— Choose a course —</option>
          <option v-for="c in sortedCourses" :key="c._id" :value="c.courseId">
            {{ c.courseId }} – {{ c.courseName }}
          </option>
        </select>
      </div>

      <template v-if="rosterCourseId">
        <p v-if="selectedCourse && !rosterLoading && !rosterError" class="muted roster-summary">
          <strong>{{ selectedCourse.courseId }}</strong> has {{ rosterCount }} enrolled
          {{ rosterCount === 1 ? 'student' : 'students' }}.
        </p>
        <StatusMessage v-if="rosterLoading" type="loading" message="Loading roster…" />
        <StatusMessage
          v-else-if="rosterError"
          type="error"
          :message="rosterError"
          @retry="enrollmentStore.loadRoster(rosterCourseId)"
        />
        <StatusMessage v-else-if="rosterCount === 0" type="empty" message="No students are enrolled in this course yet." />
        <RosterTable v-else :students="roster" :caption="`Students enrolled in ${rosterCourseId}`" />
      </template>
      <StatusMessage v-else type="empty" message="Choose a course to see who is enrolled." />
    </section>
  </div>
</template>

<style scoped>
.roster-select {
  margin-bottom: 1rem;
}
.roster-summary {
  margin: 0 0 0.75rem;
}
</style>
