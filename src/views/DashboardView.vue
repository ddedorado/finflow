<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { TrendingUp, TrendingDown, Plus, Zap } from 'lucide-vue-next'
import AppHeader from '@/components/layout/AppHeader.vue'
import PageContainer from '@/components/layout/PageContainer.vue'
import PeriodSelector from '@/components/common/PeriodSelector.vue'
import TransactionList from '@/components/transactions/TransactionList.vue'
import TransactionForm from '@/components/transactions/TransactionForm.vue'
import TransactionDetail from '@/components/transactions/TransactionDetail.vue'
import QuickAdd from '@/components/transactions/QuickAdd.vue'
import ConfirmDialog from '@/components/ui/ConfirmDialog.vue'
import { useBalance } from '@/composables/useBalance'
import { useTransactionsStore } from '@/stores/transactions'
import { useTransactions } from '@/composables/useTransactions'
import { formatCurrency } from '@/utils/currency'
import { isDateInPeriod } from '@/utils/dates'
import type { ViewPeriod } from '@/types'

const router = useRouter()
const store = useTransactionsStore()
const { getBalanceForPeriod } = useBalance()
const { deleteTransaction } = useTransactions()

const currentDate = ref(new Date())
const currentPeriod = ref<ViewPeriod>('month')
const showForm = ref(false)
const showQuickAdd = ref(false)
const editingId = ref<string | null>(null)
const selectedId = ref<string | null>(null)

const balance = computed(() => getBalanceForPeriod(currentDate.value, currentPeriod.value))

const recentTransactions = computed(() =>
  store.transactions
    .filter((t) => isDateInPeriod(t.date, currentDate.value, currentPeriod.value))
    .slice(0, 5),
)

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

const deletingId = ref<string | null>(null)

const requestDelete = (id: string) => {
  selectedId.value = null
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
    <AppHeader title="FinFlow" subtitle="Tu presupuesto mensual" />

    <PageContainer>
      <!-- Period selector -->
      <PeriodSelector v-model:date="currentDate" v-model:period="currentPeriod" />

      <!-- Balance card -->
      <div class="mt-4 p-6 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/20">
        <p class="text-sm text-muted mb-1">Balance del período</p>
        <p :class="['text-3xl font-bold', balance.balance >= 0 ? 'text-success' : 'text-danger']">
          {{ formatCurrency(balance.balance) }}
        </p>

        <div class="flex gap-6 mt-4">
          <div class="flex items-center gap-2">
            <div class="w-8 h-8 rounded-full bg-success/20 flex items-center justify-center">
              <TrendingUp :size="16" class="text-success" />
            </div>
            <div>
              <p class="text-xs text-muted">Ingresos</p>
              <p class="text-sm font-semibold text-success">{{ formatCurrency(balance.totalIncome) }}</p>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <div class="w-8 h-8 rounded-full bg-danger/20 flex items-center justify-center">
              <TrendingDown :size="16" class="text-danger" />
            </div>
            <div>
              <p class="text-xs text-muted">Gastos</p>
              <p class="text-sm font-semibold text-danger">{{ formatCurrency(balance.totalExpenses) }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Recent transactions -->
      <div class="mt-6">
        <div class="flex items-center justify-between mb-3">
          <h2 class="text-sm font-semibold text-muted uppercase tracking-wide">Últimos movimientos</h2>
          <button
            class="text-xs text-primary font-medium"
            @click="router.push({ name: 'transactions' })"
          >
            Ver todos
          </button>
        </div>
        <TransactionList :transactions="recentTransactions" compact @edit="openForm" @delete="requestDelete" @select="selectedId = $event" />
      </div>

      <!-- FAB group -->
      <div class="fixed bottom-24 right-6 flex flex-col gap-3 items-center">
        <button
          aria-label="Gasto rápido"
          class="w-11 h-11 rounded-full bg-warning text-white shadow-lg flex items-center justify-center hover:scale-105 active:scale-95 transition-transform"
          @click="showQuickAdd = true"
        >
          <Zap :size="18" />
        </button>
        <button
          aria-label="Añadir transacción"
          class="w-14 h-14 rounded-full bg-primary text-white shadow-lg shadow-primary/30 flex items-center justify-center hover:scale-105 active:scale-95 transition-transform"
          @click="openForm()"
        >
          <Plus :size="24" />
        </button>
      </div>
    </PageContainer>

    <!-- Detail modal -->
    <TransactionDetail
      v-if="selectedTransaction"
      :transaction="selectedTransaction"
      @close="selectedId = null"
      @edit="handleEditFromDetail"
      @delete="requestDelete"
    />

    <!-- Form modal -->
    <TransactionForm
      v-if="showForm"
      :transaction="editingTransaction"
      @close="closeForm"
    />

    <!-- Quick add -->
    <QuickAdd v-if="showQuickAdd" @close="showQuickAdd = false" />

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
