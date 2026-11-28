import { ref, computed } from 'vue';
import { defineStore } from 'pinia';
import { api } from '@/api/client';
import { useEnrollmentStore } from './enrollments';

// Shared course data: used by the Courses view (list/add/delete)
// and the Enrollments view (course drop-downs).
export const useCourseStore = defineStore('courses', () => {
  const courses = ref([]);
  const loading = ref(false);
  const loaded = ref(false);
  const loadError = ref('');

  const courseCount = computed(() => courses.value.length);
  const sortedCourses = computed(() =>
    [...courses.value].sort((a, b) => a.courseId.localeCompare(b.courseId))
  );

  async function fetchAll() {
    loading.value = true;
    loadError.value = '';
    try {
      courses.value = await api.get('/courses');
      loaded.value = true;
    } catch (error) {
      loadError.value = error.message;
    } finally {
      loading.value = false;
    }
  }

  async function addCourse(course) {
    const data = await api.post('/courses', course);
    courses.value.push(data.course);
    return data;
  }

  async function deleteCourse(courseId) {
    const data = await api.delete(`/courses/${encodeURIComponent(courseId)}`);
    courses.value = courses.value.filter((c) => c.courseId !== courseId);
    // The course's enrollments were deleted on the server; clear its roster if shown.
    useEnrollmentStore().clearCourse(courseId);
    return data;
  }

  return {
    courses,
    loading,
    loaded,
    loadError,
    courseCount,
    sortedCourses,
    fetchAll,
    addCourse,
    deleteCourse,
  };
});
