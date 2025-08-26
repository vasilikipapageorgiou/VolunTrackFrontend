import { defineStore } from 'pinia';
import { login as apiLogin, logout as apiLogout, checkAuth } from '../api/authService';

export const useUserStore = defineStore('user', {
  state: () => ({
    email: null,
    roles: [],
    authenticated: false,
    loading: false
  }),
  actions: {
    async login(email, password) {
      this.loading = true;
      try {
        const data = await apiLogin(email, password);
        this.email = data.email;
        this.roles = data.roles || [];
        this.authenticated = true;
        return data;
      } finally {
        this.loading = false;
      }
    },
    async logout() {
      await apiLogout();
      this.$reset();
    },
    async refresh() {
      // check current session (used on app start)
      try {
        const data = await checkAuth();
        // Depending on your /api/auth/check payload, adapt mapping:
        // If you returned Authentication obj with name + authorities
        this.email = data.name || data.email;
        // authorities might be e.g. [{authority:"ROLE_VOLUNTEER"}, ...]
        this.roles = (data.authorities || data.roles || []).map(a => (a.authority ? a.authority : a));
        this.authenticated = true;
        return true;
      } catch {
        this.$reset();
        return false;
      }
    }
  }
});
