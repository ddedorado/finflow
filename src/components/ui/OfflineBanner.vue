<script setup lang="ts">
import { WifiOff } from 'lucide-vue-next'
import { useOnlineStatus } from '@/composables/useOnlineStatus'

const { isOnline } = useOnlineStatus()
</script>

<template>
  <Transition name="slide-down">
    <div v-if="!isOnline" class="fixed top-0 left-0 right-0 z-[90] bg-warning/90 text-white text-center py-2 text-xs font-medium flex items-center justify-center gap-2">
      <WifiOff :size="14" />
      <span>Sin conexión — los cambios se sincronizarán al reconectar</span>
    </div>
  </Transition>
</template>

<style scoped>
.slide-down-enter-active, .slide-down-leave-active { transition: transform 0.3s ease; }
.slide-down-enter-from, .slide-down-leave-to { transform: translateY(-100%); }
</style>
