import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
const exercises = import.meta.env.MODE === 'tasks'
const App = exercises
  ? (await import('./var03.jsx')).PetShopLayout
  : (await import('./App.jsx')).default

if (exercises) document.title = 'Зоомагазин «Лапки»'

// BrowserRouter подключается один раз — в точке входа,
// чтобы маршрутизация работала во всём дереве компонентов.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
