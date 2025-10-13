import { createRouter, createWebHistory } from 'vue-router';
import Login from '../views/Login.vue';
import Register from '../views/Register.vue';
import MangaLibrary from '../views/MangaLibrary.vue';

const routes = [
  { path: '/login', name: 'Login', component: Login },
  { path: '/register', name: 'Register', component: Register },
  { path: '/', name: 'MangaLibrary', component: MangaLibrary }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

export default router;