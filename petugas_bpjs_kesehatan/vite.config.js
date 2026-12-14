import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: true,
    rollupOptions: {
      input: {
        dashboard: 'index.html',
        login: 'login.html',
        redirect: 'redirect.html',
        detailPeserta: 'detail-peserta.html',
        detailKlaim: 'detail-klaim.html',
        detailPembayaran: 'detail-pembayaran.html',
        detailFaskes: 'detail-faskes.html',
        detailAduan: 'detail-aduan.html',
      },
    },
  },
  server: {
    open: '/login.html'
  }
})
