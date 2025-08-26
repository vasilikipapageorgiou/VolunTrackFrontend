<template>
  <div class="container my-5">
    <h2 class="mb-4">📅 Upcoming Events</h2>
    <div v-if="loading" class="text-center my-5">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
    </div>

    <div v-else class="row">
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

            <button
              v-if="!volunteerStore.alreadyParticipated(selectedEvent.id)"
              class="btn btn-success mt-auto"
              :disabled="volunteerStore.registeringEventId === selectedEvent.id"
              @click="register(selectedEvent.id)"
            >
              <i class="bi bi-check-circle me-2"></i>
              {{
                volunteerStore.registeringEventId === selectedEvent.id
                  ? 'Registering...'
                  : 'Participate'
              }}
            </button>

            <button v-else class="btn btn-warning mt-auto" disabled>
              <i class="bi bi-info-circle"></i> Already registered
            </button>
          </div>

          <div class="card-footer text-muted d-flex justify-content-between align-items-center">
            <small>
              <i class="bi bi-building me-1"></i>
              {{ selectedEvent.organizationName }}
            </small>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useVolunteerStore } from '@/stores/volunteer.js'
import { storeToRefs } from 'pinia'
import { toast } from 'vue-sonner'

import FullCalendar from '@fullcalendar/vue3'
import dayGridPlugin from '@fullcalendar/daygrid'
import interactionPlugin from '@fullcalendar/interaction'

const volunteerStore = useVolunteerStore()
const { events } = storeToRefs(volunteerStore)

const selectedEvent = ref(null)
const loading = ref(false)

onMounted(async () => {
  loading.value = true
  try {
    await volunteerStore.getEvents()
    await volunteerStore.getParticipations()
  } catch (error) {
    console.error(error)
    toast.error('Failed to load events. Please try again later')
  } finally {
    loading.value = false
  }
})

const calendarEvents = computed(() =>
  events.value.map((event) => ({
    id: event.id.toString(),
    title: event.title,
    start: new Date(event.eventDateTime),
  })),
)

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
  selectable: false,
  dayMaxEvents: true,
  weekends: true,
  eventClick: handleEventClick,
})

function handleEventClick(info) {
  const eventId = parseInt(info.event.id)
  selectedEvent.value = events.value.find((e) => e.id === eventId)
}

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

async function register(eventId) {
  try {
    await volunteerStore.registerToEvent(eventId)
    toast.success('Successfully registered to event!')
  } catch (err) {
    toast.error('Failed to register to event!')
    console.error(err)
  }
}
</script>

<style lang="css">
/* Buttons styling (next, prev, today, view selectors) */
.fc .fc-button {
  background-color: #0d6efd; /* Bootstrap primary */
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

/* Disabled button */
.fc .fc-button:disabled {
  background-color: #6c757d;
  border-color: #6c757d;
}

/* Active view button */
.fc .fc-button.fc-button-active {
  background-color: #0b5ed7;
  border-color: #0a58ca;
}

/* Toolbar title */
.fc .fc-toolbar-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: #212529;
}

/* Event */
.fc-event {
  background-color: #198754 !important; /* Bootstrap success */
  border: none;
  border-radius: 0.25rem;
  padding: 2px 6px;
  font-size: 0.85rem;
  color: white;
}

/* Today cell highlight */
.fc .fc-daygrid-day.fc-day-today {
  background-color: #e7f1ff; /* Light blue */
  border: 1px solid #b6d4fe;
}

/* Header (Sun, Mon...) */
.fc .fc-col-header-cell {
  background-color: #f8f9fa;
  font-weight: 500;
  padding: 0.5rem;
  border-bottom: 1px solid #dee2e6;
}

/* Background events (if used) */
.fc .fc-bg-event {
  background-color: rgba(13, 110, 253, 0.1);
}

/* TimeGrid (week/day view) */
.fc-timegrid-slot-label,
.fc-timegrid-slot {
  border: 1px solid #dee2e6;
}
</style>
