import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
// In development the website calls /api and /uploads on its own address; Vite forwards them to the backend.
// host:true lets you open the site on your phone (same Wi-Fi) using the Network URL Vite prints.
const backend = 'http://localhost:5000'
export default defineConfig({ plugins: [react()], server: { host: true, port: 5173, proxy: { '/api': backend, '/uploads': backend } } })
