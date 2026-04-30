<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '@/composables/useAuth'
import { LogIn, UserPlus, Eye, EyeOff } from 'lucide-vue-next'

const router = useRouter()
const { login, register, isLoading, error, isAuthenticated } = useAuth()

const email = ref('')
const password = ref('')
const isRegisterMode = ref(false)
const showPassword = ref(false)

const handleSubmit = async () => {
  if (isRegisterMode.value) {
    await register(email.value, password.value)
  } else {
    await login(email.value, password.value)
  }

  if (isAuthenticated.value) {
    router.push({ name: 'dashboard' })
  }
}
</script>

<template>
  <div class="min-h-screen flex flex-col items-center justify-center px-6">
    <!-- Logo -->
    <div class="mb-8 text-center">
      <div class="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center mx-auto mb-4">
        <Wallet class="w-8 h-8 text-primary" />
      </div>
      <h1 class="text-3xl font-bold">FinFlow</h1>
      <p class="text-muted mt-1">Tu presupuesto bajo control</p>
    </div>

    <!-- Form -->
    <form
      class="w-full max-w-sm space-y-4"
      @submit.prevent="handleSubmit"
    >
      <div>
        <label for="email" class="block text-sm font-medium mb-1">Email</label>
        <input
          id="email"
          v-model="email"
          type="email"
          required
          autocomplete="email"
          placeholder="tu@email.com"
          class="w-full px-4 py-3 rounded-xl bg-[var(--tw-surface)] border border-[var(--tw-border)] focus:border-primary focus:ring-1 focus:ring-primary outline-none transition"
        />
      </div>

      <div>
        <label for="password" class="block text-sm font-medium mb-1">Contraseña</label>
        <div class="relative">
          <input
            id="password"
            v-model="password"
            :type="showPassword ? 'text' : 'password'"
            required
            autocomplete="current-password"
            placeholder="••••••••"
            class="w-full px-4 py-3 rounded-xl bg-[var(--tw-surface)] border border-[var(--tw-border)] focus:border-primary focus:ring-1 focus:ring-primary outline-none transition pr-12"
          />
          <button
            type="button"
            :aria-label="showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'"
            class="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-[var(--tw-text)]"
            @click="showPassword = !showPassword"
          >
            <EyeOff v-if="showPassword" :size="20" />
            <Eye v-else :size="20" />
          </button>
        </div>
      </div>

      <!-- Error -->
      <p v-if="error" class="text-danger text-sm" role="alert">{{ error }}</p>

      <!-- Submit -->
      <button
        type="submit"
        :disabled="isLoading"
        class="w-full py-3 rounded-xl bg-primary text-white font-semibold flex items-center justify-center gap-2 hover:bg-primary-light transition disabled:opacity-50"
      >
        <component :is="isRegisterMode ? UserPlus : LogIn" :size="18" />
        {{ isLoading ? 'Cargando...' : (isRegisterMode ? 'Crear cuenta' : 'Iniciar sesión') }}
      </button>
    </form>

    <!-- Toggle mode -->
    <button
      class="mt-6 text-sm text-muted hover:text-primary transition"
      @click="isRegisterMode = !isRegisterMode"
    >
      {{ isRegisterMode ? '¿Ya tienes cuenta? Inicia sesión' : '¿No tienes cuenta? Regístrate' }}
    </button>
  </div>
</template>
