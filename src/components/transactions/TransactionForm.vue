<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { X, AlertTriangle } from 'lucide-vue-next'
import { useTransactions } from '@/composables/useTransactions'
import { useAuth } from '@/composables/useAuth'
import { useFocusTrap } from '@/composables/useFocusTrap'
import { useSettingsStore } from '@/stores/settings'
import { useTransactionsStore } from '@/stores/transactions'
import { today } from '@/utils/dates'
import type { Transaction, TransactionType, RecurrencePeriod } from '@/types'

const props = defineProps<{
  transaction?: Transaction | null
}>()

const emit = defineEmits<{
  close: []
}>()

const { createTransaction, updateTransaction } = useTransactions()
const { user } = useAuth()
const settings = useSettingsStore()
const transactionsStore = useTransactionsStore()

const type = ref<TransactionType>(props.transaction?.type ?? 'expense')
const category = ref(props.transaction?.category ?? '')
const amount = ref(props.transaction?.amount?.toString() ?? '')
const concept = ref(props.transaction?.concept ?? '')
const note = ref(props.transaction?.note ?? '')
const date = ref(props.transaction?.date ?? today())
const recurrence = ref<RecurrencePeriod>(props.transaction?.recurrence ?? 'none')
const isSubmitting = ref(false)

const filteredCategories = computed(() =>
  settings.categories.filter((c) => c.type === type.value || c.type === 'both'),
)

const isEditing = computed(() => !!props.transaction)

const possibleDuplicate = computed(() => {
  if (isEditing.value || !amount.value || !category.value || !date.value) return false
  const amt = parseFloat(amount.value)
  return transactionsStore.transactions.some(
    (t) => t.amount === amt && t.category === category.value && t.date === date.value && t.type === type.value,
  )
})

const handleSubmit = async () => {
  if (!user.value || isSubmitting.value) return
  isSubmitting.value = true

  try {
    const input = {
      type: type.value,
      category: category.value,
      amount: parseFloat(amount.value),
      concept: concept.value,
      note: note.value,
      tags: props.transaction?.tags ?? [],
      date: date.value,
      recurrence: recurrence.value,
    }

    if (isEditing.value && props.transaction) {
      await updateTransaction(props.transaction.id, input)
    } else {
      await createTransaction(input, user.value.id)
    }

    emit('close')
  } finally {
    isSubmitting.value = false
  }
}

onMounted(() => {
  if (!category.value && filteredCategories.value.length > 0) {
    category.value = filteredCategories.value[0]!.id
  }
  document.addEventListener('keydown', onKeydown)
})

onUnmounted(() => {
  document.removeEventListener('keydown', onKeydown)
})

const onKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape') emit('close')
}

const sheetRef = ref<HTMLElement | null>(null)
useFocusTrap(sheetRef)
</script>

