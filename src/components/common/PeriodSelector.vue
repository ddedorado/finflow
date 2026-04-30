<script setup lang="ts">
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'
import { addWeeks, addMonths, addYears, subWeeks, subMonths, subYears } from 'date-fns'
import { formatPeriodLabel } from '@/utils/dates'
import type { ViewPeriod } from '@/types'

const date = defineModel<Date>('date', { required: true })
const period = defineModel<ViewPeriod>('period', { required: true })

const periods: { value: ViewPeriod; label: string }[] = [
  { value: 'week', label: 'Semana' },
  { value: 'month', label: 'Mes' },
  { value: 'year', label: 'Año' },
]

const navigate = (direction: 'prev' | 'next') => {
  const fn = direction === 'next'
    ? { week: addWeeks, month: addMonths, year: addYears }
    : { week: subWeeks, month: subMonths, year: subYears }

  date.value = fn[period.value](date.value, 1)
}
</script>

<template>
  <div class="space-y-3">
    <!-- Period tabs -->
    <div class="flex gap-1 p-1 rounded-xl bg-[var(--tw-surface)]">
      <button
        v-for="p in periods"
        :key="p.value"
        :class="[
          'flex-1 py-2 text-xs font-medium rounded-lg transition-colors',
          period === p.value
            ? 'bg-primary text-white'
            : 'text-muted hover:text-[var(--tw-text)]'
        ]"
        @click="period = p.value"
      >
        {{ p.label }}
      </button>
    </div>

    <!-- Date navigation -->
    <div class="flex items-center justify-between">
      <button
        aria-label="Período anterior"
        class="w-8 h-8 rounded-full bg-[var(--tw-surface)] flex items-center justify-center"
        @click="navigate('prev')"
      >
        <ChevronLeft :size="16" />
      </button>
      <span class="text-sm font-medium capitalize">{{ formatPeriodLabel(date, period) }}</span>
      <button
        aria-label="Período siguiente"
        class="w-8 h-8 rounded-full bg-[var(--tw-surface)] flex items-center justify-center"
        @click="navigate('next')"
      >
        <ChevronRight :size="16" />
      </button>
    </div>
  </div>
</template>
