<script setup lang="ts">
import { useRouter, useRoute } from 'vue-router'
import { LayoutDashboard, ArrowLeftRight, Wallet, Target, BarChart3, Settings } from 'lucide-vue-next'

const router = useRouter()
const route = useRoute()

const tabs = [
  { name: 'dashboard', icon: LayoutDashboard, label: 'Inicio' },
  { name: 'transactions', icon: ArrowLeftRight, label: 'Movimientos' },
  { name: 'budget', icon: Wallet, label: 'Presupuesto' },
  { name: 'savings', icon: Target, label: 'Ahorro' },
  { name: 'stats', icon: BarChart3, label: 'Estadísticas' },
  { name: 'settings', icon: Settings, label: 'Ajustes' },
]

const navigate = (name: string) => router.push({ name })
</script>

<template>
  <nav class="fixed bottom-0 left-0 right-0 bg-[var(--tw-surface)] border-t border-[var(--tw-border)] safe-bottom z-50">
    <div class="flex items-center justify-around h-16 max-w-lg mx-auto px-2">
      <button
        v-for="tab in tabs"
        :key="tab.name"
        :aria-label="tab.label"
        :class="[
          'flex flex-col items-center justify-center w-full h-full gap-0.5 rounded-lg transition-colors',
          route.name === tab.name
            ? 'text-primary'
            : 'text-muted hover:text-[var(--tw-text)]'
        ]"
        @click="navigate(tab.name)"
      >
        <component :is="tab.icon" :size="22" :stroke-width="route.name === tab.name ? 2.5 : 1.5" />
        <span class="text-[10px] font-medium">{{ tab.label }}</span>
      </button>
    </div>
  </nav>
</template>
