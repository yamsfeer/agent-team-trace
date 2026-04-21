import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'serve-test-data',
      configureServer(server) {
        server.middlewares.use('/test-data', (req, res, next) => {
          const fs = require('fs')
          const url = req.url || ''
          const filePath = path.join('/tmp/agent-replay-test-data', url)
          if (!fs.existsSync(filePath)) {
            res.statusCode = 404
            res.end('Not found')
            return
          }
          const stat = fs.statSync(filePath)
          if (stat.isDirectory()) {
            const files = fs.readdirSync(filePath)
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify(files))
            return
          }
          res.setHeader('Content-Type', 'application/json')
          res.end(fs.readFileSync(filePath))
        })
      },
    },
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3000,
    open: true,
    fs: {
      allow: [
        __dirname,
        path.resolve(__dirname, './src'),
        '/tmp/agent-replay-test-data',
      ],
    },
  },
})
