<script setup lang="ts">
defineProps<{
  amount: number
  type: 'income' | 'expense'
  size?: 'sm' | 'md' | 'lg'
}>()
</script>

<template>
  <span :class="[
    'font-semibold',
    type === 'income' ? 'text-success' : 'text-danger',
    size === 'lg' ? 'text-xl' : size === 'sm' ? 'text-xs' : 'text-sm'
  ]">
    {{ type === 'income' ? '+' : '-' }}{{ amount.toFixed(2) }}€
  </span>
</template>
