<script setup lang="ts">
import { useToast } from '@/composables/useToast'
import { X } from 'lucide-vue-next'

const { toasts, dismiss } = useToast()
</script>

<template>
  <Teleport to="body">
    <div class="fixed top-4 right-4 z-[200] flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      <TransitionGroup name="toast">
        <div
          v-for="toast in toasts"
          :key="toast.id"
          :class="[
            'pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg border text-sm font-medium',
            toast.type === 'success' && 'bg-success/10 border-success/30 text-success',
            toast.type === 'error' && 'bg-danger/10 border-danger/30 text-danger',
            toast.type === 'warning' && 'bg-warning/10 border-warning/30 text-warning',
            toast.type === 'info' && 'bg-primary/10 border-primary/30 text-primary',
          ]"
        >
          <span class="flex-1">{{ toast.message }}</span>
          <button class="shrink-0 opacity-60 hover:opacity-100" @click="dismiss(toast.id)">
            <X :size="14" />
          </button>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<style scoped>
.toast-enter-active { transition: all 0.3s ease; }
.toast-leave-active { transition: all 0.2s ease; }
.toast-enter-from { transform: translateX(100%); opacity: 0; }
.toast-leave-to { transform: translateX(100%); opacity: 0; }
</style>
