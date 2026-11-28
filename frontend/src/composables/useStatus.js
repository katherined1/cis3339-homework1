import { reactive } from 'vue';

// Reusable success / error / info message state for a form or panel.
export function useStatus() {
  const status = reactive({ type: '', message: '' });

  function show(type, message) {
    status.type = type;
    status.message = message;
  }

  return {
    status,
    success: (message) => show('success', message),
    error: (message) => show('error', message),
    info: (message) => show('info', message),
    clear: () => show('', ''),
  };
}
