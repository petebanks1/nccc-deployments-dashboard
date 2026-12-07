import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Served from https://petebanks1.github.io/nccc-deployments-dashboard/
  base: '/nccc-deployments-dashboard/',
  plugins: [react()],
})
