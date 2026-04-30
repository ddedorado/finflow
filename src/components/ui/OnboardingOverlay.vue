<script setup lang="ts">
import { ref, computed } from 'vue'
import { ArrowRight, Wallet, Shield, TrendingUp } from 'lucide-vue-next'

const emit = defineEmits<{ complete: [] }>()

const step = ref(0)

const steps = [
  { icon: Wallet, title: 'Controla tus finanzas', description: 'Registra ingresos y gastos de forma sencilla y visualiza tu balance en tiempo real.' },
  { icon: Shield, title: 'Seguridad total', description: 'Tus datos se cifran con AES-256 antes de sincronizarse. Solo tú puedes verlos.' },
  { icon: TrendingUp, title: 'Metas y presupuestos', description: 'Establece presupuestos por categoría y metas de ahorro para alcanzar tus objetivos.' },
]

const currentStep = computed(() => steps[step.value]!)

const next = () => {
  if (step.value < steps.length - 1) step.value++
  else emit('complete')
}
</script>

<template>
  <div class="fixed inset-0 z-[100] bg-[var(--tw-bg-base)] flex flex-col items-center justify-center p-8 text-center">
    <transition name="fade" mode="out-in">
      <div :key="step" class="flex flex-col items-center max-w-sm">
        <div class="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center mb-6">
          <component :is="currentStep.icon" :size="36" class="text-primary" />
        </div>
        <h1 class="text-2xl font-bold mb-3">{{ currentStep.title }}</h1>
        <p class="text-muted text-sm leading-relaxed">{{ currentStep.description }}</p>
      </div>
    </transition>

    <div class="flex gap-2 mt-8">
      <div
        v-for="(_, i) in steps"
        :key="i"
        :class="['w-2 h-2 rounded-full transition-all', i === step ? 'bg-primary w-6' : 'bg-[var(--tw-border)]']"
      />
    </div>

    <button
      class="mt-8 px-8 py-3 rounded-xl bg-primary text-white font-semibold flex items-center gap-2"
      @click="next"
    >
      {{ step < steps.length - 1 ? 'Siguiente' : 'Empezar' }}
      <ArrowRight :size="16" />
    </button>

    <button v-if="step < steps.length - 1" class="mt-3 text-sm text-muted" @click="emit('complete')">
      Saltar
    </button>
  </div>
</template>
