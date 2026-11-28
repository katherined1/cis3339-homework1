<script setup>
import AppNav from '@/components/AppNav.vue';
</script>

<template>
  <a class="skip-link" href="#main-content">Skip to main content</a>
  <AppNav />
  <main id="main-content" class="container" tabindex="-1">
    <RouterView />
  </main>
  <footer class="site-footer container">CIS 3339 &middot; Student Management System</footer>
</template>
