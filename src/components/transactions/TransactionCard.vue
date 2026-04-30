<script setup lang="ts">
import { ref, computed } from 'vue'
import { Pencil, Trash2 } from 'lucide-vue-next'
import { useSettingsStore } from '@/stores/settings'
import { formatDate } from '@/utils/dates'
import { formatCurrency } from '@/utils/currency'
import type { Transaction } from '@/types'

const props = defineProps<{
  transaction: Transaction
}>()

const emit = defineEmits<{
  edit: [id: string]
  delete: [id: string]
  select: [id: string]
}>()

const settings = useSettingsStore()

const category = computed(() =>
  settings.categories.find((c) => c.id === props.transaction.category),
)

// Swipe state
const touchStartX = ref(0)
const touchDeltaX = ref(0)
const isSwiped = ref(false)

const onTouchStart = (e: TouchEvent) => {
  touchStartX.value = e.touches[0]!.clientX
  touchDeltaX.value = 0
}

const onTouchMove = (e: TouchEvent) => {
  touchDeltaX.value = e.touches[0]!.clientX - touchStartX.value
}

const onTouchEnd = () => {
  if (touchDeltaX.value < -60) {
    isSwiped.value = true
  } else if (touchDeltaX.value > 30) {
    isSwiped.value = false
  }
  touchDeltaX.value = 0
}

const handleClick = () => {
  if (isSwiped.value) {
    isSwiped.value = false
    return
  }
  emit('select', props.transaction.id)
}
</script>

<template>
  <div class="relative overflow-hidden rounded-xl">
    <!-- Swipe reveal actions -->
    <div class="absolute right-0 top-0 bottom-0 flex items-center gap-1 pr-2">
      <button
        aria-label="Editar"
        class="w-9 h-9 rounded-full bg-primary text-white flex items-center justify-center"
        @click="emit('edit', transaction.id)"
      >
        <Pencil :size="14" />
      </button>
      <button
        aria-label="Eliminar"
        class="w-9 h-9 rounded-full bg-danger text-white flex items-center justify-center"
        @click="emit('delete', transaction.id)"
      >
        <Trash2 :size="14" />
      </button>
    </div>

    <!-- Card content -->
    <div
      :class="['flex items-center gap-3 p-3 bg-[var(--tw-surface)] border border-[var(--tw-border)] group cursor-pointer hover:border-primary/40 transition-all duration-200', isSwiped ? '-translate-x-22' : 'translate-x-0']"
      @click="handleClick"
      @touchstart="onTouchStart"
      @touchmove="onTouchMove"
      @touchend="onTouchEnd"
    >
      <!-- Category icon -->
      <div
        class="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
        :style="{ backgroundColor: (category?.color ?? '#636E72') + '20' }"
      >
        <span class="text-sm">{{ category?.name?.charAt(0) ?? '?' }}</span>
      </div>

      <!-- Info -->
      <div class="flex-1 min-w-0">
        <p class="text-sm font-medium truncate">{{ transaction.concept || category?.name || transaction.category }}</p>
        <p class="text-xs text-muted truncate">{{ category?.name ?? transaction.category }}</p>
        <p v-if="transaction.note" class="text-[10px] text-muted/70 truncate">{{ transaction.note }}</p>
        <p class="text-[10px] text-muted">{{ formatDate(transaction.date) }}</p>
      </div>

      <!-- Amount -->
      <div class="text-right shrink-0">
        <p :class="['text-sm font-bold', transaction.type === 'income' ? 'text-success' : 'text-danger']">
          {{ transaction.type === 'income' ? '+' : '-' }}{{ formatCurrency(transaction.amount) }}
        </p>
      </div>

      <!-- Actions (hover for desktop) -->
      <div class="hidden group-hover:flex items-center gap-1 shrink-0">
        <button
          aria-label="Editar"
          class="w-7 h-7 rounded-full bg-primary/10 text-primary flex items-center justify-center"
          @click.stop="emit('edit', transaction.id)"
        >
          <Pencil :size="12" />
        </button>
        <button
          aria-label="Eliminar"
          class="w-7 h-7 rounded-full bg-danger/10 text-danger flex items-center justify-center"
          @click.stop="emit('delete', transaction.id)"
        >
          <Trash2 :size="12" />
        </button>
      </div>
    </div>
  </div>
</template>
