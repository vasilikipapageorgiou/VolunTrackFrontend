<template>
  <div class="d-flex">
    <aside class="sidebar bg-light vh-100 p-3">
      <h5>Volunteer</h5>
      <ul class="nav flex-column">
        <li class="nav-item"><router-link class="nav-link" to="/volunteer"><i class="bi bi-calendar-event"></i> Events</router-link></li>
        <li class="nav-item"><router-link class="nav-link" to="/volunteer/profile"><i class="bi bi-person-circle"></i> Profile</router-link></li>
        <li class="nav-item"><router-link class="nav-link" to="/volunteer/participations"><i class="bi bi-person-up"></i> My Participations</router-link></li>
      </ul>
    </aside>

    <div class="flex-grow-1">
      <nav class="navbar navbar-expand navbar-light bg-white border-bottom border-primary">
        <div class="container-fluid">
          <div>
            <strong class="text-primary">VolunTrack</strong> — Volunteer area
          </div>
          <div class="ms-auto">
            <span class="me-3">{{ userStore.email }}</span>
            <button class="btn btn-sm btn-outline-primary" @click="logout"><i class="bi bi-box-arrow-right"></i> Logout</button>
          </div>
        </div>
      </nav>

      <main class="container">
        <!-- nested routes render here -->
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup>
import { useUserStore } from '../stores/user';
import { useRouter } from 'vue-router';

const userStore = useUserStore();
const router = useRouter();

async function logout() {
  await userStore.logout();
  await router.push('/login');
}
</script>

<style scoped>
.sidebar { width: 220px; }
</style>
