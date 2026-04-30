import { createApp } from 'vue'
import { createPinia } from 'pinia'
import piniaPersistedState from 'pinia-plugin-persistedstate'
import App from './App.vue'
import router from './router'
import { useAuth } from './composables/useAuth'
import { useSupabaseSync } from './composables/useSupabaseSync'
import { useRecurringTransactions } from './composables/useRecurringTransactions'
import './assets/main.css'

const pinia = createPinia()
pinia.use(piniaPersistedState)

const app = createApp(App)
app.use(pinia)
app.use(router)

async function bootstrap() {
  const { init, isAuthenticated } = useAuth()
  await init()

  if (isAuthenticated.value) {
    const { loadFromCloud, drainQueue } = useSupabaseSync()
    await loadFromCloud()
    await drainQueue()

    const { generatePending } = useRecurringTransactions()
    generatePending()
  }

  app.mount('#app')
}

bootstrap()
