import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

import { AdminProvider } from './context/AdminContext.jsx'
import { StaffProvider } from './context/StaffContext.jsx'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AdminProvider>
      <StaffProvider>
        <App />
      </StaffProvider>
    </AdminProvider>
  </React.StrictMode>,
)