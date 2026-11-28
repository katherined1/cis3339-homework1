import { createRouter, createWebHistory } from 'vue-router';
import StudentsView from '@/views/StudentsView.vue';
import CoursesView from '@/views/CoursesView.vue';
import EnrollmentsView from '@/views/EnrollmentsView.vue';
import NotFoundView from '@/views/NotFoundView.vue';

const router = createRouter({
  // HTML5 history mode -> clean URLs like /courses (Express falls back to index.html on refresh)
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/students' },
    { path: '/students', name: 'students', component: StudentsView, meta: { title: 'Students' } },
    { path: '/courses', name: 'courses', component: CoursesView, meta: { title: 'Courses' } },
    { path: '/enrollments', name: 'enrollments', component: EnrollmentsView, meta: { title: 'Enrollments' } },
    { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFoundView, meta: { title: 'Page Not Found' } },
  ],
});

router.afterEach((to) => {
  document.title = `${to.meta.title ?? 'Home'} | Student Management System`;
});

export default router;
