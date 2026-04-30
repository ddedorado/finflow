<script setup lang="ts">
import { ref, computed } from 'vue'
import { Plus, Search, X } from 'lucide-vue-next'
import AppHeader from '@/components/layout/AppHeader.vue'
import PageContainer from '@/components/layout/PageContainer.vue'
import PeriodSelector from '@/components/common/PeriodSelector.vue'
import TransactionList from '@/components/transactions/TransactionList.vue'
import TransactionForm from '@/components/transactions/TransactionForm.vue'
import TransactionDetail from '@/components/transactions/TransactionDetail.vue'
import ConfirmDialog from '@/components/ui/ConfirmDialog.vue'
import { useTransactionsStore } from '@/stores/transactions'
import { useSettingsStore } from '@/stores/settings'
import { useTransactions } from '@/composables/useTransactions'
import { isDateInPeriod } from '@/utils/dates'
import type { ViewPeriod } from '@/types'

const store = useTransactionsStore()
const settings = useSettingsStore()
const { deleteTransaction } = useTransactions()

const currentDate = ref(new Date())
const currentPeriod = ref<ViewPeriod>('month')
const showForm = ref(false)
const editingId = ref<string | null>(null)
const selectedId = ref<string | null>(null)
const searchQuery = ref('')
const selectedCategory = ref<string>('')

const expenseCategories = computed(() =>
  settings.categories.filter((c) => c.type === 'expense' || c.type === 'both'),
)

const filteredTransactions = computed(() => {
  let result = store.transactions.filter((t) =>
    isDateInPeriod(t.date, currentDate.value, currentPeriod.value),
  )

  if (selectedCategory.value) {
    result = result.filter((t) => t.category === selectedCategory.value)
  }

  if (searchQuery.value.trim()) {
    const q = searchQuery.value.toLowerCase()
    result = result.filter((t) =>
      t.concept.toLowerCase().includes(q) ||
      t.note.toLowerCase().includes(q) ||
      t.category.toLowerCase().includes(q),
    )
  }

  return result
})

const editingTransaction = computed(() =>
  editingId.value ? store.transactions.find((t) => t.id === editingId.value) : null,
)

const openForm = (id?: string) => {
  editingId.value = id ?? null
  showForm.value = true
}

const closeForm = () => {
  showForm.value = false
  editingId.value = null
}

const selectedTransaction = computed(() =>
  selectedId.value ? store.transactions.find((t) => t.id === selectedId.value) : null,
)

const handleEditFromDetail = (id: string) => {
  selectedId.value = null
  openForm(id)
}

const handleDeleteFromDetail = async (id: string) => {
  selectedId.value = null
  await deleteTransaction(id)
}

const deletingId = ref<string | null>(null)

const requestDelete = (id: string) => {
  deletingId.value = id
}

const confirmDelete = async () => {
  if (!deletingId.value) return
  await deleteTransaction(deletingId.value)
  deletingId.value = null
}

const cancelDelete = () => {
  deletingId.value = null
}
</script>

<template>
  <div>
    <AppHeader title="Movimientos">
      <template #actions>
        <button
          aria-label="Añadir movimiento"
          class="w-9 h-9 rounded-full bg-primary/20 text-primary flex items-center justify-center"
          @click="openForm()"
        >
          <Plus :size="18" />
        </button>
      </template>
    </AppHeader>

    <PageContainer>
      <PeriodSelector v-model:date="currentDate" v-model:period="currentPeriod" />

      <!-- Search + Filter -->
      <div class="mt-3 space-y-2">
        <div class="relative">
          <Search :size="16" class="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Buscar concepto, nota..."
            class="w-full pl-9 pr-8 py-2.5 text-sm rounded-xl bg-[var(--tw-surface)] border border-[var(--tw-border)] focus:border-primary outline-none"
          />
          <button
            v-if="searchQuery"
            class="absolute right-2 top-1/2 -translate-y-1/2 text-muted"
            @click="searchQuery = ''"
          >
            <X :size="14" />
          </button>
        </div>

        <!-- Category chips -->
        <div class="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          <button
            :class="['shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition', !selectedCategory ? 'bg-primary text-white' : 'bg-[var(--tw-surface)] border border-[var(--tw-border)] text-muted']"
            @click="selectedCategory = ''"
          >
            Todas
          </button>
          <button
            v-for="cat in expenseCategories"
            :key="cat.id"
            :class="['shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition', selectedCategory === cat.id ? 'bg-primary text-white' : 'bg-[var(--tw-surface)] border border-[var(--tw-border)] text-muted']"
            @click="selectedCategory = selectedCategory === cat.id ? '' : cat.id"
          >
            {{ cat.name }}
          </button>
        </div>
      </div>

      <div class="mt-4">
        <TransactionList
          :transactions="filteredTransactions"
          @edit="openForm"
          @delete="requestDelete"
          @select="selectedId = $event"
        />
      </div>
    </PageContainer>

    <!-- Detail modal -->
    <TransactionDetail
      v-if="selectedTransaction"
      :transaction="selectedTransaction"
      @close="selectedId = null"
      @edit="handleEditFromDetail"
      @delete="handleDeleteFromDetail"
    />

    <!-- Form modal -->
    <TransactionForm
      v-if="showForm"
      :transaction="editingTransaction"
      @close="closeForm"
    />

    <!-- Confirm delete dialog -->
    <ConfirmDialog
      v-if="deletingId"
      title="Eliminar movimiento"
      message="¿Seguro que quieres eliminar este movimiento? Esta acción no se puede deshacer."
      confirm-label="Eliminar"
      @confirm="confirmDelete"
      @cancel="cancelDelete"
    />
  </div>
</template>
