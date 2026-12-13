import { defineConfig, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'
import { spawn } from 'node:child_process'

// npm run dev 时自动拉起本地后端（server/index.mjs），退出时一并关闭
const apiServer = (): Plugin => ({
  name: 'local-api-server',
  configureServer(server) {
    const child = spawn(process.execPath, ['server/index.mjs'], {
      stdio: 'inherit'
    })
    server.httpServer?.on('close', () => child.kill())
  }
})

export default defineConfig({
  plugins: [vue(), apiServer()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  server: {
    proxy: {
      // 接口代理到本地后端；将来有可用后端时只需替换 target
      '/api': {
        target: 'http://localhost:3333',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '')
      }
    }
  }
})