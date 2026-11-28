<script setup>
// Reusable table of students. Used for search results (with Delete) and course rosters (read-only).
defineProps({
  students: { type: Array, required: true },
  caption: { type: String, required: true },
  emptyText: { type: String, default: 'No students to show.' },
  showActions: { type: Boolean, default: true },
  deletingId: { type: String, default: '' },
});
const emit = defineEmits(['delete']);
</script>

<template>
  <p v-if="!students.length" class="empty-state">{{ emptyText }}</p>
  <div v-else class="table-wrap">
    <table class="data-table">
      <caption class="visually-hidden">{{ caption }}</caption>
      <thead>
        <tr>
          <th scope="col">Name</th>
          <th scope="col">ID</th>
          <th scope="col">Phone</th>
          <th scope="col">Zip</th>
          <th v-if="showActions" scope="col">Action</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="student in students" :key="student.studentId">
          <td data-label="Name">{{ student.name }}</td>
          <td data-label="ID">{{ student.studentId }}</td>
          <td data-label="Phone">{{ student.phone }}</td>
          <td data-label="Zip">{{ student.zip }}</td>
          <td v-if="showActions" data-label="Action">
            <button
              type="button"
              class="btn btn--danger btn--small"
              :disabled="deletingId === student.studentId"
              :aria-label="`Delete student ${student.name} (${student.studentId})`"
              @click="emit('delete', student)"
            >
              {{ deletingId === student.studentId ? 'Deleting…' : 'Delete' }}
            </button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
