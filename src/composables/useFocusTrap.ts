import { onMounted, onUnmounted, type Ref } from 'vue'

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ')

export function useFocusTrap(containerRef: Ref<HTMLElement | null>) {
  const handleKeydown = (e: KeyboardEvent) => {
    if (e.key !== 'Tab' || !containerRef.value) return

    const focusables = Array.from(
      containerRef.value.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
    )
    if (focusables.length === 0) return

    const first = focusables[0]!
    const last = focusables[focusables.length - 1]!

    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }

  onMounted(() => {
    document.addEventListener('keydown', handleKeydown)
    // Auto-focus first focusable element
    const firstFocusable = containerRef.value?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR)
    firstFocusable?.focus()
  })

  onUnmounted(() => {
    document.removeEventListener('keydown', handleKeydown)
  })
}
