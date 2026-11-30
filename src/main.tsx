import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app/App'
import { store } from './store'
import { loadCategories, loadSkills } from '@/entities/skill'
import { loadCities } from '@/entities/city'
import { loadUsers } from '@/entities/user'

const rootElement = document.getElementById('root')

if (!rootElement) {
  throw new Error('Root element not found. Make sure <div id="root"> exists in index.html')
}

store.dispatch(loadCategories())
store.dispatch(loadCities())
store.dispatch(loadUsers())
store.dispatch(loadSkills())

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
