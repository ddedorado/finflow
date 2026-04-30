<script setup lang="ts">
import { ref } from 'vue'
import { Moon, Sun, Download, Upload, LogOut, FileText, Plus, Trash2 } from 'lucide-vue-next'
import AppHeader from '@/components/layout/AppHeader.vue'
import PageContainer from '@/components/layout/PageContainer.vue'
import { useSettingsStore } from '@/stores/settings'
import { useAuth } from '@/composables/useAuth'
import { useExport } from '@/composables/useExport'
import { useImport } from '@/composables/useImport'
import type { ViewPeriod } from '@/types'

const settings = useSettingsStore()
const { user, logout } = useAuth()
const { exportToExcel, exportToPDF } = useExport()
const { importFromExcel } = useImport()

const fileInput = ref<HTMLInputElement | null>(null)
const showCategoryForm = ref(false)
const newCatName = ref('')
const newCatType = ref<'expense' | 'income' | 'both'>('expense')

const handleExport = () => {
  exportToExcel(new Date(), 'month' as ViewPeriod)
}

const handleExportPDF = () => {
  exportToPDF(new Date(), 'month' as ViewPeriod)
}

const handleImportClick = () => {
  fileInput.value?.click()
}

const handleFileChange = async (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (file) {
    await importFromExcel(file)
    target.value = ''
  }
}

const handleLogout = async () => {
  await logout()
}

const handleAddCategory = () => {
  if (!newCatName.value.trim()) return
  settings.addCategory({
    id: newCatName.value.toLowerCase().replace(/\s+/g, '-'),
    name: newCatName.value.trim(),
    icon: '📁',
    color: '#6366f1',
    type: newCatType.value,
  })
  newCatName.value = ''
  showCategoryForm.value = false
}
</script>

<template>
  <div>
    <AppHeader title="Ajustes" />

    <PageContainer>
      <div class="space-y-4">
        <!-- User info -->
        <div class="p-4 rounded-xl bg-[var(--tw-surface)] border border-[var(--tw-border)]">
          <p class="text-sm text-muted">Sesión iniciada como</p>
          <p class="font-medium">{{ user?.email }}</p>
        </div>

        <!-- Theme toggle -->
        <button
          class="w-full p-4 rounded-xl bg-[var(--tw-surface)] border border-[var(--tw-border)] flex items-center justify-between"
          @click="settings.updateSettings({ darkMode: !settings.darkMode })"
        >
          <span class="flex items-center gap-3">
            <Moon v-if="settings.isDark" :size="20" />
            <Sun v-else :size="20" />
            <span>{{ settings.isDark ? 'Modo oscuro' : 'Modo claro' }}</span>
          </span>
          <span class="text-xs text-muted">{{ settings.isDark ? 'ON' : 'OFF' }}</span>
        </button>

        <!-- Export Excel -->
        <button
          class="w-full p-4 rounded-xl bg-[var(--tw-surface)] border border-[var(--tw-border)] flex items-center gap-3"
          @click="handleExport"
        >
          <Download :size="20" />
          <span>Exportar mes actual (Excel)</span>
        </button>

        <!-- Export PDF -->
        <button
          class="w-full p-4 rounded-xl bg-[var(--tw-surface)] border border-[var(--tw-border)] flex items-center gap-3"
          @click="handleExportPDF"
        >
          <FileText :size="20" />
          <span>Exportar mes actual (PDF)</span>
        </button>

        <!-- Import -->
        <button
          class="w-full p-4 rounded-xl bg-[var(--tw-surface)] border border-[var(--tw-border)] flex items-center gap-3"
          @click="handleImportClick"
        >
          <Upload :size="20" />
          <span>Importar desde archivo</span>
        </button>
        <input
          ref="fileInput"
          type="file"
          accept=".xlsx,.xls,.csv"
          class="hidden"
          @change="handleFileChange"
        />

        <!-- Categories management -->
        <div class="p-4 rounded-xl bg-[var(--tw-surface)] border border-[var(--tw-border)]">
          <div class="flex items-center justify-between mb-3">
            <h3 class="font-semibold text-sm">Categorías</h3>
            <button class="w-7 h-7 rounded-full bg-primary/20 text-primary flex items-center justify-center" @click="showCategoryForm = !showCategoryForm">
              <Plus :size="14" />
            </button>
          </div>

          <div v-if="showCategoryForm" class="space-y-2 mb-3 p-3 rounded-lg bg-[var(--tw-bg-base)]">
            <input v-model="newCatName" type="text" placeholder="Nombre" class="w-full px-3 py-2 rounded-lg border border-[var(--tw-border)] bg-[var(--tw-bg-base)] outline-none text-sm" />
            <select v-model="newCatType" class="w-full px-3 py-2 rounded-lg border border-[var(--tw-border)] bg-[var(--tw-bg-base)] outline-none text-sm">
              <option value="expense">Gasto</option>
              <option value="income">Ingreso</option>
              <option value="both">Ambos</option>
            </select>
            <button class="w-full py-2 rounded-lg bg-primary text-white text-sm font-medium" @click="handleAddCategory">Añadir</button>
          </div>

          <div class="space-y-1.5 max-h-48 overflow-y-auto">
            <div v-for="cat in settings.categories" :key="cat.id" class="flex items-center justify-between py-1.5">
              <span class="text-sm">{{ cat.name }}</span>
              <button class="text-muted hover:text-danger" @click="settings.removeCategory(cat.id)">
                <Trash2 :size="13" />
              </button>
            </div>
          </div>
        </div>

        <!-- Logout -->
        <button
          class="w-full p-4 rounded-xl bg-danger/10 border border-danger/20 text-danger flex items-center gap-3"
          @click="handleLogout"
        >
          <LogOut :size="20" />
          <span>Cerrar sesión</span>
        </button>
      </div>
    </PageContainer>
  </div>
</template>
