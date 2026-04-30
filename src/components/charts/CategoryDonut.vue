<script setup lang="ts">
import { computed } from 'vue'
import { Doughnut } from 'vue-chartjs'
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js'
import { useSettingsStore } from '@/stores/settings'

ChartJS.register(ArcElement, Tooltip, Legend)

const props = defineProps<{
  data: Record<string, number>
}>()

const settings = useSettingsStore()

const chartData = computed(() => {
  const entries = Object.entries(props.data).filter(([, v]) => v > 0)

  const labels = entries.map(([key]) => {
    const cat = settings.categories.find((c) => c.id === key)
    return cat?.name ?? key
  })

  const values = entries.map(([, v]) => v)

  const colors = entries.map(([key]) => {
    const cat = settings.categories.find((c) => c.id === key)
    return cat?.color ?? '#636E72'
  })

  return {
    labels,
    datasets: [{
      data: values,
      backgroundColor: colors,
      borderWidth: 0,
      hoverOffset: 4,
    }],
  }
})

const chartOptions = {
  responsive: true,
  maintainAspectRatio: true,
  cutout: '65%',
  plugins: {
    legend: {
      position: 'bottom' as const,
      labels: {
        color: '#8B949E',
        padding: 12,
        usePointStyle: true,
        pointStyleWidth: 8,
        font: { size: 11 },
      },
    },
  },
}

const hasData = computed(() => Object.values(props.data).some((v) => v > 0))
</script>

<template>
  <div v-if="hasData" class="flex justify-center" role="img" aria-label="Gráfico circular de distribución de gastos por categoría">
    <div class="w-64 h-64">
      <Doughnut :data="chartData" :options="chartOptions" />
    </div>
  </div>
  <p v-else class="text-center text-muted text-sm py-8">Sin datos de gastos</p>
</template>
