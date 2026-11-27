<script setup>
import { reactive, ref, computed } from 'vue';
import { useStudentStore } from '@/stores/students';
import { useNotificationStore } from '@/stores/notifications';

const studentStore = useStudentStore();
const notify = useNotificationStore();

const emptyForm = () => ({ name: '', studentId: '', phone: '', zip: '' });
const form = reactive(emptyForm());
const submitted = ref(false);
const saving = ref(false);
const serverError = ref('');

// Client-side validation (the backend validates again).
const errors = computed(() => {
  const e = {};
  if (!form.name.trim()) e.name = 'Name is required.';
  if (!form.studentId.trim()) e.studentId = 'Student ID is required.';
  else if (!/^\d{1,10}$/.test(form.studentId.trim())) e.studentId = 'Student ID must be digits only.';
  else if (studentStore.studentIdExists(form.studentId)) e.studentId = 'This student ID is already in use.';
  if (!form.phone.trim()) e.phone = 'Phone number is required.';
  else if (!/^[0-9()+\-.\s]{7,20}$/.test(form.phone.trim())) e.phone = 'Enter a valid phone number, e.g. 555-1234.';
  if (!form.zip.trim()) e.zip = 'ZIP code is required.';
  else if (!/^\d{5}(-\d{4})?$/.test(form.zip.trim())) e.zip = 'ZIP code must be 5 digits.';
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
    const result = await studentStore.addStudent({
      name: form.name.trim(),
      studentId: form.studentId.trim(),
      phone: form.phone.trim(),
      zip: form.zip.trim(),
    });
    notify.success(`${result.student.name} was added.`);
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
      <div class="field full">
        <label for="student-name">Name</label>
        <input
          id="student-name"
          v-model="form.name"
          type="text"
          autocomplete="name"
          maxlength="100"
          :aria-invalid="!!showError('name')"
          aria-describedby="student-name-error"
        />
        <span v-if="showError('name')" id="student-name-error" class="field-error">{{ errors.name }}</span>
      </div>

      <div class="field">
        <label for="student-id">Student ID</label>
        <input
          id="student-id"
          v-model="form.studentId"
          type="text"
          inputmode="numeric"
          maxlength="10"
          :aria-invalid="!!showError('studentId')"
          aria-describedby="student-id-error"
        />
        <span v-if="showError('studentId')" id="student-id-error" class="field-error">{{ errors.studentId }}</span>
      </div>

      <div class="field">
        <label for="student-phone">Phone</label>
        <input
          id="student-phone"
          v-model="form.phone"
          type="tel"
          autocomplete="tel"
          placeholder="555-1234"
          :aria-invalid="!!showError('phone')"
          aria-describedby="student-phone-error"
        />
        <span v-if="showError('phone')" id="student-phone-error" class="field-error">{{ errors.phone }}</span>
      </div>

      <div class="field">
        <label for="student-zip">ZIP code</label>
        <input
          id="student-zip"
          v-model="form.zip"
          type="text"
          inputmode="numeric"
          autocomplete="postal-code"
          maxlength="10"
          placeholder="77001"
          :aria-invalid="!!showError('zip')"
          aria-describedby="student-zip-error"
        />
        <span v-if="showError('zip')" id="student-zip-error" class="field-error">{{ errors.zip }}</span>
      </div>
    </div>

    <div class="form-actions">
      <button type="submit" class="btn btn-primary" :disabled="saving">
        {{ saving ? 'Adding…' : 'Add student' }}
      </button>
      <button type="reset" class="btn btn-secondary" :disabled="saving">Clear</button>
    </div>
  </form>
</template>
