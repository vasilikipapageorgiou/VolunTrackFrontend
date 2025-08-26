import { defineStore } from 'pinia'
import {
  getMyProfile,
  createProfile,
  getEvents,
  registerForEvent,
  listMyParticipations,
  checkInParticipation,
  updateProfile,
} from '../api/volunteerService.js'

export const useVolunteerStore = defineStore('volunteer', {
  state: () => ({
    profile: null,
    loading: false,
    events: [],
    participations: [],
    registeringEventId: null,
  }),
  getters: {
    hasProfile: (state) => !!state.profile,
    isProfileEnabled: (state) => {
      return state.profile.enabled
    },
    alreadyParticipated: (state) => (eventId) =>
      state.participations.some((item) => item.eventId === eventId),
  },
  actions: {
    async getProfile() {
      this.loading = true
      try {
        this.profile = await getMyProfile()
      } catch (error) {
        console.error(error)
      } finally {
        this.loading = false
      }
    },
    async setProfile(formValue) {
      this.loading = true
      try {
        this.profile = await createProfile(formValue)
      } catch (error) {
        return Promise.reject(error)
      } finally {
        this.loading = false
      }
    },
    async getEvents() {
      this.loading = true
      try {
        this.events = await getEvents()
      } catch (error) {
        return Promise.reject(error)
      } finally {
        this.loading = false
      }
    },
    async getParticipations() {
      this.loading = true
      try {
        this.participations = await listMyParticipations()
      } catch (error) {
        return Promise.reject(error)
      } finally {
        this.loading = false
      }
    },

    async registerToEvent(eventId) {
      this.registeringEventId = eventId
      try {
        await registerForEvent(eventId)
        await this.getParticipations()
      } catch (error) {
        return Promise.reject(error)
      } finally {
        this.registeringEventId = null
      }
    },
    async checkInToParticipation(participationId) {
      try {
        await checkInParticipation(participationId)
        await this.getParticipations()
      } catch (error) {
        return Promise.reject(error)
      }
    },
    async updateProfile(formValue) {
      this.loading = true
      try {
        this.profile = await updateProfile(formValue)
      } catch (error) {
        return Promise.reject(error)
      } finally {
        this.loading = false
      }
    },
  },
})
