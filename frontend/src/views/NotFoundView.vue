<script setup>
import { useRoute } from 'vue-router';

const route = useRoute();
</script>

<template>
  <section class="card">
    <h1 class="page-title">Page Not Found</h1>
    <p>There is no page at <code>{{ route.fullPath }}</code>.</p>
    <p><RouterLink to="/students">Go to the Students page</RouterLink></p>
  </section>
</template>
