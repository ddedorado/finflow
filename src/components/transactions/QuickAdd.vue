<script setup lang="ts">
import { ref, computed } from 'vue'
import { X, Zap } from 'lucide-vue-next'
import { useTransactions } from '@/composables/useTransactions'
import { useAuth } from '@/composables/useAuth'
import { useSettingsStore } from '@/stores/settings'
import { today } from '@/utils/dates'

const emit = defineEmits<{ close: [] }>()

const { createTransaction } = useTransactions()
const { user } = useAuth()
const settings = useSettingsStore()

const amount = ref('')
const category = ref('')
const isSubmitting = ref(false)

const expenseCategories = computed(() =>
  settings.categories.filter((c) => c.type === 'expense' || c.type === 'both'),
)

const handleSubmit = async () => {
  if (!user.value || !amount.value || !category.value || isSubmitting.value) return
  isSubmitting.value = true

  try {
    await createTransaction({
      type: 'expense',
      category: category.value,
      amount: parseFloat(amount.value),
      concept: '',
      note: '',
      tags: [],
      date: today(),
      recurrence: 'none',
    }, user.value.id)
    emit('close')
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div class="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
    <div class="absolute inset-0 bg-black/60" @click="emit('close')" />
    <div class="relative w-full max-w-sm bg-[var(--tw-bg-base)] rounded-t-2xl sm:rounded-2xl p-6 animate-slide-up">
      <div class="flex items-center justify-between mb-4">
        <div class="flex items-center gap-2">
          <Zap :size="18" class="text-warning" />
          <h2 class="text-lg font-bold">Gasto rápido</h2>
        </div>
        <button aria-label="Cerrar" class="w-8 h-8 rounded-full bg-[var(--tw-surface)] flex items-center justify-center" @click="emit('close')">
          <X :size="16" />
        </button>
      </div>

      <form class="space-y-4" @submit.prevent="handleSubmit">
        <input
          v-model="amount"
          type="number"
          step="0.01"
          min="0"
          required
          placeholder="0.00"
          autofocus
          class="w-full px-4 py-4 rounded-xl bg-[var(--tw-surface)] border border-[var(--tw-border)] focus:border-primary outline-none text-3xl font-bold text-center"
        />

        <div class="grid grid-cols-3 gap-2">
          <button
            v-for="cat in expenseCategories.slice(0, 9)"
            :key="cat.id"
            type="button"
            :class="['p-2 rounded-xl text-xs font-medium text-center transition border', category === cat.id ? 'border-primary bg-primary/10 text-primary' : 'border-[var(--tw-border)] bg-[var(--tw-surface)] text-muted']"
            @click="category = cat.id"
          >
            {{ cat.name }}
          </button>
        </div>

        <button
          type="submit"
          :disabled="isSubmitting || !amount || !category"
          class="w-full py-3 rounded-xl bg-primary text-white font-semibold disabled:opacity-50 transition"
        >
          Guardar gasto
        </button>
      </form>
    </div>
  </div>
</template>
