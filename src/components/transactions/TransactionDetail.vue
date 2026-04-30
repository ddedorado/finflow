<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { X, Pencil, Trash2, CalendarDays, Repeat, StickyNote } from 'lucide-vue-next'
import { useSettingsStore } from '@/stores/settings'
import { useFocusTrap } from '@/composables/useFocusTrap'
import { formatDate } from '@/utils/dates'
import { formatCurrency } from '@/utils/currency'
import type { Transaction } from '@/types'

const props = defineProps<{
  transaction: Transaction
}>()

const emit = defineEmits<{
  close: []
  edit: [id: string]
  delete: [id: string]
}>()

const settings = useSettingsStore()

const category = computed(() =>
  settings.categories.find((c) => c.id === props.transaction.category),
)

const recurrenceLabel = computed(() => {
  const map: Record<string, string> = {
    none: 'Sin recurrencia',
    weekly: 'Semanal',
    monthly: 'Mensual',
    yearly: 'Anual',
  }
  return map[props.transaction.recurrence] ?? 'Sin recurrencia'
})

const onKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape') emit('close')
}
onMounted(() => document.addEventListener('keydown', onKeydown))
onUnmounted(() => document.removeEventListener('keydown', onKeydown))

const sheetRef = ref<HTMLElement | null>(null)
useFocusTrap(sheetRef)

// Swipe-to-dismiss
const touchStartY = ref(0)
const translateY = ref(0)
const onTouchStart = (e: TouchEvent) => { touchStartY.value = e.touches[0]!.clientY }
const onTouchMove = (e: TouchEvent) => {
  const delta = e.touches[0]!.clientY - touchStartY.value
  if (delta > 0) translateY.value = delta
}
const onTouchEnd = () => {
  if (translateY.value > 120) {
    emit('close')
  }
  translateY.value = 0
}
</script>

<template>
  <div class="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
    <!-- Backdrop -->
    <div class="absolute inset-0 bg-black/60" @click="emit('close')" />

    <!-- Sheet -->
    <div
      ref="sheetRef"
      class="relative w-full max-w-lg bg-[var(--tw-bg-base)] rounded-t-2xl sm:rounded-2xl p-6 transition-transform"
      :style="{ transform: `translateY(${translateY}px)` }"
      @touchstart="onTouchStart"
      @touchmove="onTouchMove"
      @touchend="onTouchEnd"
    >
      <!-- Drag handle -->
      <div class="w-10 h-1 rounded-full bg-[var(--tw-border)] mx-auto mb-4 sm:hidden" />

      <!-- Header -->
      <div class="flex items-center justify-between mb-6">
        <h2 class="text-lg font-bold">Detalle del movimiento</h2>
        <button
          aria-label="Cerrar"
          class="w-8 h-8 rounded-full bg-[var(--tw-surface)] flex items-center justify-center"
          @click="emit('close')"
        >
          <X :size="16" />
        </button>
      </div>

      <!-- Amount -->
      <div class="text-center mb-6">
        <p :class="['text-3xl font-bold', transaction.type === 'income' ? 'text-success' : 'text-danger']">
          {{ transaction.type === 'income' ? '+' : '-' }}{{ formatCurrency(transaction.amount) }}
        </p>
        <p v-if="transaction.concept" class="text-base font-medium mt-1">{{ transaction.concept }}</p>
        <p class="text-sm text-muted mt-1">{{ category?.name || transaction.category }}</p>
      </div>

      <!-- Details -->
      <div class="space-y-3">
        <div class="flex items-center gap-3 p-3 rounded-xl bg-[var(--tw-surface)]">
          <CalendarDays :size="16" class="text-muted" />
          <span class="text-sm">{{ formatDate(transaction.date) }}</span>
        </div>

        <div v-if="transaction.recurrence !== 'none'" class="flex items-center gap-3 p-3 rounded-xl bg-[var(--tw-surface)]">
          <Repeat :size="16" class="text-muted" />
          <span class="text-sm">{{ recurrenceLabel }}</span>
        </div>

        <div v-if="transaction.note" class="flex items-start gap-3 p-3 rounded-xl bg-[var(--tw-surface)]">
          <StickyNote :size="16" class="text-muted mt-0.5" />
          <span class="text-sm">{{ transaction.note }}</span>
        </div>
      </div>

      <!-- Actions -->
      <div class="flex gap-3 mt-6">
        <button
          class="flex-1 py-3 rounded-xl bg-primary/10 text-primary font-medium flex items-center justify-center gap-2"
          @click="emit('edit', transaction.id)"
        >
          <Pencil :size="16" />
          Editar
        </button>
        <button
          class="flex-1 py-3 rounded-xl bg-danger/10 text-danger font-medium flex items-center justify-center gap-2"
          @click="emit('delete', transaction.id)"
        >
          <Trash2 :size="16" />
          Eliminar
        </button>
      </div>
    </div>
  </div>
</template>
