<script setup>
import { ref, computed } from 'vue';
import { storeToRefs } from 'pinia';
import { useStudentStore } from '@/stores/students';
import { useStatus } from '@/composables/useStatus';
import StudentSearchForm from '@/components/StudentSearchForm.vue';
import StudentForm from '@/components/StudentForm.vue';
import StudentTable from '@/components/StudentTable.vue';
import StatusMessage from '@/components/StatusMessage.vue';

const studentStore = useStudentStore();
const { searchResults, lastSearch } = storeToRefs(studentStore);
const { status, success, error, info, clear } = useStatus();

const searching = ref(false);
const deletingId = ref('');

const emptyText = computed(() => {
  if (lastSearch.value === null) return 'Search for a student to see results here.';
  if (lastSearch.value === '') return 'No students have been added yet.';
  return `No students found matching "${lastSearch.value}".`;
});

async function runSearch(name) {
  clear();
  searching.value = true;
  try {
    const results = await studentStore.search(name);
    if (name.trim()) {
      info(`${results.length} student(s) found matching "${name.trim()}".`);
    }
  } catch (err) {
    error(err.message);
  } finally {
    searching.value = false;
  }
}

async function onDelete(student) {
  if (!window.confirm(`Delete student ${student.name} (${student.studentId})? Their enrollments will also be removed.`)) {
    return;
  }
  clear();
  deletingId.value = student.studentId;
  try {
    const data = await studentStore.deleteStudent(student.studentId);
    success(data.message);
  } catch (err) {
    error(err.message);
  } finally {
    deletingId.value = '';
  }
}
</script>

<template>
  <h1 class="page-title">Students</h1>

  <div class="grid-2">
    <section class="card" aria-labelledby="search-heading">
      <h2 id="search-heading">Search for a Student</h2>
      <StudentSearchForm :busy="searching" @search="runSearch" @show-all="runSearch('')" />
    </section>

    <section class="card" aria-labelledby="add-heading">
      <h2 id="add-heading">Add a Student</h2>
      <StudentForm />
    </section>
  </div>

  <section class="card" aria-labelledby="result-heading">
    <h2 id="result-heading">Result</h2>
    <StatusMessage :type="status.type" :message="status.message" @dismiss="clear" />
    <p v-if="searching" class="loading" role="status">Loading students…</p>
    <StudentTable
      v-else
      :students="searchResults"
      caption="Student search results"
      :empty-text="emptyText"
      :deleting-id="deletingId"
      @delete="onDelete"
    />
  </section>
</template>
