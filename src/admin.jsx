import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/global.css'
import './styles/layout.css'
import './styles/components.css'
import './styles/admin-portal.css'
import AuthProvider from './app/authContext.jsx'
import AdminPortal from './app/AdminPortal.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <AdminPortal />
    </AuthProvider>
  </StrictMode>,
)
