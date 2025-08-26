import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '../stores/user'
import { useVolunteerStore } from '@/stores/volunteer.js'
import { useOrganizationStore } from '@/stores/organization.js'

const routes = [
  { path: '/login', component: () => import('../views/LoginView.vue') },
  {
    path: '/volunteer',
    component: () => import('../layouts/VolunteerLayout.vue'),
    meta: { role: 'ROLE_VOLUNTEER' },
    children: [
      {
        path: '',
        name: 'volunteer.events',
        component: () => import('../views/VolunteerEventListView.vue'),
      },
      {
        path: 'profile-setup',
        name: 'volunteer.profile-setup',
        component: () => import('../views/VolunteerProfileCreateForm.vue'),
      },
      {
        path: 'profile-disabled',
        name: 'volunteer.profile-disabled',
        component: () => import('../views/VolunteerProfileDisabledView.vue'),
      },
      {
        path: 'profile',
        name: 'volunteer.profile-edit',
        component: () => import('../views/VolunteerProfileUpdateForm.vue'),
      },
      {
        path: 'participations',
        name: 'volunteer.participations',
        component: () => import('../views/VolunteerParticipationListView.vue'),
      },
    ],
  },

  // Organization area (layout + nested)
  {
    path: '/organization',
    component: () => import('../layouts/OrganizationLayout.vue'),
    meta: { role: 'ROLE_ORGANIZATION' },
    children: [
      {
        path: 'profile-setup',
        name: 'organization.profile-setup',
        component: () => import('../views/OrganizationProfileCreateForm.vue'),
      },
      {
        path: 'profile',
        name: 'organization.profile-edit',
        component: () => import('../views/OrganizationProfileUpdateForm.vue'),
      },
      {
        path: '',
        name: 'organization.events',
        component: () => import('../views/OrganizationEventListView.vue'),
      },
      {
        path: 'participations',
        name: 'organization.participations',
        component: () => import('../views/OrganizationParticipationListView.vue'),
      },
      {
        path: 'events/create',
        name: 'organization.events-create',
        component: () => import('../views/OrganizationEventCreateForm.vue'),
        props: (route) => ({ date: route.query.date || new Date().toISOString().split('T')[0] }),
      },
      {
        path: 'events/:id/edit',
        name: 'organization.events-update',
        component: () => import('../views/OrganizationEventUpdateForm.vue'),
      },
      // { path: '', name: 'org.events', component: OrgEvents }, // /organization
      // { path: 'profile', name: 'org.profile', component: OrgProfile }, // /organization/profile
      // { path: 'events/:id/registrations', name: 'org.registrations', component: OrgRegistrations, props: true }
    ],
  },

  { path: '/', redirect: '/login' },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach(async (to, from, next) => {
  const store = useUserStore()

  if (!store.authenticated) {
    if (to.path !== '/login') {
      return next('/login')
    } else {
      return next()
    }
  }

  if (to.meta.role) {
    if (!store.authenticated) return next('/login')
    if (!store.roles.includes(to.meta.role)) return next('/login')

    if (to.meta.role === 'ROLE_VOLUNTEER') {
      const isOnProfileSetup = to.path === '/volunteer/profile-setup'
      const isOnProfileDisabled = to.path === '/volunteer/profile-disabled'

      if (!isOnProfileSetup && !isOnProfileDisabled) {
        const volunteerStore = useVolunteerStore()
        await volunteerStore.getProfile()

        if (!volunteerStore.hasProfile) {
          return next('/volunteer/profile-setup')
        }

        if (!volunteerStore.isProfileEnabled) {
          return next('/volunteer/profile-disabled')
        }
      }
    }
    if (to.meta.role === 'ROLE_ORGANIZATION') {
      const isOnProfileSetup = to.path === '/organization/profile-setup'
      if (!isOnProfileSetup) {
        const organizationStore = useOrganizationStore()
        await organizationStore.getProfile()
        if (!organizationStore.hasProfile) {
          return next('/organization/profile-setup')
        }
      }
    }
  }

  return next()
})

export default router
