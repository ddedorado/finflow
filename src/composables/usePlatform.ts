import { ref, computed } from 'vue'
import { Capacitor } from '@capacitor/core'

const windowWidth = ref(window.innerWidth)

window.addEventListener('resize', () => {
  windowWidth.value = window.innerWidth
})

export function usePlatform() {
  const isNative = Capacitor.isNativePlatform()
  const isDesktop = computed(() => !isNative && windowWidth.value >= 768)
  const isMobile = computed(() => isNative || windowWidth.value < 768)

  return {
    isNative,
    isDesktop,
    isMobile,
    windowWidth,
  }
}
