<script setup>
import { ref, onMounted } from 'vue';
import { storeToRefs } from 'pinia';
import { useCourseStore } from '@/stores/courses';
import { useStatus } from '@/composables/useStatus';
import CourseForm from '@/components/CourseForm.vue';
import CourseTable from '@/components/CourseTable.vue';
import StatusMessage from '@/components/StatusMessage.vue';

const courseStore = useCourseStore();
const { sortedCourses, loading, loadError, courseCount } = storeToRefs(courseStore);
const { status, success, error, clear } = useStatus();

const deletingId = ref('');

onMounted(() => {
  courseStore.fetchAll();
});

async function refresh() {
  clear();
  await courseStore.fetchAll();
}

async function onDelete(course) {
  if (!window.confirm(`Delete course ${course.courseId} (${course.name})? All enrollments in this course will also be removed.`)) {
    return;
  }
  clear();
  deletingId.value = course.courseId;
  try {
    const data = await courseStore.deleteCourse(course.courseId);
    success(data.message);
  } catch (err) {
    error(err.message);
  } finally {
    deletingId.value = '';
  }
}
</script>

<template>
  <h1 class="page-title">Courses</h1>

  <section class="card" aria-labelledby="add-course-heading">
    <h2 id="add-course-heading">Add a Course</h2>
    <CourseForm />
  </section>

  <section class="card" aria-labelledby="course-list-heading">
    <div class="card__header">
      <h2 id="course-list-heading">
        Courses List <span v-if="!loading" class="badge">{{ courseCount }}</span>
      </h2>
      <button type="button" class="btn" :disabled="loading" @click="refresh">
        {{ loading ? 'Loading…' : 'List Courses' }}
      </button>
    </div>

    <StatusMessage :type="status.type" :message="status.message" @dismiss="clear" />
    <StatusMessage v-if="loadError" type="error" :message="loadError" @dismiss="loadError = ''" />

    <p v-if="loading && !courseCount" class="loading" role="status">Loading courses…</p>
    <CourseTable v-else :courses="sortedCourses" :deleting-id="deletingId" @delete="onDelete" />
  </section>
</template>
