<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useSettingsStore } from '@/stores/settings'
import { useAuth } from '@/composables/useAuth'
import { usePlatform } from '@/composables/usePlatform'
import BottomNav from '@/components/layout/BottomNav.vue'
import SideNav from '@/components/layout/SideNav.vue'
import ToastContainer from '@/components/ui/ToastContainer.vue'
import OfflineBanner from '@/components/ui/OfflineBanner.vue'
import OnboardingOverlay from '@/components/ui/OnboardingOverlay.vue'

const route = useRoute()
const settings = useSettingsStore()
const { isAuthenticated } = useAuth()
const { isDesktop, isMobile } = usePlatform()

const themeClass = computed(() => settings.isDark ? 'dark' : 'light')
const showNav = computed(() => isAuthenticated.value && route.name !== 'login')

const onboardingCompleted = ref(localStorage.getItem('finflow_onboarding') === 'done')
const showOnboarding = computed(() => isAuthenticated.value && !onboardingCompleted.value)

const completeOnboarding = () => {
  localStorage.setItem('finflow_onboarding', 'done')
  onboardingCompleted.value = true
}
</script>

<template>
  <div :class="[themeClass, 'min-h-screen bg-[var(--tw-bg-base)] text-[var(--tw-text)] transition-colors']">
    <OfflineBanner />

    <!-- Desktop web layout: sidebar + content -->
    <SideNav v-if="showNav && isDesktop" />

    <div :class="[showNav && isDesktop ? 'ml-60' : '']">
      <div v-if="isMobile" class="safe-top" />
      <main :class="[isMobile ? 'pb-20' : 'min-h-screen']">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </main>
    </div>

    <!-- Mobile/native: bottom nav -->
    <BottomNav v-if="showNav && isMobile" />
    <ToastContainer />
    <OnboardingOverlay v-if="showOnboarding" @complete="completeOnboarding" />
    <div v-if="isMobile" class="safe-bottom" />
  </div>
</template>

<style>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.15s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
