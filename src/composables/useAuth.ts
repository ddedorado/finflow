import { ref, computed } from 'vue'
import { supabase } from '@/services/supabase'
import { useCrypto } from './useCrypto'
import type { User } from '@supabase/supabase-js'

const user = ref<User | null>(null)
const isLoading = ref(false)
const error = ref<string | null>(null)

export function useAuth() {
  const { initKey, clearKey } = useCrypto()
  const isAuthenticated = computed(() => user.value !== null)

  const init = async () => {
    const { data } = await supabase.auth.getSession()
    user.value = data.session?.user ?? null

    supabase.auth.onAuthStateChange((_event, session) => {
      user.value = session?.user ?? null
      if (!session) clearKey()
    })
  }

  const login = async (email: string, password: string) => {
    isLoading.value = true
    error.value = null

    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (authError) throw authError

      user.value = data.user
      if (data.user) {
        initKey(password, data.user.id)
      }
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Error al iniciar sesión'
    } finally {
      isLoading.value = false
    }
  }

  const register = async (email: string, password: string) => {
    isLoading.value = true
    error.value = null

    try {
      const { data, error: authError } = await supabase.auth.signUp({
        email,
        password,
      })

      if (authError) throw authError

      user.value = data.user ?? null
      if (data.user) {
        initKey(password, data.user.id)
      }
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Error al registrarse'
    } finally {
      isLoading.value = false
    }
  }

  const logout = async () => {
    await supabase.auth.signOut()
    user.value = null
    clearKey()
  }

  return {
    user,
    isAuthenticated,
    isLoading,
    error,
    init,
    login,
    register,
    logout,
  }
}
