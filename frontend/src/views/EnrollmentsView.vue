<script setup>
import { computed, onMounted } from 'vue';
import { storeToRefs } from 'pinia';
import { useStudentStore } from '@/stores/students';
import { useCourseStore } from '@/stores/courses';
import EnrollmentForm from '@/components/EnrollmentForm.vue';
import CourseRoster from '@/components/CourseRoster.vue';
import StatusMessage from '@/components/StatusMessage.vue';

const studentStore = useStudentStore();
const courseStore = useCourseStore();
const { studentCount } = storeToRefs(studentStore);
const { courseCount } = storeToRefs(courseStore);

const loading = computed(() => studentStore.loading || courseStore.loading);
const loadError = computed(() => studentStore.loadError || courseStore.loadError);

// The drop-downs are filled from the backend every time this view opens.
onMounted(() => {
  Promise.all([studentStore.fetchAll(), courseStore.fetchAll()]);
});

function dismissError() {
  studentStore.loadError = '';
  courseStore.loadError = '';
}
</script>

<template>
  <h1 class="page-title">Enrollments</h1>

  <StatusMessage v-if="loadError" type="error" :message="loadError" @dismiss="dismissError" />
  <p v-if="loading" class="loading" role="status">Loading students and courses…</p>

  <div class="grid-2">
    <section class="card" aria-labelledby="enroll-heading">
      <h2 id="enroll-heading">Enroll Student in Course</h2>
      <p v-if="!loading && (!studentCount || !courseCount)" class="empty-state">
        You need at least one
        <RouterLink v-if="!studentCount" to="/students">student</RouterLink>
        <template v-if="!studentCount && !courseCount"> and one </template>
        <RouterLink v-if="!courseCount" to="/courses">course</RouterLink>
        before you can enroll.
      </p>
      <EnrollmentForm />
    </section>

    <section class="card" aria-labelledby="roster-heading">
      <h2 id="roster-heading">Students in Course</h2>
      <CourseRoster />
    </section>
  </div>
</template>
