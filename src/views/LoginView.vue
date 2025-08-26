<template>
  <div class="container mt-5">
    <div class="row justify-content-center">
      <div class="col-md-4">
        <div class="card shadow-sm p-4">
          <h4 class="mb-3 text-center">Sign In</h4>

          <form @submit.prevent="onSubmit">
            <div class="mb-3">
              <label for="email" class="form-label">Email</label>
              <input
                v-model="email"
                type="email"
                id="email"
                class="form-control"
                placeholder="your@email.com"
                required
                autofocus
              />
            </div>

            <div class="mb-3">
              <label for="password" class="form-label">Password</label>
              <input
                v-model="password"
                type="password"
                id="password"
                class="form-control"
                placeholder="••••••••"
                required
              />
            </div>

            <button
              class="btn btn-primary w-100"
              type="submit"
              :disabled="loading"
            >
              <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
              {{ loading ? 'Signing in...' : 'Sign In' }}
            </button>
          </form>

          <div v-if="error" class="alert alert-danger mt-3 p-2">
            {{ error }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useUserStore } from '../stores/user';

const email = ref('');
const password = ref('');
const loading = ref(false);
const error = ref(null);

const router = useRouter();
const userStore = useUserStore();

onMounted(async () => {
    // try restore session once
    await userStore.refresh();
    if (userStore.authenticated){
      if (userStore.roles.includes('ROLE_VOLUNTEER')) {
        await router.push('/volunteer');
      } else if (userStore.roles.includes('ROLE_ORGANIZATION')) {
        await router.push('/organization');
      }
    }
})
async function onSubmit() {
  error.value = null;
  loading.value = true;
  try {
    const data = await userStore.login(email.value, password.value);

    // Redirect based on role
    if (data.roles.includes('ROLE_VOLUNTEER')) {
      await router.push('/volunteer');
    } else if (data.roles.includes('ROLE_ORGANIZATION')) {
      await router.push('/organization');
    } else {
      await router.push('/');
    }
  } catch (err) {
    console.error(err);
    error.value = err?.message || 'Login failed. Please try again.';
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.card {
  border-radius: 1rem;
}
</style>
