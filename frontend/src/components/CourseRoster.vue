<script setup>
import { ref } from 'vue';
import { storeToRefs } from 'pinia';
import { useCourseStore } from '@/stores/courses';
import { useEnrollmentStore } from '@/stores/enrollments';
import { useStatus } from '@/composables/useStatus';
import StatusMessage from './StatusMessage.vue';
import StudentTable from './StudentTable.vue';

const { sortedCourses } = storeToRefs(useCourseStore());
const enrollmentStore = useEnrollmentStore();
const { rosterCourse, roster, loading } = storeToRefs(enrollmentStore);
const { status, error, clear } = useStatus();

const courseId = ref(rosterCourse.value?.courseId ?? '');

async function onSubmit() {
  clear();
  if (!courseId.value) {
    error('Please select a course.');
    return;
  }
  try {
    await enrollmentStore.fetchRoster(courseId.value);
  } catch (err) {
    error(err.message);
  }
}
</script>

<template>
  <div>
    <form class="form form--inline" novalidate @submit.prevent="onSubmit">
      <div class="field">
        <label for="roster-course">Select Course:</label>
        <select id="roster-course" v-model="courseId" required>
          <option value="">-- Select Course --</option>
          <option v-for="c in sortedCourses" :key="c.courseId" :value="c.courseId">
            {{ c.name }} ({{ c.courseId }})
          </option>
        </select>
      </div>
      <div class="form-actions">
        <button type="submit" class="btn btn--primary" :disabled="loading">
          {{ loading ? 'Loading…' : 'List Students' }}
        </button>
      </div>
    </form>
    <StatusMessage :type="status.type" :message="status.message" @dismiss="clear" />

    <template v-if="rosterCourse">
      <h3 class="subheading">
        {{ rosterCourse.courseId }} &ndash; {{ rosterCourse.name }}
        <span class="badge">{{ roster.length }} enrolled</span>
      </h3>
      <StudentTable
        :students="roster"
        :caption="`Students enrolled in ${rosterCourse.courseId}`"
        empty-text="No students are enrolled in this course yet."
        :show-actions="false"
      />
    </template>
  </div>
</template>
