<template>
  <div class="container mt-5">
    <div class="card shadow-sm">
      <div class="card-body">
        <h3 class="card-title mb-4">Participations</h3>

        <div class="d-flex justify-content-between mb-3 align-items-center">
          <div>
            <label for="statusFilter" class="form-label me-2">Filter by Status:</label>
            <select
              id="statusFilter"
              v-model="statusFilter"
              class="form-select d-inline-block w-auto"
            >
              <option value="ALL">All</option>
              <option value="PENDING">Pending</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>
        </div>

        <div v-if="loading" class="text-center my-5">
          <div class="spinner-border text-primary" role="status"></div>
        </div>

        <div v-else>
          <table class="table table-bordered table-hover">
            <thead class="table-light">
              <tr>
                <th>ID</th>
                <th>Volunteer</th>
                <th>Event</th>
                <th>Status</th>
                <th>Registered At</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="r in filteredRegistrations" :key="r.id">
                <td>{{ r.id }}</td>
                <td>{{ r.volunteerName }}</td>
                <td>
                  {{ r.eventTitle }}
                  <span class="badge bg-secondary ms-2">{{ r.eventStatus }}</span>
                </td>
                <td>
                  <span
                    :class="{
                      'badge bg-success': r.status === 'APPROVED',
                      'badge bg-warning text-dark': r.status === 'PENDING',
                      'badge bg-secondary': r.status === 'REJECTED',
                      'badge bg-info': r.status === 'CHECKED_IN',
                    }"
                  >
                    {{ r.status }}
                  </span>
                </td>
                <td>{{ formatDate(r.registeredAt) }}</td>
                <td>
                  <button
                    v-if="r.status === 'PENDING' && r.eventStatus !== 'CANCELLED'"
                    @click="approve(r)"
                    class="btn btn-sm btn-outline-success"
                  >
                    Approve
                  </button>
                </td>
              </tr>
            </tbody>
          </table>

          <p v-if="filteredRegistrations.length === 0" class="text-muted text-center">
            No participations found.
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { useOrganizationStore } from '@/stores/organization.js'
import { toast } from 'vue-sonner'

const route = useRoute()
const store = useOrganizationStore()
const loading = ref(false)
const statusFilter = ref('ALL')

onMounted(async () => {
  const eventId = route.query.eventId
  loading.value = true
  try {
    if (eventId) {
      await store.getEventParticipations(eventId)
    } else {
      await store.getParticipations()
    }
  } catch {
    toast.error('Failed to load participations')
  } finally {
    loading.value = false
  }
})

const approve = async (r) => {
  try {
    await store.approveParticipation(r.eventId, r.id)
    toast.success(`Participation approved for ${r.volunteerName}`)
  } catch {
    toast.error('Failed to approve participation.')
  }
}

function formatDate(dateString) {
  const d = new Date(dateString)
  return d.toLocaleString('el-GR', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

const filteredRegistrations = computed(() => {
  if (statusFilter.value === 'ALL') {
    return store.registrations
  }
  return store.registrations.filter((r) => r.status === statusFilter.value)
})
</script>
