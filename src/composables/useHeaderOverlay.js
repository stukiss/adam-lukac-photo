import { ref, readonly } from 'vue'

// Zdieľaný stav: hlavička leží na úvodnej fotomriežke (priehľadná, krémový text).
const overlay = ref(false)

export const headerOverlay = readonly(overlay)
export const setHeaderOverlay = (value) => { overlay.value = !!value }
