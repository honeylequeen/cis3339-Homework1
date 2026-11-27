<script setup>
import { reactive, ref, computed } from 'vue';
import { useCourseStore, normalizeCourseId } from '@/stores/courses';
import { useNotificationStore } from '@/stores/notifications';

const courseStore = useCourseStore();
const notify = useNotificationStore();

const emptyForm = () => ({ courseId: '', courseName: '' });
const form = reactive(emptyForm());
const submitted = ref(false);
const saving = ref(false);
const serverError = ref('');

const errors = computed(() => {
  const e = {};
  const id = normalizeCourseId(form.courseId);
  if (!id) e.courseId = 'Course ID is required.';
  else if (!/^[A-Z]{2,5} ?\d{3,5}[A-Z]?$/.test(id)) e.courseId = 'Use a format like "CIS 3339".';
  else if (courseStore.courseIdExists(id)) e.courseId = `${id} already exists.`;
  if (!form.courseName.trim()) e.courseName = 'Course name is required.';
  return e;
});
const isValid = computed(() => Object.keys(errors.value).length === 0);
const showError = (field) => submitted.value && errors.value[field];

async function onSubmit() {
  submitted.value = true;
  serverError.value = '';
  if (!isValid.value) return;

  saving.value = true;
  try {
    const result = await courseStore.addCourse({
      courseId: normalizeCourseId(form.courseId),
      courseName: form.courseName.trim(),
    });
    notify.success(`${result.course.courseId} was added.`);
    Object.assign(form, emptyForm());
    submitted.value = false;
  } catch (err) {
    serverError.value = err.message;
  } finally {
    saving.value = false;
  }
}

function onReset() {
  Object.assign(form, emptyForm());
  submitted.value = false;
  serverError.value = '';
}
</script>

<template>
  <form novalidate @submit.prevent="onSubmit" @reset.prevent="onReset">
    <div v-if="serverError" class="alert alert-error" role="alert">{{ serverError }}</div>

    <div class="form-grid">
      <div class="field">
        <label for="course-id">Course ID</label>
        <input
          id="course-id"
          v-model="form.courseId"
          type="text"
          placeholder="CIS 3339"
          maxlength="15"
          autocapitalize="characters"
          :aria-invalid="!!showError('courseId')"
          aria-describedby="course-id-hint course-id-error"
        />
        <span id="course-id-hint" class="hint">Subject + number, e.g. CIS 3339</span>
        <span v-if="showError('courseId')" id="course-id-error" class="field-error">{{ errors.courseId }}</span>
      </div>

      <div class="field">
        <label for="course-name">Course name</label>
        <input
          id="course-name"
          v-model="form.courseName"
          type="text"
          maxlength="150"
          placeholder="Enterprise Applications Development"
          :aria-invalid="!!showError('courseName')"
          aria-describedby="course-name-error"
        />
        <span v-if="showError('courseName')" id="course-name-error" class="field-error">{{ errors.courseName }}</span>
      </div>
    </div>

    <div class="form-actions">
      <button type="submit" class="btn btn-primary" :disabled="saving">
        {{ saving ? 'Adding…' : 'Add course' }}
      </button>
      <button type="reset" class="btn btn-secondary" :disabled="saving">Clear</button>
    </div>
  </form>
</template>
