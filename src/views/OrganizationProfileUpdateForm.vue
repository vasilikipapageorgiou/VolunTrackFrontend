<template>
  <div class="mt-5">
    <div class="card shadow-sm">
      <div class="card-body">
        <h3 class="card-title mb-4">Update Organization Profile</h3>

        <form @submit.prevent="submit">
          <!-- Name -->
          <div class="mb-3">
            <label for="name" class="form-label">Organization Name</label>
            <input
              type="text"
              class="form-control"
              :class="{ 'is-invalid': errors.name }"
              id="name"
              v-model="form.name"
              :disabled="loading"
            />
            <div class="invalid-feedback" v-if="errors.name">{{ errors.name }}</div>
          </div>

          <!-- Description -->
          <div class="mb-3">
            <label for="description" class="form-label">Description</label>
            <textarea
              id="description"
              class="form-control"
              rows="3"
              v-model="form.description"
              :disabled="loading"
            ></textarea>
          </div>

          <!-- Contact Info -->
          <div class="mb-3">
            <label for="contactInfo" class="form-label">Contact Info</label>
            <input type="text" class="form-control" id="contactInfo" v-model="form.contactInfo" :disabled="loading" />
          </div>

          <button class="btn btn-primary" type="submit" :disabled="loading">
            {{ loading ? 'Saving...' : 'Update Profile' }}
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useOrganizationStore } from '@/stores/organization.js'
import { toast } from 'vue-sonner'

const organizationStore = useOrganizationStore()

const form = ref({
  name: '',
  description: '',
  contactInfo: '',
})

const errors = ref({})
const loading = ref(false)

onMounted(async () => {
  try {
    await organizationStore.getProfile()
    if (organizationStore.profile) {
      form.value = {
        name: organizationStore.profile.name || '',
        description: organizationStore.profile.description || '',
        contactInfo: organizationStore.profile.contactInfo || '',
      }
    }
  } catch (error) {
    toast.error('Failed to load profile')
    console.error(error)
  }
})

const validate = () => {
  errors.value = {}

  if (!form.value.name.trim()) {
    errors.value.name = 'Name is required.'
  }

  return Object.keys(errors.value).length === 0
}

const submit = async () => {
  if (!validate()) return
  loading.value = true
  try {
    await organizationStore.updateProfile(form.value)
    toast.success('Profile updated successfully!')
  } catch (err) {
    console.error('API error:', err)
    toast.error('Something went wrong.')
  } finally {
    loading.value = false
  }
}
</script>
