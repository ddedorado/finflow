<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { X } from 'lucide-vue-next'
import { useBudget } from '@/composables/useBudget'
import { useAuth } from '@/composables/useAuth'
import { useFocusTrap } from '@/composables/useFocusTrap'
import { useSettingsStore } from '@/stores/settings'
import type { Budget, BudgetPeriod } from '@/types'

const props = defineProps<{ budget?: Budget | null }>()
const emit = defineEmits<{ close: [] }>()

const { user } = useAuth()
const { createBudget, updateBudget } = useBudget()
const settings = useSettingsStore()

const category = ref(props.budget?.category ?? '')
const concept = ref(props.budget?.concept ?? '')
const period = ref<BudgetPeriod>(props.budget?.period ?? 'monthly')
const limitAmount = ref(props.budget?.limitAmount?.toString() ?? '')
const isActive = ref(props.budget?.isActive ?? true)
const loading = ref(false)

const periods: { value: BudgetPeriod; label: string }[] = [
  { value: 'weekly', label: 'Semanal' },
  { value: 'monthly', label: 'Mensual' },
  { value: 'yearly', label: 'Anual' },
]

const handleSubmit = async () => {
  if (!user.value || !category.value || !limitAmount.value) return
  loading.value = true

  const input = {
    category: category.value,
    concept: concept.value,
    period: period.value,
    limitAmount: parseFloat(limitAmount.value),
    isActive: isActive.value,
  }

  if (props.budget) {
    await updateBudget(props.budget.id, input)
  } else {
    await createBudget(input, user.value.id)
  }

  loading.value = false
  emit('close')
}

const onKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape') emit('close')
}

onMounted(() => document.addEventListener('keydown', onKeydown))
onUnmounted(() => document.removeEventListener('keydown', onKeydown))

const sheetRef = ref<HTMLElement | null>(null)
useFocusTrap(sheetRef)
</script>

<template>
  <div class="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
    <div class="absolute inset-0 bg-black/60" @click="emit('close')" />
    <div ref="sheetRef" class="relative w-full max-w-md bg-[var(--tw-surface)] rounded-t-3xl sm:rounded-3xl p-6 max-h-[85vh] overflow-y-auto">
      <div class="flex items-center justify-between mb-6">
        <h2 class="text-lg font-bold">{{ budget ? 'Editar' : 'Nuevo' }} presupuesto</h2>
        <button class="w-8 h-8 rounded-full bg-[var(--tw-border)] flex items-center justify-center" @click="emit('close')">
          <X :size="16" />
        </button>
      </div>

      <form class="space-y-4" @submit.prevent="handleSubmit">
        <div>
          <label class="text-xs text-muted font-medium mb-1 block">Concepto</label>
          <input v-model="concept" type="text" maxlength="100" placeholder="Ej: Comida del mes, Ocio semanal…" class="w-full px-4 py-3 rounded-xl bg-[var(--tw-bg-base)] border border-[var(--tw-border)] outline-none focus:border-primary" />
        </div>

        <div>
          <label class="text-xs text-muted font-medium mb-1 block">Categoría</label>
          <select v-model="category" required class="w-full px-4 py-3 rounded-xl bg-[var(--tw-bg-base)] border border-[var(--tw-border)] outline-none focus:border-primary">
            <option value="" disabled>Seleccionar categoría</option>
            <option v-for="cat in settings.categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
          </select>
        </div>

        <div>
          <label class="text-xs text-muted font-medium mb-1 block">Período</label>
          <div class="grid grid-cols-3 gap-2">
            <button
              v-for="p in periods"
              :key="p.value"
              type="button"
              :class="['py-2 rounded-xl text-sm font-medium border transition-colors', period === p.value ? 'bg-primary text-white border-primary' : 'border-[var(--tw-border)]']"
              @click="period = p.value"
            >
              {{ p.label }}
            </button>
          </div>
        </div>

        <div>
          <label class="text-xs text-muted font-medium mb-1 block">Límite (€)</label>
          <input v-model="limitAmount" type="number" step="0.01" min="1" required placeholder="0.00" class="w-full px-4 py-3 rounded-xl bg-[var(--tw-bg-base)] border border-[var(--tw-border)] outline-none focus:border-primary text-lg font-semibold" />
        </div>

        <button type="submit" :disabled="loading" class="w-full py-3 rounded-xl bg-primary text-white font-semibold disabled:opacity-50">
          {{ budget ? 'Actualizar' : 'Crear' }} presupuesto
        </button>
      </form>
    </div>
  </div>
</template>
