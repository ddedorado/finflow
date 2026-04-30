<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'

withDefaults(defineProps<{
  title?: string
  message: string
  confirmLabel?: string
  cancelLabel?: string
}>(), {
  title: 'Confirmar',
  confirmLabel: 'Eliminar',
  cancelLabel: 'Cancelar',
})

const emit = defineEmits<{
  confirm: []
  cancel: []
}>()

const onKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape') emit('cancel')
}

onMounted(() => document.addEventListener('keydown', onKeydown))
onUnmounted(() => document.removeEventListener('keydown', onKeydown))
</script>

<template>
  <div class="fixed inset-0 z-[100] flex items-center justify-center">
    <div class="absolute inset-0 bg-black/60" @click="emit('cancel')" />
    <div class="relative bg-[var(--tw-bg-base)] rounded-2xl p-6 max-w-sm w-full mx-4 shadow-xl">
      <h3 class="text-lg font-bold mb-2">{{ title }}</h3>
      <p class="text-sm text-muted mb-6">{{ message }}</p>
      <div class="flex gap-3 justify-end">
        <button
          class="px-4 py-2 rounded-xl text-sm font-medium bg-[var(--tw-surface)] border border-[var(--tw-border)]"
          @click="emit('cancel')"
        >
          {{ cancelLabel }}
        </button>
        <button
          class="px-4 py-2 rounded-xl text-sm font-medium bg-danger text-white"
          @click="emit('confirm')"
        >
          {{ confirmLabel }}
        </button>
      </div>
    </div>
  </div>
</template>
