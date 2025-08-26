import { defineStore } from 'pinia'
import {
  createOrganization,
  getMyOrganization,
  updateOrganization,
  getMyEvents,
  createEvent,
  getRegistrations,
  approveParticipation,
  getEventRegistrations,
  getEvent,
  cancelEvent,
} from '@/api/organizationService.js'
import { updateEvent } from '@/api/eventService.js'

export const useOrganizationStore = defineStore('organization', {
  state: () => ({
    profile: null,
    loading: false,
    events: [],
    event: null,
    registrations: [],
  }),
  getters: {
    hasProfile: (state) => !!state.profile,
  },
  actions: {
    async getProfile() {
      this.loading = true
      try {
        this.profile = await getMyOrganization()
      } catch (error) {
        console.error(error)
      } finally {
        this.loading = false
      }
    },
    async setProfile(payload) {
      this.loading = true
      try {
        this.profile = await createOrganization(payload)
      } catch (error) {
        return Promise.reject(error)
      } finally {
        this.loading = false
      }
    },
    async updateProfile(payload) {
      this.loading = true
      try {
        this.profile = await updateOrganization(payload)
      } catch (error) {
        return Promise.reject(error)
      } finally {
        this.loading = false
      }
    },
    async getEvents() {
      this.loading = true
      try {
        this.events = await getMyEvents()
      } catch (error) {
        return Promise.reject(error)
      } finally {
        this.loading = false
      }
    },
    async createEvent(payload) {
      try {
        await createEvent(payload)
      } catch (error) {
        return Promise.reject(error)
      }
    },
    async updateEvent(eventId, payload) {
      try {
        await updateEvent(eventId, payload)
      } catch (error) {
        return Promise.reject(error)
      }
    },
    async getParticipations() {
      this.loading = true
      try {
        this.registrations = await getRegistrations()
      } catch (error) {
        return Promise.reject(error)
      } finally {
        this.loading = false
      }
    },
    async getEvent(eventId) {
      this.loading = true
      try {
        this.event = await getEvent(eventId)
      } catch (error) {
        return Promise.reject(error)
      } finally {
        this.loading = false
      }
    },
    async cancelEvent(eventId) {
      this.loading = true
      try {
        await cancelEvent(eventId)

        // Update the event status in this.events
        const event = this.events.find((e) => e.id === eventId)
        if (event) {
          event.status = 'CANCELLED'
        }
      } catch (error) {
        return Promise.reject(error)
      } finally {
        this.loading = false
      }
    },
    async getEventParticipations(eventId) {
      try {
        this.registrations = await getEventRegistrations(eventId)
      } catch (error) {
        return Promise.reject(error)
      }
    },
    async approveParticipation(eventId, participationId) {
      try {
        await approveParticipation(eventId, participationId)
        const registration = this.registrations.find((r) => r.id === participationId)
        if (registration) {
          registration.status = 'APPROVED'
        }
      } catch (error) {
        return Promise.reject(error)
      }
    },
  },
})
