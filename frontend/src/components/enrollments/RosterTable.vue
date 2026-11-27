<script setup>
defineProps({
  students: { type: Array, required: true },
  caption: { type: String, default: 'Enrolled students' },
});
</script>

<template>
  <div class="table-wrap">
    <table class="responsive">
      <caption class="sr-only">{{ caption }}</caption>
      <thead>
        <tr>
          <th scope="col">Name</th>
          <th scope="col">Student ID</th>
          <th scope="col">Phone</th>
          <th scope="col">ZIP</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="student in students" :key="student._id">
          <td data-label="Name">{{ student.name }}</td>
          <td data-label="Student ID">{{ student.studentId }}</td>
          <td data-label="Phone">{{ student.phone }}</td>
          <td data-label="ZIP">{{ student.zip }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
