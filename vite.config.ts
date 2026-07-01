import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    watch: {
      // Medya ve görsel dosyalarını izlemeden hariç tut (Windows EBUSY/kilitlenme hatalarını önler)
      ignored: [
        '**/*.mp4', '**/*.webm', '**/*.avi', '**/*.mov',
        '**/*.png', '**/*.jpg', '**/*.jpeg', '**/*.webp', '**/*.gif'
      ],
    },
  },
})
