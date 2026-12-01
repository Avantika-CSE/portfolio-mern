import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import { I18nProvider } from './I18n.jsx'
import './styles.css'
createRoot(document.getElementById('root')).render(<BrowserRouter><I18nProvider><App /></I18nProvider></BrowserRouter>)
