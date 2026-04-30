<script setup lang="ts">
import { ref, computed } from 'vue'
import { Plus, Pencil, Trash2, ToggleLeft, ToggleRight } from 'lucide-vue-next'
import AppHeader from '@/components/layout/AppHeader.vue'
import PageContainer from '@/components/layout/PageContainer.vue'
import BudgetProgress from '@/components/budget/BudgetProgress.vue'
import BudgetForm from '@/components/budget/BudgetForm.vue'
import ConfirmDialog from '@/components/ui/ConfirmDialog.vue'
import { useBudgetsStore } from '@/stores/budgets'
import { useBudget } from '@/composables/useBudget'

const store = useBudgetsStore()
const { deleteBudget, toggleBudget } = useBudget()

const showForm = ref(false)
const editingId = ref<string | null>(null)
const deletingId = ref<string | null>(null)

const activeBudgets = computed(() => store.budgets.filter((b) => b.isActive))
const inactiveBudgets = computed(() => store.budgets.filter((b) => !b.isActive))

const editingBudget = computed(() =>
  editingId.value ? store.budgets.find((b) => b.id === editingId.value) : null,
)

const openForm = (id?: string) => {
  editingId.value = id ?? null
  showForm.value = true
}

const closeForm = () => {
  showForm.value = false
  editingId.value = null
}

const confirmDelete = (id: string) => {
  deletingId.value = id
}

const handleDelete = async () => {
  if (!deletingId.value) return
  await deleteBudget(deletingId.value)
  deletingId.value = null
}

const handleToggle = async (id: string) => {
  await toggleBudget(id)
}
</script>

<template>
  <div>
    <AppHeader title="Presupuesto">
      <template #actions>
        <button
          aria-label="Añadir presupuesto"
          class="w-9 h-9 rounded-full bg-primary/20 text-primary flex items-center justify-center"
          @click="openForm()"
        >
          <Plus :size="18" />
        </button>
      </template>
    </AppHeader>

    <PageContainer>
      <div v-if="store.budgets.length === 0" class="text-center py-12">
        <p class="text-muted">No tienes presupuestos configurados</p>
        <button
          class="mt-3 text-primary text-sm font-medium"
          @click="openForm()"
        >
          Crear tu primer presupuesto
        </button>
      </div>

      <template v-else>
        <!-- Active budgets -->
        <div v-if="activeBudgets.length > 0" class="space-y-3">
          <div
            v-for="budget in activeBudgets"
            :key="budget.id"
            class="group relative"
          >
            <BudgetProgress :budget="budget" />
            <!-- Actions -->
            <div class="absolute top-3 right-3 hidden group-hover:flex items-center gap-1">
              <button
                aria-label="Editar"
                class="w-7 h-7 rounded-full bg-primary/10 text-primary flex items-center justify-center"
                @click="openForm(budget.id)"
              >
                <Pencil :size="12" />
              </button>
              <button
                aria-label="Desactivar"
                class="w-7 h-7 rounded-full bg-warning/10 text-warning flex items-center justify-center"
                @click="handleToggle(budget.id)"
              >
                <ToggleRight :size="12" />
              </button>
              <button
                aria-label="Eliminar"
                class="w-7 h-7 rounded-full bg-danger/10 text-danger flex items-center justify-center"
                @click="confirmDelete(budget.id)"
              >
                <Trash2 :size="12" />
              </button>
            </div>
          </div>
        </div>

        <!-- Inactive budgets -->
        <div v-if="inactiveBudgets.length > 0" class="mt-6">
          <h3 class="text-xs text-muted uppercase tracking-wide mb-2">Desactivados</h3>
          <div class="space-y-2">
            <div
              v-for="budget in inactiveBudgets"
              :key="budget.id"
              class="flex items-center justify-between p-3 rounded-xl bg-[var(--tw-surface)] border border-[var(--tw-border)] opacity-60"
            >
              <p class="text-sm">{{ budget.category }}</p>
              <div class="flex items-center gap-1">
                <button
                  aria-label="Activar"
                  class="w-7 h-7 rounded-full bg-success/10 text-success flex items-center justify-center"
                  @click="handleToggle(budget.id)"
                >
                  <ToggleLeft :size="12" />
                </button>
                <button
                  aria-label="Eliminar"
                  class="w-7 h-7 rounded-full bg-danger/10 text-danger flex items-center justify-center"
                  @click="confirmDelete(budget.id)"
                >
                  <Trash2 :size="12" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </template>
    </PageContainer>

    <!-- Form modal -->
    <BudgetForm
      v-if="showForm"
      :budget="editingBudget"
      @close="closeForm"
    />

    <!-- Confirm delete -->
    <ConfirmDialog
      v-if="deletingId"
      message="¿Estás seguro de que quieres eliminar este presupuesto?"
      @confirm="handleDelete"
      @cancel="deletingId = null"
    />
  </div>
</template>
