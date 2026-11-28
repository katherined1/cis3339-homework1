import { ref, computed } from 'vue';
import { defineStore } from 'pinia';
import { api } from '@/api/client';
import { useEnrollmentStore } from './enrollments';

const byName = (a, b) => a.name.localeCompare(b.name);

// Shared student data: used by the Students view (search/add/delete)
// and the Enrollments view (student drop-down).
export const useStudentStore = defineStore('students', () => {
  const students = ref([]); // every student, for drop-downs
  const searchResults = ref([]); // result of the last search
  const lastSearch = ref(null); // null = no search yet
  const loading = ref(false);
  const loadError = ref('');

  const studentCount = computed(() => students.value.length);
  const sortedStudents = computed(() => [...students.value].sort(byName));

  async function fetchAll() {
    loading.value = true;
    loadError.value = '';
    try {
      students.value = await api.get('/students');
    } catch (error) {
      loadError.value = error.message;
    } finally {
      loading.value = false;
    }
  }

  async function search(name) {
    const query = name.trim();
    const results = await api.get(`/students?name=${encodeURIComponent(query)}`);
    searchResults.value = results;
    lastSearch.value = query;
    return results;
  }

  async function addStudent(student) {
    const data = await api.post('/students', student);
    students.value.push(data.student);
    return data;
  }

  async function deleteStudent(studentId) {
    const data = await api.delete(`/students/${encodeURIComponent(studentId)}`);
    students.value = students.value.filter((s) => s.studentId !== studentId);
    searchResults.value = searchResults.value.filter((s) => s.studentId !== studentId);
    // Their enrollments were deleted on the server; keep any visible roster in sync.
    useEnrollmentStore().removeStudentFromRoster(studentId);
    return data;
  }

  return {
    students,
    searchResults,
    lastSearch,
    loading,
    loadError,
    studentCount,
    sortedStudents,
    fetchAll,
    search,
    addStudent,
    deleteStudent,
  };
});
