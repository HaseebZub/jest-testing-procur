import React from "react"
import ReactDOM from "react-dom/client"
import { BrowserRouter } from "react-router-dom"
import axios from "axios"
import App from "./App"
import { ThemeProvider } from "./context/ThemeContext"
import { CurrencyProvider } from "./context/CurrencyContext"
import "./index.css"

// Configure axios base URL
axios.defaults.baseURL = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000'

// Add authorization header interceptor
axios.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('authToken') || localStorage.getItem('authToken')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Import unified theme system (order matters!)
import "../styles/theme-variables.css"
import "../styles/unified-components.css"
import "../styles/accessibility.css"
import "../styles/theme-system.css"
import "../styles/light-mode-text-fix.css"
import "../styles/dashboard-home.css"

// Initialize theme from localStorage (default: dark)
const savedTheme = localStorage.getItem('theme') || 'dark';
const isDark = savedTheme === 'dark';

// Apply initial theme immediately to prevent flash
document.documentElement.style.backgroundColor = isDark ? '#000000' : '#FAFAFA';
document.body.style.backgroundColor = isDark ? '#000000' : '#FAFAFA';
document.body.style.color = isDark ? '#ffffff' : '#212121';
document.body.classList.add(isDark ? 'dark-theme' : 'light-theme');
document.body.classList.remove(isDark ? 'light-theme' : 'dark-theme');
document.documentElement.classList.add(isDark ? 'dark' : 'light');
document.documentElement.classList.remove(isDark ? 'light' : 'dark');

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <CurrencyProvider>
          <App />
        </CurrencyProvider>
      </ThemeProvider>
    </BrowserRouter>
  </React.StrictMode>
)
