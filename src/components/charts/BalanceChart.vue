<script setup lang="ts">
import { computed } from 'vue'
import { Line } from 'vue-chartjs'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Filler,
} from 'chart.js'
import { useTransactionsStore } from '@/stores/transactions'
import { eachDayOfInterval, eachWeekOfInterval, eachMonthOfInterval, format, parseISO, isWithinInterval } from 'date-fns'
import { es } from 'date-fns/locale'
import { getDateRange } from '@/utils/dates'
import type { ViewPeriod } from '@/types'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Filler)

const props = defineProps<{
  date: Date
  period: ViewPeriod
}>()

const store = useTransactionsStore()

const chartData = computed(() => {
  const { start, end } = getDateRange(props.date, props.period)

  const intervals = props.period === 'year'
    ? eachMonthOfInterval({ start, end })
    : props.period === 'month'
      ? eachWeekOfInterval({ start, end }, { locale: es })
      : eachDayOfInterval({ start, end })

  const labels = intervals.map((d) =>
    props.period === 'year'
      ? format(d, 'MMM', { locale: es })
      : format(d, 'dd/MM'),
  )

  let cumulativeBalance = 0
  const balances = intervals.map((intervalDate, idx) => {
    const nextDate = intervals[idx + 1] ?? end
    const periodTransactions = store.transactions.filter((t) => {
      const tDate = parseISO(t.date)
      return isWithinInterval(tDate, { start: intervalDate, end: nextDate })
    })

    const income = periodTransactions.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0)
    const expense = periodTransactions.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
    cumulativeBalance += income - expense
    return cumulativeBalance
  })

  return {
    labels,
    datasets: [{
      data: balances,
      borderColor: '#6C5CE7',
      backgroundColor: 'rgba(108, 92, 231, 0.1)',
      fill: true,
      tension: 0.4,
      pointRadius: 3,
      pointBackgroundColor: '#6C5CE7',
    }],
  }
})

const chartOptions = {
  responsive: true,
  maintainAspectRatio: true,
  plugins: {
    legend: { display: false },
  },
  scales: {
    x: {
      grid: { display: false },
      ticks: { color: '#8B949E', font: { size: 10 } },
    },
    y: {
      grid: { color: 'rgba(48, 54, 61, 0.3)' },
      ticks: { color: '#8B949E', font: { size: 10 } },
    },
  },
}
</script>

<template>
  <div role="img" aria-label="Gráfico de evolución del balance en el período seleccionado">
    <Line :data="chartData" :options="chartOptions" />
  </div>
</template>
