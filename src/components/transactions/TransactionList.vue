<script setup lang="ts">
import { computed } from 'vue'
import { useVirtualList } from '@vueuse/core'
import TransactionCard from './TransactionCard.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import type { Transaction } from '@/types'

const props = defineProps<{
  transactions: Transaction[]
  compact?: boolean
}>()

const emit = defineEmits<{
  edit: [id: string]
  delete: [id: string]
  select: [id: string]
}>()

const ITEM_HEIGHT = 72
const VIRTUAL_THRESHOLD = 50

const useVirtual = computed(() => props.transactions.length > VIRTUAL_THRESHOLD)

const { list, containerProps, wrapperProps } = useVirtualList(
  computed(() => props.transactions),
  { itemHeight: ITEM_HEIGHT, overscan: 5 },
)
</script>

<template>
  <div>
    <EmptyState v-if="transactions.length === 0" message="No hay movimientos en este período" />

    <!-- Virtual list for large datasets -->
    <div
      v-else-if="useVirtual"
      v-bind="containerProps"
      :class="['overflow-y-auto', compact ? 'max-h-80' : 'max-h-[calc(100vh-16rem)]']"
    >
      <div v-bind="wrapperProps" class="space-y-2">
        <TransactionCard
          v-for="{ data: transaction } in list"
          :key="transaction.id"
          :transaction="transaction"
          @edit="emit('edit', $event)"
          @delete="emit('delete', $event)"
          @select="emit('select', $event)"
        />
      </div>
    </div>

    <!-- Regular list for small datasets -->
    <div v-else :class="['space-y-2', compact ? 'max-h-80 overflow-y-auto' : '']">
      <TransactionCard
        v-for="transaction in transactions"
        :key="transaction.id"
        :transaction="transaction"
        @edit="emit('edit', $event)"
        @delete="emit('delete', $event)"
        @select="emit('select', $event)"
      />
    </div>
  </div>
</template>
