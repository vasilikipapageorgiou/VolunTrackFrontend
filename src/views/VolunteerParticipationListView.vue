<template>
  <div class="container mt-5">
    <h2 class="mb-4">My Participations</h2>

    <div v-if="loading" class="text-center my-5">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
    </div>

    <div v-else-if="participations.length === 0" class="alert alert-info">
      No participations found.
    </div>

    <div v-else class="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
      <div v-for="participation in participations" :key="participation.id" class="col">
        <div class="card h-100 shadow-sm">
          <div class="card-body d-flex flex-column">
            <h5 class="card-title">
              <i class="bi bi-calendar-check me-2 text-success"></i>
              {{ participation.eventTitle }}
            </h5>

            <p class="card-text text-muted mb-2">
              <i class="bi bi-person-circle me-2"></i>
              Volunteer: {{ participation.volunteerName }}
            </p>

            <p class="card-text text-muted mb-2">
              <i class="bi bi-clock me-2"></i>
              Registered at: {{ formatDateTime(participation.registeredAt) }}
            </p>

            <p class="card-text mb-4" v-if="participation.eventStatus === 'CANCELLED'">
              <span class="badge bg-danger"> Cancelled </span>
            </p>

            <p class="card-text mb-4" v-if="participation.eventStatus !== 'CANCELLED'">
              Status:
              <span
                :class="{
                  'badge bg-success': participation.status === 'APPROVED',
                  'badge bg-warning text-dark': participation.status === 'PENDING',
                  'badge bg-danger': participation.status === 'REJECTED',
                  'badge bg-info': participation.status === 'CHECKED_IN',
                }"
              >
                {{ participation.status }}
              </span>
            </p>

            <button
              v-if="participation.status === 'APPROVED'"
              class="btn btn-primary mt-auto"
              :disabled="checkingInId === participation.id"
              @click="checkIn(participation.id)"
            >
              <i class="bi bi-box-arrow-in-right me-2"></i>
              {{ checkingInId === participation.id ? 'Checking in...' : 'Check In' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useVolunteerStore } from '@/stores/volunteer.js'
import { toast } from 'vue-sonner'
import { storeToRefs } from 'pinia'

const volunteerStore = useVolunteerStore()

const checkingInId = ref(null)
const loading = ref(false)

const { participations } = storeToRefs(volunteerStore)

onMounted(async () => {
  loading.value = true
  try {
    await volunteerStore.getParticipations()
  } catch (err) {
    toast.error('Failed to load participations')
    console.error(err)
  } finally {
    loading.value = false
  }
})

const formatDateTime = (datetime) => {
  const date = new Date(datetime)
  return date.toLocaleString('el-GR', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const checkIn = async (participationId) => {
  checkingInId.value = participationId
  try {
    await volunteerStore.checkInToParticipation(participationId)
    toast.success('Checked in successfully!')
  } catch (err) {
    toast.error('Failed to check in')
    console.error(err)
  } finally {
    checkingInId.value = null
  }
}
</script>

<style scoped>
.card {
  min-height: 230px;
}
</style>
