import axios from 'axios';
import { useUserStore } from '../stores/user';
import router from '../router';

const api = axios.create({
  baseURL: 'http://localhost:8080', // backend
  withCredentials: true,            // **πολύ σημαντικό** για session cookies
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 15000
});

// Response interceptor: handle 401 globally and some basic error formatting
api.interceptors.response.use(
  res => res,
  async err => {
    const { response } = err;
    // No response (network)
    if (!response) {
      // You can show a toast: network error
      return Promise.reject({ message: 'Network error' });
    }

    // If 401 -> clear user & redirect to login
    // if (response.status === 401) {
    //   const userStore = useUserStore();
    //   userStore.$reset();
    //   // If we are not already on login, redirect
    //   if (router.currentRoute.value.path !== '/login') {
    //     await router.push({ path: '/login' });
    //   }
    //   return Promise.reject(response.data || { message: 'Unauthorized' });
    // }

    // For other statuses, pass structured error
    const payload = response.data || {};
    const error = {
      status: response.status,
      message: payload.message || payload.error || response.statusText,
      payload
    };
    return Promise.reject(error);
  }
);

export default api;
