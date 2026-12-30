import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  plugins: [react()],
  // Credentials from .env are for local form autofill only.
  envPrefix: command === 'build' ? [] : 'VITE_',
}))
