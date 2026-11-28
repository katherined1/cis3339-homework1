<script setup>
import { computed } from 'vue';

const props = defineProps({
  type: { type: String, default: '' }, // 'success' | 'error' | 'info'
  message: { type: String, default: '' },
});
const emit = defineEmits(['dismiss']);

// Errors interrupt screen readers right away; other messages are announced politely.
const role = computed(() => (props.type === 'error' ? 'alert' : 'status'));
const icon = computed(() => ({ success: '✓', error: '!', info: 'i' })[props.type] ?? 'i');
</script>

<template>
  <div :role="role" aria-live="polite" class="status-region">
    <div v-if="message" class="status" :class="`status--${type || 'info'}`">
      <span class="status__icon" aria-hidden="true">{{ icon }}</span>
      <span class="status__text">{{ message }}</span>
      <button type="button" class="status__close" aria-label="Dismiss message" @click="emit('dismiss')">
        &times;
      </button>
    </div>
  </div>
</template>
