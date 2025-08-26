<template>
  <div class="container my-5">
    <h2 class="mb-4">📅 My Events</h2>

    <div class="mb-4 d-flex align-items-center">
      <label class="me-2">Filter by status:</label>
      <select class="form-select w-auto" v-model="statusFilter">
        <option value="">All</option>
        <option value="PENDING">Pending</option>
        <option value="APPROVED">Approved</option>
        <option value="REJECTED">Rejected</option>
        <option value="CANCELLED">Cancelled</option>
      </select>
    </div>

    <div v-if="loading" class="text-center my-5">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
    </div>
    <div v-else>
      <div class="row">
        <div class="col-lg-8 mb-4">
          <div class="card shadow-sm">
            <div class="card-body">
              <FullCalendar :options="calendarOptions" />
            </div>
          </div>
        </div>

        <div class="col-lg-4" v-if="selectedEvent">
          <div class="card shadow-sm">
            <div class="card-body d-flex flex-column">
              <h5 class="card-title text-primary">
                <i class="bi bi-calendar-event me-2"></i>
                {{ selectedEvent.title }}
              </h5>

              <p class="card-text text-muted mb-2">
                <i class="bi bi-clock me-2"></i>
                {{ formatDateTime(selectedEvent.eventDateTime) }}
              </p>

              <p class="card-text">
                <i class="bi bi-geo-alt me-2 text-danger"></i>
                {{ selectedEvent.location }}
              </p>

              <p class="card-text mb-4">{{ selectedEvent.description }}</p>

              <div class="mt-auto">
                <router-link
                  v-if="selectedEvent.status === 'APPROVED'"
                  class="btn btn-sm btn-primary"
                  :to="`/organization/participations?eventId=${selectedEvent.id}`"
                >
                  <i class="bi bi-person-up"></i>
                  Participations
                </router-link>
                <button
                  v-if="selectedEvent.status !== 'CANCELLED'"
                  class="btn btn-sm btn-danger ms-2"
                  @click="organizationStore.cancelEvent(selectedEvent.id)"
                >
                  <i class="bi bi-x-circle"></i> Cancel
                </button>
                <RouterLink
                  v-if="selectedEvent.status !== 'CANCELLED'"
                  :to="`/organization/events/${selectedEvent.id}/edit`"
                  class="btn btn-sm btn-success ms-2"
                >
                  <i class="bi bi-pencil"></i> Edit Event
                </RouterLink>
              </div>
            </div>
            <div class="card-footer text-muted">
              <span
                :class="{
                  'badge bg-success': selectedEvent.status === 'APPROVED',
                  'badge bg-warning text-dark': selectedEvent.status === 'PENDING',
                  'badge bg-danger': selectedEvent.status === 'REJECTED',
                  'badge bg-danger': selectedEvent.status === 'CANCELLED',
                }"
              >
                {{ selectedEvent.status }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Table of events -->
      <div class="card shadow-sm mt-5">
        <div class="card-body">
          <h5 class="card-title">All Events</h5>
          <router-link class="btn btn-sm btn-primary float-end" to="/organization/events/create">
            <i class="bi bi-plus-circle-dotted"></i> Create
          </router-link>
          <table class="table table-hover">
            <thead>
              <tr>
                <th>Title</th>
                <th>Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="event in filteredEvents" :key="event.id">
                <td>{{ event.title }}</td>
                <td>{{ formatDateTime(event.eventDateTime) }}</td>
                <td>
                  <span
                    :class="{
                      'badge bg-success': event.status === 'APPROVED',
                      'badge bg-warning text-dark': event.status === 'PENDING',
                      'badge bg-danger': event.status === 'REJECTED',
                      'badge bg-danger': event.status === 'CANCELLED',
                    }"
                  >
                    {{ event.status }}
                  </span>
                </td>
                <td class="justify-between">
                  <router-link
                    v-if="event.status === 'APPROVED'"
                    class="btn btn-sm btn-outline-primary"
                    :to="`/organization/participations?eventId=${event.id}`"
                  >
                    <i class="bi bi-person-up"></i> Participations
                  </router-link>
                  <button
                    v-if="event.status !== 'CANCELLED'"
                    class="btn btn-sm btn-outline-danger ms-2"
                    @click="organizationStore.cancelEvent(event.id)"
                  >
                    <i class="bi bi-x-circle"></i> Cancel
                  </button>
                  <RouterLink
                    v-if="event.status !== 'CANCELLED'"
                    :to="`/organization/events/${event.id}/edit`"
                    class="btn btn-sm btn-outline-success ms-2"
                  >
                    <i class="bi bi-pencil"></i> Edit Event
                  </RouterLink>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref, computed, reactive } from 'vue'
