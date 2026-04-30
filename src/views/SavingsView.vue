<script setup lang="ts">
import { ref } from 'vue'
import { Plus, Target, Trash2 } from 'lucide-vue-next'
import AppHeader from '@/components/layout/AppHeader.vue'
import PageContainer from '@/components/layout/PageContainer.vue'
import ConfirmDialog from '@/components/ui/ConfirmDialog.vue'
import { useSavingsStore } from '@/stores/savings'
import { useAuth } from '@/composables/useAuth'
import { formatCurrency } from '@/utils/currency'

const store = useSavingsStore()
const { user } = useAuth()

const showForm = ref(false)
const showAddFunds = ref<string | null>(null)
const confirmDeleteId = ref<string | null>(null)

const name = ref('')
const targetAmount = ref('')
const deadline = ref('')
const addAmount = ref('')

const handleCreate = () => {
  if (!user.value || !name.value || !targetAmount.value) return
  store.addGoal({
    id: crypto.randomUUID(),
    userId: user.value.id,
    name: name.value,
    targetAmount: parseFloat(targetAmount.value),
    currentAmount: 0,
    deadline: deadline.value,
    createdAt: new Date().toISOString(),
  })
  name.value = ''
  targetAmount.value = ''
  deadline.value = ''
  showForm.value = false
}

const handleAddFunds = (id: string) => {
  if (!addAmount.value) return
  store.addToGoal(id, parseFloat(addAmount.value))
  addAmount.value = ''
  showAddFunds.value = null
}

const confirmDelete = () => {
  if (confirmDeleteId.value) {
    store.removeGoal(confirmDeleteId.value)
    confirmDeleteId.value = null
  }
}

const getProgress = (goal: { currentAmount: number; targetAmount: number }) =>
  Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100))
</script>

<template>
  <div>
    <AppHeader title="Metas de Ahorro">
      <template #actions>
        <button
          aria-label="Nueva meta"
          class="w-9 h-9 rounded-full bg-primary/20 text-primary flex items-center justify-center"
          @click="showForm = !showForm"
        >
          <Plus :size="18" />
        </button>
      </template>
    </AppHeader>

    <PageContainer>
      <!-- New goal form -->
      <form v-if="showForm" class="p-4 rounded-2xl bg-[var(--tw-surface)] border border-[var(--tw-border)] space-y-3 mb-4" @submit.prevent="handleCreate">
        <input v-model="name" type="text" required placeholder="Nombre de la meta" class="w-full px-4 py-3 rounded-xl bg-[var(--tw-bg-base)] border border-[var(--tw-border)] outline-none focus:border-primary" />
        <input v-model="targetAmount" type="number" step="0.01" min="1" required placeholder="Objetivo (€)" class="w-full px-4 py-3 rounded-xl bg-[var(--tw-bg-base)] border border-[var(--tw-border)] outline-none focus:border-primary" />
        <input v-model="deadline" type="date" class="w-full px-4 py-3 rounded-xl bg-[var(--tw-bg-base)] border border-[var(--tw-border)] outline-none focus:border-primary" />
        <button type="submit" class="w-full py-3 rounded-xl bg-primary text-white font-semibold">Crear meta</button>
      </form>

      <!-- Goals list -->
      <div v-if="store.goals.length" class="space-y-3">
        <div
          v-for="goal in store.goals"
          :key="goal.id"
          class="p-4 rounded-2xl bg-[var(--tw-surface)] border border-[var(--tw-border)]"
        >
          <div class="flex items-start justify-between mb-2">
            <div class="flex items-center gap-2">
              <Target :size="16" class="text-primary" />
              <h3 class="font-semibold">{{ goal.name }}</h3>
            </div>
            <button class="text-muted hover:text-danger" @click="confirmDeleteId = goal.id">
              <Trash2 :size="14" />
            </button>
          </div>

          <div class="flex items-baseline gap-1 mb-2">
            <span class="text-lg font-bold text-primary">{{ formatCurrency(goal.currentAmount) }}</span>
            <span class="text-sm text-muted">/ {{ formatCurrency(goal.targetAmount) }}</span>
          </div>

          <div class="w-full h-2.5 rounded-full bg-[var(--tw-border)] overflow-hidden mb-2">
            <div
              class="h-full rounded-full bg-primary transition-all"
              :style="{ width: `${getProgress(goal)}%` }"
            />
          </div>
          <p class="text-xs text-muted">{{ getProgress(goal) }}% completado</p>

          <div v-if="showAddFunds === goal.id" class="flex gap-2 mt-3">
            <input v-model="addAmount" type="number" step="0.01" min="0.01" placeholder="Cantidad" class="flex-1 px-3 py-2 rounded-lg bg-[var(--tw-bg-base)] border border-[var(--tw-border)] outline-none text-sm" />
            <button class="px-4 py-2 rounded-lg bg-primary text-white text-sm font-medium" @click="handleAddFunds(goal.id)">Añadir</button>
          </div>
          <button v-else class="mt-3 text-sm text-primary font-medium" @click="showAddFunds = goal.id">
            + Añadir fondos
          </button>
        </div>
      </div>

      <div v-else class="text-center py-12 text-muted">
        <Target :size="48" class="mx-auto mb-3 opacity-30" />
        <p class="text-sm">Aún no tienes metas de ahorro</p>
      </div>
    </PageContainer>

    <ConfirmDialog
      v-if="confirmDeleteId"
      title="Eliminar meta"
      message="¿Estás seguro de que quieres eliminar esta meta de ahorro?"
      @confirm="confirmDelete"
      @cancel="confirmDeleteId = null"
    />
  </div>
</template>
