<template>
  <div class="container mt-5">
    <div class="card shadow-sm">
      <div class="card-body">
        <h3 class="card-title mb-4">Create New Event</h3>

        <form @submit.prevent="submit">
          <div class="mb-3">
            <label for="title" class="form-label">Title</label>
            <input
              v-model="form.title"
              type="text"
              class="form-control"
              :class="{ 'is-invalid': errors.title }"
              id="title"
              :disabled="loading"
            />
            <div class="invalid-feedback">{{ errors.title }}</div>
          </div>

          <div class="mb-3">
            <label for="description" class="form-label">Description</label>
            <textarea
              v-model="form.description"
              class="form-control"
              id="description"
              rows="3"
              :disabled="loading"
            ></textarea>
          </div>

          <div class="mb-3">
            <label for="location" class="form-label">Location</label>
            <input
              v-model="form.location"
              type="text"
              class="form-control"
              :class="{ 'is-invalid': errors.location }"
              id="location"
              :disabled="loading"
            />
            <div class="invalid-feedback">{{ errors.location }}</div>
          </div>

          <div class="mb-3">
            <label class="form-label">
              {{ props.date ? 'Time (HH:mm)' : 'Date & Time' }}
            </label>

            <input
              type="datetime-local"
              v-model="form.eventDateTime"
              class="form-control"
              :class="{ 'is-invalid': errors.dateTime }"
              :disabled="loading"
            />

            <div class="invalid-feedback">{{ errors.dateTime }}</div>
          </div>

          <button type="submit" class="btn btn-primary">
            <span
              v-if="loading"
              class="spinner-border spinner-border-sm me-2"
            ></span>
            {{ loading ? 'Creating...' : 'Create' }}
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useOrganizationStore } from '@/stores/organization.js'
import { useRouter } from 'vue-router'
import { toast } from 'vue-sonner'

// Props
const props = defineProps({
  date: { type: String, required: false },
})

const form = ref({
  title: '',
  description: '',
  eventDateTime: '', // datetime-local format
  location: '',
})

const errors = ref({})
const loading = ref(false)
const organizationStore = useOrganizationStore()
const router = useRouter()

onMounted(() => {
  const queryDate = props.date
  const defaultTime = '12:00'
  form.value.eventDateTime = `${queryDate}T${defaultTime}`
})

const validate = () => {
  errors.value = {}

  if (!form.value.title.trim()) errors.value.title = 'Title is required.'
  if (!form.value.location.trim()) errors.value.location = 'Location is required.'
  if (!form.value.eventDateTime) errors.value.dateTime = 'Date and time are required.'

  return Object.keys(errors.value).length === 0
}

const submit = async () => {
  if (!validate()) return

  function formatLocalDateTime(date) {
    return (
      date.getFullYear() +
      '-' +
      String(date.getMonth() + 1).padStart(2, '0') +
      '-' +
      String(date.getDate()).padStart(2, '0') +
      'T' +
      String(date.getHours()).padStart(2, '0') +
      ':' +
      String(date.getMinutes()).padStart(2, '0')
    )
  }
  loading.value = true
  try {
    await organizationStore.createEvent({
      title: form.value.title,
      description: form.value.description,
      location: form.value.location,
      eventDateTime: formatLocalDateTime(new Date(form.value.eventDateTime)),
    })

    toast.success('Event created successfully!')
    await router.push('/organization')
  } catch (error) {
    toast.error('Failed to create event.')
    console.error(error)
  } finally {
    loading.value = false
  }
}
</script>
