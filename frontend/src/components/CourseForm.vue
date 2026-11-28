<script setup>
import { reactive, ref, computed } from 'vue';
import { useCourseStore } from '@/stores/courses';
import { useStatus } from '@/composables/useStatus';
import { validateCourse } from '@/utils/validators';
import StatusMessage from './StatusMessage.vue';

const courseStore = useCourseStore();
const { status, success, error, clear } = useStatus();

const form = reactive({ courseId: '', name: '' });
const submitted = ref(false);
const saving = ref(false);

const errors = computed(() => (submitted.value ? validateCourse(form) : {}));

async function onSubmit() {
  submitted.value = true;
  clear();
  if (Object.keys(validateCourse(form)).length) {
    error('Please fix the highlighted fields.');
    return;
  }

  saving.value = true;
  try {
    const data = await courseStore.addCourse({ courseId: form.courseId.trim(), name: form.name.trim() });
    success(data.message);
    form.courseId = '';
    form.name = '';
    submitted.value = false;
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
      <label for="course-id">Class ID: <span class="required" aria-hidden="true">*</span></label>
      <input
        id="course-id"
        v-model="form.courseId"
        type="text"
        autocomplete="off"
        placeholder="CIS 3339"
        required
        :aria-invalid="!!errors.courseId"
        :aria-describedby="errors.courseId ? 'course-id-error' : undefined"
      />
      <p v-if="errors.courseId" id="course-id-error" class="field-error">{{ errors.courseId }}</p>
    </div>
    <div class="field">
      <label for="course-name">Class Name: <span class="required" aria-hidden="true">*</span></label>
      <input
        id="course-name"
        v-model="form.name"
        type="text"
        autocomplete="off"
        placeholder="Enterprise Applications Development"
        required
        :aria-invalid="!!errors.name"
        :aria-describedby="errors.name ? 'course-name-error' : undefined"
      />
      <p v-if="errors.name" id="course-name-error" class="field-error">{{ errors.name }}</p>
    </div>
    <div class="form-actions">
      <button type="submit" class="btn btn--primary" :disabled="saving">
        {{ saving ? 'Adding…' : 'Add Course' }}
      </button>
    </div>
    <StatusMessage :type="status.type" :message="status.message" @dismiss="clear" />
  </form>
</template>
