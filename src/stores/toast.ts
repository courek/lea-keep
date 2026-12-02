import { ref } from 'vue'
import { defineStore } from 'pinia'

export const useToastStore = defineStore('toast', () => {
  const text = ref('')
  let timer = 0

  function show(message: string) {
    text.value = message
    window.clearTimeout(timer)
    timer = window.setTimeout(() => {
      if (text.value === message) text.value = ''
    }, 3600)
  }

  return { text, show }
})
