<script setup>
import { ref, computed } from 'vue';
import { storeToRefs } from 'pinia';
import { useStudentStore } from '@/stores/students';
import { useCourseStore } from '@/stores/courses';
import { useEnrollmentStore } from '@/stores/enrollments';
import { useStatus } from '@/composables/useStatus';
import StatusMessage from './StatusMessage.vue';

const { sortedStudents } = storeToRefs(useStudentStore());
const { sortedCourses } = storeToRefs(useCourseStore());
const enrollmentStore = useEnrollmentStore();
const { status, success, error, clear } = useStatus();

const studentId = ref('');
const courseId = ref('');
const saving = ref(false);

const canSubmit = computed(() => !!studentId.value && !!courseId.value && !saving.value);

async function onSubmit() {
  clear();
  if (!studentId.value || !courseId.value) {
    error('Please select both a student and a course.');
    return;
  }
  saving.value = true;
  try {
    const data = await enrollmentStore.enroll(studentId.value, courseId.value);
    success(data.message);
  } catch (err) {
    error(err.message);
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <form class="form" novalidate @submit.prevent="onSubmit">
    <div class="field">
      <label for="enroll-student">Select Student:</label>
      <select id="enroll-student" v-model="studentId" required>
        <option value="">-- Select Student --</option>
        <option v-for="s in sortedStudents" :key="s.studentId" :value="s.studentId">
          {{ s.name }} ({{ s.studentId }})
        </option>
      </select>
    </div>
    <div class="field">
      <label for="enroll-course">Select Course:</label>
      <select id="enroll-course" v-model="courseId" required>
        <option value="">-- Select Course --</option>
        <option v-for="c in sortedCourses" :key="c.courseId" :value="c.courseId">
          {{ c.name }} ({{ c.courseId }})
        </option>
      </select>
    </div>
    <div class="form-actions">
      <button type="submit" class="btn btn--primary" :disabled="!canSubmit">
        {{ saving ? 'Enrolling…' : 'Enroll Student' }}
      </button>
    </div>
    <StatusMessage :type="status.type" :message="status.message" @dismiss="clear" />
  </form>
</template>
