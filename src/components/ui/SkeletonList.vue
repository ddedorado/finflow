<script setup lang="ts">
withDefaults(defineProps<{ count?: number }>(), { count: 5 })
</script>

<template>
  <div class="space-y-3">
    <div v-for="i in count" :key="i" class="animate-pulse flex items-center gap-3 p-3 rounded-xl bg-[var(--tw-surface)]">
      <div class="w-10 h-10 rounded-full bg-[var(--tw-border)]" />
      <div class="flex-1 space-y-2">
        <div class="h-3 bg-[var(--tw-border)] rounded w-3/4" />
        <div class="h-2 bg-[var(--tw-border)] rounded w-1/2" />
      </div>
      <div class="h-4 w-16 bg-[var(--tw-border)] rounded" />
    </div>
  </div>
</template>