<template>
  <div class="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
    <!-- Backdrop -->
    <div class="absolute inset-0 bg-black/60" @click="emit('close')" />

    <!-- Sheet -->
    <div ref="sheetRef" class="relative w-full max-w-lg bg-[var(--tw-bg-base)] rounded-t-2xl sm:rounded-2xl p-6 animate-slide-up max-h-[90vh] overflow-y-auto">
      <div class="flex items-center justify-between mb-5">
        <h2 class="text-lg font-bold">{{ isEditing ? 'Editar movimiento' : 'Nuevo movimiento' }}</h2>
        <button
          aria-label="Cerrar"
          class="w-8 h-8 rounded-full bg-[var(--tw-surface)] flex items-center justify-center"
          @click="emit('close')"
        >
          <X :size="16" />
        </button>
      </div>

      <form class="space-y-4" @submit.prevent="handleSubmit">
        <!-- Type toggle -->
        <div class="flex gap-1 p-1 rounded-xl bg-[var(--tw-surface)]">
          <button
            type="button"
            :class="['flex-1 py-2 text-sm font-medium rounded-lg transition', type === 'expense' ? 'bg-danger text-white' : 'text-muted']"
            @click="type = 'expense'"
          >
            Gasto
          </button>
          <button
            type="button"
            :class="['flex-1 py-2 text-sm font-medium rounded-lg transition', type === 'income' ? 'bg-success text-white' : 'text-muted']"
            @click="type = 'income'"
          >
            Ingreso
          </button>
        </div>

        <!-- Amount -->
        <div>
          <label for="amount" class="block text-sm font-medium mb-1">Importe</label>
          <input
            id="amount"
            v-model="amount"
            type="number"
            step="0.01"
            min="0"
            required
            placeholder="0.00"
            class="w-full px-4 py-3 rounded-xl bg-[var(--tw-surface)] border border-[var(--tw-border)] focus:border-primary focus:ring-1 focus:ring-primary outline-none text-2xl font-bold text-center"
          />
        </div>

        <!-- Category -->
        <div>
          <label for="category" class="block text-sm font-medium mb-1">Categoría</label>
          <select
            id="category"
            v-model="category"
            required
            class="w-full px-4 py-3 rounded-xl bg-[var(--tw-surface)] border border-[var(--tw-border)] focus:border-primary outline-none"
          >
            <option v-for="cat in filteredCategories" :key="cat.id" :value="cat.id">
              {{ cat.name }}
            </option>
          </select>
        </div>

        <!-- Concept -->
        <div>
          <label for="concept" class="block text-sm font-medium mb-1">Concepto</label>
          <input
            id="concept"
            v-model="concept"
            type="text"
            placeholder="Ej: Supermercado, Nómina..."
            class="w-full px-4 py-3 rounded-xl bg-[var(--tw-surface)] border border-[var(--tw-border)] focus:border-primary outline-none"
          />
        </div>

        <!-- Date -->
        <div>
          <label for="date" class="block text-sm font-medium mb-1">Fecha</label>
          <input
            id="date"
            v-model="date"
            type="date"
            required
            class="w-full px-4 py-3 rounded-xl bg-[var(--tw-surface)] border border-[var(--tw-border)] focus:border-primary outline-none"
          />
        </div>

        <!-- Note -->
        <div>
          <label for="note" class="block text-sm font-medium mb-1">Notas <span class="text-muted font-normal">(opcional)</span></label>
          <textarea
            id="note"
            v-model="note"
            rows="2"
            placeholder="Notas adicionales..."
            class="w-full px-4 py-3 rounded-xl bg-[var(--tw-surface)] border border-[var(--tw-border)] focus:border-primary outline-none resize-none"
          />
        </div>

        <!-- Recurrence -->
        <div>
          <label for="recurrence" class="block text-sm font-medium mb-1">Recurrencia</label>
          <select
            id="recurrence"
            v-model="recurrence"
            class="w-full px-4 py-3 rounded-xl bg-[var(--tw-surface)] border border-[var(--tw-border)] focus:border-primary outline-none"
          >
            <option value="none">Sin recurrencia</option>
            <option value="weekly">Semanal</option>
            <option value="monthly">Mensual</option>
            <option value="yearly">Anual</option>
          </select>
        </div>

        <!-- Duplicate warning -->
        <div v-if="possibleDuplicate" class="flex items-center gap-2 p-3 rounded-xl bg-warning/10 border border-warning/30 text-sm text-warning">
          <AlertTriangle :size="16" class="shrink-0" />
          <span>Posible duplicado: ya existe un movimiento con el mismo importe, categoría y fecha.</span>
        </div>

        <!-- Submit -->
        <button
          type="submit"
          :disabled="isSubmitting"
          class="w-full py-3 rounded-xl bg-primary text-white font-semibold hover:bg-primary-light transition disabled:opacity-50"
        >
          {{ isSubmitting ? 'Guardando...' : (isEditing ? 'Actualizar' : 'Guardar') }}
        </button>
      </form>
    </div>
  </div>
</template>
