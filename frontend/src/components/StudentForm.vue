<script setup>
import { reactive, ref, computed } from 'vue';
import { useStudentStore } from '@/stores/students';
import { useStatus } from '@/composables/useStatus';
import { validateStudent } from '@/utils/validators';
import StatusMessage from './StatusMessage.vue';

const emit = defineEmits(['added']);
const studentStore = useStudentStore();
const { status, success, error, clear } = useStatus();

const emptyForm = () => ({ name: '', studentId: '', phone: '', zip: '' });
const form = reactive(emptyForm());
const submitted = ref(false); // only show field errors after the first submit attempt
const saving = ref(false);

const errors = computed(() => (submitted.value ? validateStudent(form) : {}));

const fields = [
  { key: 'name', label: 'Name', type: 'text', autocomplete: 'name', placeholder: 'John' },
  { key: 'studentId', label: 'ID', type: 'text', inputmode: 'numeric', placeholder: '1001' },
  { key: 'phone', label: 'Phone', type: 'tel', autocomplete: 'tel', placeholder: '555-1234' },
  { key: 'zip', label: 'Zip', type: 'text', inputmode: 'numeric', autocomplete: 'postal-code', placeholder: '77001' },
];

async function onSubmit() {
  submitted.value = true;
  clear();
  if (Object.keys(validateStudent(form)).length) {
    error('Please fix the highlighted fields.');
    return;
  }

  saving.value = true;
  try {
    const payload = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v.trim()]));
    const data = await studentStore.addStudent(payload);
    success(data.message);
    emit('added', data.student);
    Object.assign(form, emptyForm());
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
    <div v-for="field in fields" :key="field.key" class="field">
      <label :for="`student-${field.key}`">{{ field.label }}: <span class="required" aria-hidden="true">*</span></label>
      <input
        :id="`student-${field.key}`"
        v-model="form[field.key]"
        :type="field.type"
        :inputmode="field.inputmode"
        :autocomplete="field.autocomplete ?? 'off'"
        :placeholder="field.placeholder"
        required
        :aria-invalid="!!errors[field.key]"
        :aria-describedby="errors[field.key] ? `student-${field.key}-error` : undefined"
      />
      <p v-if="errors[field.key]" :id="`student-${field.key}-error`" class="field-error">
        {{ errors[field.key] }}
      </p>
    </div>
    <div class="form-actions">
      <button type="submit" class="btn btn--primary" :disabled="saving">
        {{ saving ? 'Adding…' : 'Add Student' }}
      </button>
    </div>
    <StatusMessage :type="status.type" :message="status.message" @dismiss="clear" />
  </form>
</template>
