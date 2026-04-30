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
  <aside class="fixed left-0 top-0 bottom-0 w-60 bg-[var(--tw-surface)] border-r border-[var(--tw-border)] flex flex-col z-50">
    <!-- Logo -->
    <div class="flex items-center gap-3 px-5 h-16 border-b border-[var(--tw-border)]">
      <img src="/icons/favicon.svg" alt="FinFlow" class="w-8 h-8" />
      <span class="text-lg font-bold text-[var(--tw-text)]">FinFlow</span>
    </div>

    <!-- Navigation -->
    <nav class="flex-1 py-4 px-3 space-y-1">
      <button
        v-for="tab in tabs"
        :key="tab.name"
        :aria-label="tab.label"
        :class="[
          'flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
          route.name === tab.name
            ? 'bg-primary/10 text-primary'
            : 'text-muted hover:bg-[var(--tw-bg-base)] hover:text-[var(--tw-text)]'
        ]"
        @click="navigate(tab.name)"
      >
        <component :is="tab.icon" :size="20" :stroke-width="route.name === tab.name ? 2.5 : 1.5" />
        <span>{{ tab.label }}</span>
      </button>
    </nav>

    <!-- Footer -->
    <div class="px-5 py-4 border-t border-[var(--tw-border)]">
      <p class="text-xs text-muted">FinFlow v0.1.0</p>
    </div>
  </aside>
</template>
