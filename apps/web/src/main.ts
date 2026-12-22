import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import { router } from './router'
import { initTheme } from './theme'
import './styles/tokens.css'
import './styles/layout.css'
import './styles/components.css'

initTheme()

const app = createApp(App)
app.use(createPinia())
app.use(router)
app.mount('#app')

document.addEventListener(
  'wheel',
  (event) => {
    const target = event.target
    if (target instanceof HTMLInputElement && target.type === 'number' && document.activeElement === target) {
      target.blur()
    }
  },
  { passive: true },
)
