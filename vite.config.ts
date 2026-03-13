import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    // Pre-bundlea estas dependencias pesadas al arrancar el dev server
    // en lugar de resolverlas on-the-fly en cada navegación.
    // Sin esto, cada import de MUI dispara decenas de requests
    // de resolución de módulos que bloquean el hilo principal ~2-3s.
    include: [
      '@mui/material',
      '@mui/material/styles',
      '@mui/icons-material',
      '@mui/x-data-grid',
      '@mui/x-date-pickers',
      '@reduxjs/toolkit',
      '@reduxjs/toolkit/query/react',
      'react-redux',
      'react-router',
      'axios',
    ],
  },
})
