<script setup>
defineProps({
  courses: { type: Array, required: true },
  deletingId: { type: String, default: '' },
});
const emit = defineEmits(['delete']);
</script>

<template>
  <p v-if="!courses.length" class="empty-state">No courses yet. Add one above.</p>
  <div v-else class="table-wrap">
    <table class="data-table">
      <caption class="visually-hidden">All courses</caption>
      <thead>
        <tr>
          <th scope="col">Class ID</th>
          <th scope="col">Class Name</th>
          <th scope="col">Action</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="course in courses" :key="course.courseId">
          <td data-label="Class ID">{{ course.courseId }}</td>
          <td data-label="Class Name">{{ course.name }}</td>
          <td data-label="Action">
            <button
              type="button"
              class="btn btn--danger btn--small"
              :disabled="deletingId === course.courseId"
              :aria-label="`Delete course ${course.courseId}`"
              @click="emit('delete', course)"
            >
              {{ deletingId === course.courseId ? 'Deleting…' : 'Delete' }}
            </button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
