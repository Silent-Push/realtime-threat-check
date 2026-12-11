import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // local development only (`npm run dev` on the host): forward API and live events
  // to the app container, so the browser keeps talking to a single origin
  server: {
    host: "127.0.0.1",
    proxy: {
      "/api": "http://127.0.0.1:3003",
      "/ws": {target: "ws://127.0.0.1:3003", ws: true},
    },
  },
})
