<script setup lang="ts">
import { ref, computed } from 'vue'
import { TrendingUp, TrendingDown } from 'lucide-vue-next'
import AppHeader from '@/components/layout/AppHeader.vue'
import PageContainer from '@/components/layout/PageContainer.vue'
import PeriodSelector from '@/components/common/PeriodSelector.vue'
import BalanceChart from '@/components/charts/BalanceChart.vue'
import CategoryDonut from '@/components/charts/CategoryDonut.vue'
import { useBalance } from '@/composables/useBalance'
import { formatCurrency } from '@/utils/currency'
import type { ViewPeriod } from '@/types'

const currentDate = ref(new Date())
const currentPeriod = ref<ViewPeriod>('month')
const { getBalanceForPeriod } = useBalance()

const balance = computed(() => getBalanceForPeriod(currentDate.value, currentPeriod.value))

const prevDate = computed(() => {
  const d = new Date(currentDate.value)
  if (currentPeriod.value === 'month') d.setMonth(d.getMonth() - 1)
  else if (currentPeriod.value === 'week') d.setDate(d.getDate() - 7)
  else d.setFullYear(d.getFullYear() - 1)
  return d
})

const prevBalance = computed(() => getBalanceForPeriod(prevDate.value, currentPeriod.value))

const incomeChange = computed(() => {
  if (!prevBalance.value.totalIncome) return null
  return Math.round(((balance.value.totalIncome - prevBalance.value.totalIncome) / prevBalance.value.totalIncome) * 100)
})

const expenseChange = computed(() => {
  if (!prevBalance.value.totalExpenses) return null
  return Math.round(((balance.value.totalExpenses - prevBalance.value.totalExpenses) / prevBalance.value.totalExpenses) * 100)
})
</script>

<template>
  <div>
    <AppHeader title="Estadísticas" />

    <PageContainer>
      <PeriodSelector v-model:date="currentDate" v-model:period="currentPeriod" />

      <!-- Summary cards -->
      <div class="grid grid-cols-2 gap-3 mt-4">
        <div class="p-4 rounded-xl bg-[var(--tw-surface)] border border-[var(--tw-border)]">
          <p class="text-xs text-muted">Ingresos</p>
          <p class="text-lg font-bold text-success">{{ formatCurrency(balance.totalIncome) }}</p>
          <p v-if="incomeChange !== null" :class="['text-xs mt-1 flex items-center gap-0.5', incomeChange >= 0 ? 'text-success' : 'text-danger']">
            <TrendingUp v-if="incomeChange >= 0" :size="12" />
            <TrendingDown v-else :size="12" />
            {{ incomeChange >= 0 ? '+' : '' }}{{ incomeChange }}% vs anterior
          </p>
        </div>
        <div class="p-4 rounded-xl bg-[var(--tw-surface)] border border-[var(--tw-border)]">
          <p class="text-xs text-muted">Gastos</p>
          <p class="text-lg font-bold text-danger">{{ formatCurrency(balance.totalExpenses) }}</p>
          <p v-if="expenseChange !== null" :class="['text-xs mt-1 flex items-center gap-0.5', expenseChange <= 0 ? 'text-success' : 'text-danger']">
            <TrendingDown v-if="expenseChange <= 0" :size="12" />
            <TrendingUp v-else :size="12" />
            {{ expenseChange >= 0 ? '+' : '' }}{{ expenseChange }}% vs anterior
          </p>
        </div>
      </div>

      <!-- Charts -->
      <div class="mt-6 space-y-6">
        <div class="p-4 rounded-xl bg-[var(--tw-surface)] border border-[var(--tw-border)]">
          <h3 class="text-sm font-semibold mb-3">Gastos por categoría</h3>
          <CategoryDonut :data="balance.byCategory" />
        </div>

        <div class="p-4 rounded-xl bg-[var(--tw-surface)] border border-[var(--tw-border)]">
          <h3 class="text-sm font-semibold mb-3">Evolución del balance</h3>
          <BalanceChart :date="currentDate" :period="currentPeriod" />
        </div>
      </div>
    </PageContainer>
  </div>
</template>