import { useOrganizationStore } from '@/stores/organization.js'
import { useRouter } from 'vue-router'
import FullCalendar from '@fullcalendar/vue3'
import dayGridPlugin from '@fullcalendar/daygrid'
import interactionPlugin from '@fullcalendar/interaction'
import { toast } from 'vue-sonner'

const organizationStore = useOrganizationStore()
const router = useRouter()

const selectedEvent = ref(null)
const statusFilter = ref('')
const loading = ref(false)

onMounted(async () => {
  loading.value = true
  try {
    await organizationStore.getEvents()
  } catch {
    toast.error('Failed to load events')
  } finally {
    loading.value = false
  }
})

const filteredEvents = computed(() => {
  if (!statusFilter.value) return organizationStore.events
  return organizationStore.events.filter((e) => e.status === statusFilter.value)
})

const calendarEvents = computed(() =>
  filteredEvents.value.map((event) => ({
    id: event.id.toString(),
    title: event.title,
    start: new Date(event.eventDateTime),
  })),
)

function handleEventClick(info) {
  const id = parseInt(info.event.id)
  selectedEvent.value = organizationStore.events.find((e) => e.id === id)
}

function handleDateClick(info) {
  const selectedDate = new Date(info.dateStr)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  if (selectedDate >= today) {
    router.push({ path: '/organization/events/create', query: { date: info.dateStr } })
  }
}

const calendarOptions = reactive({
  plugins: [dayGridPlugin, interactionPlugin],
  headerToolbar: {
    left: 'prev,next today',
    center: 'title',
    right: 'dayGridMonth,timeGridWeek,timeGridDay',
  },
  initialView: 'dayGridMonth',
  events: calendarEvents,
  editable: false,
  selectable: true,
  dayMaxEvents: true,
  weekends: true,
  eventClick: handleEventClick,
  dateClick: handleDateClick,
})

function formatDateTime(datetime) {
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
</script>

<style>
.fc .fc-button {
  background-color: #0d6efd;
  border-color: #0d6efd;
  color: #fff;
  border-radius: 0.375rem;
  padding: 0.375rem 0.75rem;
  font-size: 0.875rem;
  transition: background-color 0.2s;
}

.fc .fc-button:hover {
  background-color: #0b5ed7;
  border-color: #0a58ca;
}

.fc .fc-button:disabled {
  background-color: #6c757d;
  border-color: #6c757d;
}

.fc .fc-button.fc-button-active {
  background-color: #0b5ed7;
  border-color: #0a58ca;
}

.fc .fc-toolbar-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: #212529;
}

.fc-event {
  background-color: #198754 !important;
  border: none;
  border-radius: 0.25rem;
  padding: 2px 6px;
  font-size: 0.85rem;
  color: white;
}

.fc .fc-daygrid-day.fc-day-today {
  background-color: #e7f1ff;
  border: 1px solid #b6d4fe;
}

.fc .fc-col-header-cell {
  background-color: #f8f9fa;
  font-weight: 500;
  padding: 0.5rem;
  border-bottom: 1px solid #dee2e6;
}
</style>
