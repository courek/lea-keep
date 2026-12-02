import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import { router } from './router'
import { installPersistence } from './stores/persist'
import './styles/tokens.css'
import './styles/layout.css'
import './styles/components.css'

const app = createApp(App)
app.use(createPinia())
installPersistence()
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
