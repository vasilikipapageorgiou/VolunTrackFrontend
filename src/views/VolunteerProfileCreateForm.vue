<template>
  <div class="mt-5">
    <div class="card shadow-sm">
      <div class="card-body">
        <h3 class="card-title mb-4">Create Volunteer Profile</h3>

        <form @submit.prevent="submit">
          <!-- First Name -->
          <div class="mb-3">
            <label for="firstName" class="form-label">First Name</label>
            <input
              type="text"
              class="form-control"
              :class="{ 'is-invalid': errors.firstName }"
              id="firstName"
              v-model="form.firstName"
            />
            <div class="invalid-feedback" v-if="errors.firstName">{{ errors.firstName }}</div>
          </div>

          <!-- Last Name -->
          <div class="mb-3">
            <label for="lastName" class="form-label">Last Name</label>
            <input
              type="text"
              class="form-control"
              :class="{ 'is-invalid': errors.lastName }"
              id="lastName"
              v-model="form.lastName"
            />
            <div class="invalid-feedback" v-if="errors.lastName">{{ errors.lastName }}</div>
          </div>

          <!-- Phone -->
          <div class="mb-3">
            <label for="phone" class="form-label">Phone (10 digits)</label>
            <input
              type="tel"
              class="form-control"
              :class="{ 'is-invalid': errors.phone }"
              id="phone"
              maxlength="10"
              pattern="\d{10}"
              v-model="form.phone"
              @input="form.phone = form.phone.replace(/\D/g, '')"
              required
            />
            <div class="invalid-feedback" v-if="errors.phone">{{ errors.phone }}</div>
          </div>

          <button class="btn btn-primary" type="submit" :disabled="loading">
            {{ loading ? 'Saving...' : 'Create Profile' }}
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useVolunteerStore } from '@/stores/volunteer.js'
import { toast } from 'vue-sonner'

const router = useRouter()
const volunteerStore = useVolunteerStore()
const form = ref({
  firstName: '',
  lastName: '',
  phone: '',
})
const loading = ref(false)

const errors = ref({})

const validate = () => {
  errors.value = {}

  if (!form.value.firstName.trim()) {
    errors.value.firstName = 'First name is required.'
  }

  if (!form.value.lastName.trim()) {
    errors.value.lastName = 'Last name is required.'
  }

  if (form.value.phone && !/^\d{10}$/.test(form.value.phone)) {
    errors.value.phone = 'Phone number must be 10 digits'
  }

  return Object.keys(errors.value).length === 0
}

const submit = async () => {
  if (!validate()) return
  loading.value = true
  try {
    await volunteerStore.setProfile(form.value)
    toast.success('Profile successfully created!')
    await router.push('/volunteer/profile-disabled')
  } catch (err) {
    console.error('API error:', err)
  } finally {
    loading.value = false
  }
}
</script>
