import { ref, computed } from 'vue';
import { defineStore } from 'pinia';
import { api } from '@/api/client';

// Enrollment state: the roster (students in a course) currently displayed.
// The student and course stores call into this store when records are deleted.
export const useEnrollmentStore = defineStore('enrollments', () => {
  const rosterCourse = ref(null); // course object whose roster is shown
  const roster = ref([]); // students enrolled in rosterCourse
  const loading = ref(false);

  const rosterCount = computed(() => roster.value.length);

  async function fetchRoster(courseId) {
    loading.value = true;
    try {
      const data = await api.get(`/enrollments?courseId=${encodeURIComponent(courseId)}`);
      rosterCourse.value = data.course;
      roster.value = data.students;
      return data;
    } finally {
      loading.value = false;
    }
  }

  async function enroll(studentId, courseId) {
    const data = await api.post('/enrollments', { studentId, courseId });
    // If the roster for this course is on screen, refresh it so the new student appears.
    if (rosterCourse.value?.courseId === courseId) {
      await fetchRoster(courseId);
    }
    return data;
  }

  function removeStudentFromRoster(studentId) {
    roster.value = roster.value.filter((s) => s.studentId !== studentId);
  }

  function clearCourse(courseId) {
    if (rosterCourse.value?.courseId === courseId) {
      rosterCourse.value = null;
      roster.value = [];
    }
  }

  return {
    rosterCourse,
    roster,
    loading,
    rosterCount,
    fetchRoster,
    enroll,
    removeStudentFromRoster,
    clearCourse,
  };
});
