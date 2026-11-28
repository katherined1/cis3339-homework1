<script setup>
import { ref } from 'vue';

defineProps({
  busy: { type: Boolean, default: false },
});
const emit = defineEmits(['search', 'show-all']);

const name = ref('');
const error = ref('');

function onSubmit() {
  if (!name.value.trim()) {
    error.value = 'Enter a name to search for.';
    return;
  }
  error.value = '';
  emit('search', name.value);
}

function onShowAll() {
  error.value = '';
  emit('show-all');
}
</script>

<template>
  <form class="form form--inline" novalidate @submit.prevent="onSubmit">
    <div class="field">
      <label for="search-name">Student Name:</label>
      <input
        id="search-name"
        v-model="name"
        type="search"
        autocomplete="off"
        placeholder="e.g. John"
        :aria-invalid="!!error"
        :aria-describedby="error ? 'search-name-error' : undefined"
      />
      <p v-if="error" id="search-name-error" class="field-error">{{ error }}</p>
    </div>
    <div class="form-actions">
      <button type="submit" class="btn btn--primary" :disabled="busy">
        {{ busy ? 'Searching…' : 'Search' }}
      </button>
      <button type="button" class="btn" :disabled="busy" @click="onShowAll">Show All</button>
    </div>
  </form>
</template>
