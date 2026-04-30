<script setup lang="ts">
import { Inbox } from 'lucide-vue-next'

defineProps<{
  message?: string
}>()
</script>

<template>
  <div class="flex flex-col items-center justify-center py-12 text-center">
    <div class="w-16 h-16 rounded-full bg-[var(--tw-surface)] flex items-center justify-center mb-4">
      <Inbox :size="28" class="text-muted" />
    </div>
    <p class="text-muted text-sm">{{ message ?? 'No hay datos para mostrar' }}</p>
    <slot />
  </div>
</template>
