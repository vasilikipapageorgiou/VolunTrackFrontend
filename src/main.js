import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { Toaster } from 'vue-sonner'

import App from './App.vue'
import router from './router'

const app = createApp(App)

// eslint-disable-next-line vue/multi-word-component-names
app.component('Toaster', Toaster)
app.use(createPinia())
app.use(router)

app.mount('#app')
