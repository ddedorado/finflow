export const haptic = (duration = 10) => {
  if ('vibrate' in navigator) navigator.vibrate(duration)
}

export const hapticSuccess = () => haptic(15)
export const hapticError = () => {
  if ('vibrate' in navigator) navigator.vibrate([10, 50, 10])
}
