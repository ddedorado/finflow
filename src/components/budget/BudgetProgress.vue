<script setup lang="ts">
import { computed } from 'vue'
import { useTransactionsStore } from '@/stores/transactions'
import { useSettingsStore } from '@/stores/settings'
import { formatCurrency } from '@/utils/currency'
import { isDateInPeriod } from '@/utils/dates'
import { BUDGET_ALERT_THRESHOLD } from '@/utils/constants'
import type { Budget, ViewPeriod } from '@/types'

const props = defineProps<{
  budget: Budget
}>()

const transactionsStore = useTransactionsStore()
const settingsStore = useSettingsStore()

const periodMap: Record<string, ViewPeriod> = {
  weekly: 'week',
  monthly: 'month',
  yearly: 'year',
}

const spent = computed(() => {
  const viewPeriod = periodMap[props.budget.period] ?? 'month'
  return transactionsStore.transactions
    .filter((t) =>
      t.type === 'expense' &&
      t.category === props.budget.category &&
      isDateInPeriod(t.date, new Date(), viewPeriod),
    )
    .reduce((sum, t) => sum + t.amount, 0)
})

const percentage = computed(() => {
  if (props.budget.limitAmount === 0) return 0
  return Math.min((spent.value / props.budget.limitAmount) * 100, 100)
})

const barColor = computed(() => {
  if (percentage.value >= 100) return 'bg-danger'
  if (percentage.value >= BUDGET_ALERT_THRESHOLD * 100) return 'bg-warning'
  return 'bg-success'
})

const category = computed(() =>
  settingsStore.categories.find((c) => c.id === props.budget.category),
)

const periodLabel = computed(() => {
  const labels: Record<string, string> = { weekly: 'Semanal', monthly: 'Mensual', yearly: 'Anual' }
  return labels[props.budget.period] ?? props.budget.period
})
</script>

<template>
  <div class="p-4 rounded-xl bg-[var(--tw-surface)] border border-[var(--tw-border)]">
    <div class="flex items-center justify-between mb-2">
      <div>
        <p class="text-sm font-medium">{{ budget.concept || category?.name || budget.category }}</p>
        <p class="text-[10px] text-muted">{{ category?.name ?? budget.category }} · {{ periodLabel }}</p>
      </div>
      <div class="text-right">
        <p class="text-sm font-bold">{{ formatCurrency(spent) }} <span class="text-muted font-normal">/ {{ formatCurrency(budget.limitAmount) }}</span></p>
      </div>
    </div>

    <!-- Progress bar -->
    <div class="h-2 rounded-full bg-[var(--tw-border)] overflow-hidden">
      <div
        :class="['h-full rounded-full transition-all duration-500', barColor]"
        :style="{ width: `${percentage}%` }"
      />
    </div>

    <p v-if="percentage >= 100" class="text-[10px] text-danger mt-1 font-medium">
      Presupuesto agotado
    </p>
    <p v-else-if="percentage >= BUDGET_ALERT_THRESHOLD * 100" class="text-[10px] text-warning mt-1">
      {{ Math.round(percentage) }}% del presupuesto consumido
    </p>
  </div>
</template>
